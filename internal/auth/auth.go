package auth

import (
	"crypto/rand"
	"encoding/base64"
	"fmt"
	"net/http"
	"time"

	"vps-manager/internal/database"
	"vps-manager/internal/models"
	"vps-manager/internal/security"
)

// LoginHandler handles user login
func LoginHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodGet {
		http.ServeFile(w, r, "web/templates/login.html")
		return
	}

	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	username := r.FormValue("username")
	password := r.FormValue("password")

	if username == "" || password == "" {
		http.Error(w, "Username and password required", http.StatusBadRequest)
		return
	}

	// Get user from database
	var user models.User
	err := database.DB.QueryRow("SELECT id, username, password_hash, twofa_secret, twofa_enabled FROM users WHERE username = ?", username).Scan(
		&user.ID, &user.Username, &user.PasswordHash, &user.TwoFASecret, &user.TwoFAEnabled,
	)
	if err != nil {
		http.Error(w, "Invalid credentials", http.StatusUnauthorized)
		return
	}

	// Verify password
	if !security.VerifyPassword(password, user.PasswordHash) {
		http.Error(w, "Invalid credentials", http.StatusUnauthorized)
		return
	}

	// If 2FA is enabled, require 2FA token
	if user.TwoFAEnabled {
		token := r.FormValue("twofa_token")
		if token == "" {
			// Redirect to 2FA page
			http.Redirect(w, r, "/2fa?user_id="+fmt.Sprintf("%d", user.ID), http.StatusTemporaryRedirect)
			return
		}
		// Verify 2FA token (simplified - in production use proper TOTP)
		if token != user.TwoFASecret {
			http.Error(w, "Invalid 2FA token", http.StatusUnauthorized)
			return
		}
	}

	// Create session
	sessionID := generateSessionID()
	token := generateToken()
	expiresAt := time.Now().Add(24 * time.Hour)

	_, err = database.DB.Exec("INSERT INTO sessions (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)",
		sessionID, user.ID, token, expiresAt)
	if err != nil {
		http.Error(w, "Failed to create session", http.StatusInternalServerError)
		return
	}

	// Set session cookie
	http.SetCookie(w, &http.Cookie{
		Name:     "session_id",
		Value:    sessionID,
		Expires:  expiresAt,
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteLaxMode,
	})

	// Log action
	security.GetAuditLogger().LogAction(user.ID, "login", "dashboard", "User logged in", r.RemoteAddr)

	http.Redirect(w, r, "/dashboard", http.StatusFound)
}

// LogoutHandler handles user logout
func LogoutHandler(w http.ResponseWriter, r *http.Request) {
	cookie, err := r.Cookie("session_id")
	if err == nil {
		database.DB.Exec("DELETE FROM sessions WHERE id = ?", cookie.Value)
		http.SetCookie(w, &http.Cookie{
			Name:     "session_id",
			Value:    "",
			Expires:  time.Now().Add(-1 * time.Hour),
			HttpOnly: true,
		})
	}
	http.Redirect(w, r, "/login", http.StatusFound)
}

// RegisterHandler handles user registration
func RegisterHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodGet {
		http.ServeFile(w, r, "web/templates/register.html")
		return
	}

	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	username := r.FormValue("username")
	password := r.FormValue("password")
	email := r.FormValue("email")

	if username == "" || password == "" {
		http.Error(w, "Username and password required", http.StatusBadRequest)
		return
	}

	// Hash password
	passwordHash, err := security.HashPassword(password)
	if err != nil {
		http.Error(w, "Failed to hash password", http.StatusInternalServerError)
		return
	}

	// Insert user
	_, err = database.DB.Exec("INSERT INTO users (username, password_hash, email) VALUES (?, ?, ?)",
		username, passwordHash, email)
	if err != nil {
		http.Error(w, "Username already exists", http.StatusBadRequest)
		return
	}

	http.Redirect(w, r, "/login", http.StatusFound)
}

// TwoFAHandler handles 2FA verification
func TwoFAHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodGet {
		http.ServeFile(w, r, "web/templates/2fa.html")
		return
	}

	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID := r.FormValue("user_id")
	token := r.FormValue("token")

	if userID == "" || token == "" {
		http.Error(w, "Missing parameters", http.StatusBadRequest)
		return
	}

	// Verify 2FA token (simplified)
	var twofaSecret string
	err := database.DB.QueryRow("SELECT twofa_secret FROM users WHERE id = ?", userID).Scan(&twofaSecret)
	if err != nil {
		http.Error(w, "User not found", http.StatusNotFound)
		return
	}

	if token != twofaSecret {
		http.Error(w, "Invalid 2FA token", http.StatusUnauthorized)
		return
	}

	// Create session
	sessionID := generateSessionID()
	tokenStr := generateToken()
	expiresAt := time.Now().Add(24 * time.Hour)

	_, err = database.DB.Exec("INSERT INTO sessions (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)",
		sessionID, userID, tokenStr, expiresAt)
	if err != nil {
		http.Error(w, "Failed to create session", http.StatusInternalServerError)
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     "session_id",
		Value:    sessionID,
		Expires:  expiresAt,
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteLaxMode,
	})

	http.Redirect(w, r, "/dashboard", http.StatusFound)
}

// AuthMiddleware checks if user is authenticated
func AuthMiddleware(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		cookie, err := r.Cookie("session_id")
		if err != nil {
			http.Redirect(w, r, "/login", http.StatusFound)
			return
		}

		var userID int
		var expiresAt string
		err = database.DB.QueryRow("SELECT user_id, expires_at FROM sessions WHERE id = ?", cookie.Value).Scan(&userID, &expiresAt)
		if err != nil {
			http.Redirect(w, r, "/login", http.StatusFound)
			return
		}

		// Check if session is expired
		expTime, err := time.Parse("2006-01-02 15:04:05", expiresAt)
		if err != nil || time.Now().After(expTime) {
			http.Redirect(w, r, "/login", http.StatusFound)
			return
		}

		next(w, r)
	}
}

// generateSessionID generates a random session ID
func generateSessionID() string {
	b := make([]byte, 32)
	rand.Read(b)
	return base64.StdEncoding.EncodeToString(b)
}

// generateToken generates a random token
func generateToken() string {
	b := make([]byte, 32)
	rand.Read(b)
	return base64.StdEncoding.EncodeToString(b)
}
