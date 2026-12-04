package auth

import (
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"time"

	"vps-manager/internal/database"
	"vps-manager/internal/models"
	"vps-manager/internal/security"
)

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

// LoginHandler handles user login via JSON API.
func LoginHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "Method not allowed"})
		return
	}

	var input struct {
		Username   string `json:"username"`
		Password   string `json:"password"`
		TwoFAToken string `json:"twofa_token"`
	}
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid JSON body"})
		return
	}

	if input.Username == "" || input.Password == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Username and password required"})
		return
	}

	var user models.User
	err := database.DB.QueryRow(
		"SELECT id, username, password_hash, email, twofa_secret, twofa_enabled FROM users WHERE username = ?",
		input.Username,
	).Scan(&user.ID, &user.Username, &user.PasswordHash, &user.Email, &user.TwoFASecret, &user.TwoFAEnabled)
	if err != nil {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Invalid credentials"})
		return
	}

	if !security.VerifyPassword(input.Password, user.PasswordHash) {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Invalid credentials"})
		return
	}

	if user.TwoFAEnabled {
		if input.TwoFAToken == "" {
			writeJSON(w, http.StatusAccepted, map[string]any{"requires_2fa": true, "user_id": user.ID})
			return
		}
		if input.TwoFAToken != user.TwoFASecret {
			writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Invalid 2FA token"})
			return
		}
	}

	sessionID := generateRandomBase64()
	token := generateRandomBase64()
	expiresAt := time.Now().Add(24 * time.Hour)

	if _, err := database.DB.Exec(
		"INSERT INTO sessions (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)",
		sessionID, user.ID, token, expiresAt,
	); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to create session"})
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     "session_id",
		Value:    sessionID,
		Path:     "/",
		Expires:  expiresAt,
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
	})

	security.GetAuditLogger().LogAction(user.ID, "login", "dashboard", "User logged in", r.RemoteAddr)
	writeJSON(w, http.StatusOK, map[string]any{
		"id":       user.ID,
		"username": user.Username,
		"email":    user.Email,
	})
}

// LogoutHandler revokes the session cookie.
func LogoutHandler(w http.ResponseWriter, r *http.Request) {
	if cookie, err := r.Cookie("session_id"); err == nil {
		_, _ = database.DB.Exec("DELETE FROM sessions WHERE id = ?", cookie.Value)
	}
	http.SetCookie(w, &http.Cookie{
		Name:     "session_id",
		Value:    "",
		Path:     "/",
		Expires:  time.Now().Add(-1 * time.Hour),
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
	})
	writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
}

// RegisterHandler creates a new user account.
func RegisterHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "Method not allowed"})
		return
	}

	var input struct {
		Username string `json:"username"`
		Password string `json:"password"`
		Email    string `json:"email"`
	}
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid JSON body"})
		return
	}

	if input.Username == "" || input.Password == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Username and password required"})
		return
	}

	passwordHash, err := security.HashPassword(input.Password)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to hash password"})
		return
	}

	if _, err := database.DB.Exec(
		"INSERT INTO users (username, password_hash, email) VALUES (?, ?, ?)",
		input.Username, passwordHash, input.Email,
	); err != nil {
		writeJSON(w, http.StatusConflict, map[string]string{"error": "Username already exists"})
		return
	}

	writeJSON(w, http.StatusCreated, map[string]string{
		"username": input.Username,
		"email":    input.Email,
	})
}

// TwoFAHandler verifies a 2FA token and issues a session.
func TwoFAHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "Method not allowed"})
		return
	}

	var input struct {
		UserID int    `json:"user_id"`
		Token  string `json:"token"`
	}
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid JSON body"})
		return
	}

	if input.UserID == 0 || input.Token == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing parameters"})
		return
	}

	var twofaSecret string
	if err := database.DB.QueryRow("SELECT twofa_secret FROM users WHERE id = ?", input.UserID).Scan(&twofaSecret); err != nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "User not found"})
		return
	}

	if input.Token != twofaSecret {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Invalid 2FA token"})
		return
	}

	sessionID := generateRandomBase64()
	tokenStr := generateRandomBase64()
	expiresAt := time.Now().Add(24 * time.Hour)

	if _, err := database.DB.Exec(
		"INSERT INTO sessions (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)",
		sessionID, input.UserID, tokenStr, expiresAt,
	); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to create session"})
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     "session_id",
		Value:    sessionID,
		Path:     "/",
		Expires:  expiresAt,
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
	})

	writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
}

// AuthMiddleware verifies the session cookie on protected API routes.
func AuthMiddleware(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		cookie, err := r.Cookie("session_id")
		if err != nil {
			writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
			return
		}

		var userID int
		var expiresAt time.Time
		if err := database.DB.QueryRow(
			"SELECT user_id, expires_at FROM sessions WHERE id = ?",
			cookie.Value,
		).Scan(&userID, &expiresAt); err != nil {
			writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
			return
		}

		if time.Now().After(expiresAt) {
			writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Session expired"})
			return
		}

		next(w, r)
	}
}

func generateRandomBase64() string {
	b := make([]byte, 32)
	_, _ = rand.Read(b)
	return base64.StdEncoding.EncodeToString(b)
}
