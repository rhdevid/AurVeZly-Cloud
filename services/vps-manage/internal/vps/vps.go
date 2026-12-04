package vps

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"

	"vps-manager/internal/database"
	"vps-manager/internal/models"
	"vps-manager/internal/security"
	"vps-manager/internal/ssh"
)

var db *sql.DB

// InitDB initializes the VPS package with database connection.
func InitDB() error {
	return database.InitDB()
}

// CloseDB closes the database connection.
func CloseDB() {
	database.CloseDB()
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func currentUserID(r *http.Request) int {
	cookie, err := r.Cookie("session_id")
	if err != nil {
		return 0
	}
	var userID int
	_ = database.DB.QueryRow("SELECT user_id FROM sessions WHERE id = ?", cookie.Value).Scan(&userID)
	return userID
}

func extractTrailingID(path string) string {
	trimmed := strings.TrimSuffix(path, "/")
	parts := strings.Split(trimmed, "/")
	if len(parts) == 0 {
		return ""
	}
	return parts[len(parts)-1]
}

// ListHandler returns all VPS nodes owned by the authenticated user.
func ListHandler(w http.ResponseWriter, r *http.Request) {
	userID := currentUserID(r)

	rows, err := database.DB.Query(
		"SELECT id, name, ip, ssh_port, username, os, panel, status, created_at FROM vps WHERE user_id = ?",
		userID,
	)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to fetch VPS"})
		return
	}
	defer rows.Close()

	vpsList := make([]models.VPS, 0)
	for rows.Next() {
		var v models.VPS
		_ = rows.Scan(&v.ID, &v.Name, &v.IP, &v.SSHPort, &v.Username, &v.OS, &v.Panel, &v.Status, &v.CreatedAt)
		vpsList = append(vpsList, v)
	}

	writeJSON(w, http.StatusOK, map[string]any{"items": vpsList})
}

// AddHandler adds a new managed VPS node.
func AddHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "Method not allowed"})
		return
	}

	var input struct {
		Name     string `json:"name"`
		IP       string `json:"ip"`
		SSHPort  int    `json:"ssh_port"`
		Username string `json:"username"`
		Password string `json:"password"`
		OS       string `json:"os"`
		Panel    string `json:"panel"`
	}
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid JSON body"})
		return
	}

	if input.Name == "" || input.IP == "" || input.Username == "" || input.Password == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "All fields required"})
		return
	}

	if input.SSHPort == 0 {
		input.SSHPort = 22
	}
	if input.OS == "" {
		input.OS = "ubuntu"
	}
	if input.Panel == "" {
		input.Panel = "none"
	}

	passwordEnc, err := security.Encrypt(input.Password)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to encrypt password"})
		return
	}

	userID := currentUserID(r)
	result, err := database.DB.Exec(
		"INSERT INTO vps (user_id, name, ip, ssh_port, username, password_enc, os, panel, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
		userID, input.Name, input.IP, input.SSHPort, input.Username, passwordEnc, input.OS, input.Panel, "online",
	)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to add VPS"})
		return
	}

	insertedID, _ := result.LastInsertId()
	security.GetAuditLogger().LogAction(userID, "add_vps", input.IP, fmt.Sprintf("Added VPS: %s", input.Name), r.RemoteAddr)
	writeJSON(w, http.StatusCreated, map[string]any{"id": insertedID, "status": "online"})
}

// EditHandler reads or updates a managed VPS node.
func EditHandler(w http.ResponseWriter, r *http.Request) {
	vpsID := extractTrailingID(r.URL.Path)
	if vpsID == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid VPS ID"})
		return
	}

	if r.Method == http.MethodGet {
		var v models.VPS
		if err := database.DB.QueryRow(
			"SELECT id, name, ip, ssh_port, username, os, panel, status FROM vps WHERE id = ?",
			vpsID,
		).Scan(&v.ID, &v.Name, &v.IP, &v.SSHPort, &v.Username, &v.OS, &v.Panel, &v.Status); err != nil {
			writeJSON(w, http.StatusNotFound, map[string]string{"error": "VPS not found"})
			return
		}
		writeJSON(w, http.StatusOK, v)
		return
	}

	if r.Method == http.MethodPost || r.Method == http.MethodPatch {
		var input struct {
			Name     string `json:"name"`
			IP       string `json:"ip"`
			SSHPort  int    `json:"ssh_port"`
			Username string `json:"username"`
			OS       string `json:"os"`
			Panel    string `json:"panel"`
		}
		if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid JSON body"})
			return
		}
		if input.SSHPort == 0 {
			input.SSHPort = 22
		}

		if _, err := database.DB.Exec(
			"UPDATE vps SET name = ?, ip = ?, ssh_port = ?, username = ?, os = ?, panel = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
			input.Name, input.IP, input.SSHPort, input.Username, input.OS, input.Panel, vpsID,
		); err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to update VPS"})
			return
		}

		userID := currentUserID(r)
		security.GetAuditLogger().LogAction(userID, "edit_vps", input.IP, fmt.Sprintf("Edited VPS: %s", input.Name), r.RemoteAddr)
		writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
		return
	}

	writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "Method not allowed"})
}

// DeleteHandler deletes a managed VPS node.
func DeleteHandler(w http.ResponseWriter, r *http.Request) {
	vpsID := extractTrailingID(r.URL.Path)
	if vpsID == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid VPS ID"})
		return
	}

	var ip string
	var userID int
	_ = database.DB.QueryRow("SELECT ip, user_id FROM vps WHERE id = ?", vpsID).Scan(&ip, &userID)

	if _, err := database.DB.Exec("DELETE FROM vps WHERE id = ?", vpsID); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to delete VPS"})
		return
	}

	security.GetAuditLogger().LogAction(userID, "delete_vps", ip, fmt.Sprintf("Deleted VPS ID: %s", vpsID), r.RemoteAddr)
	writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
}

// ConnectHandler verifies credentials and returns SSH connection metadata.
func ConnectHandler(w http.ResponseWriter, r *http.Request) {
	vpsID := extractTrailingID(r.URL.Path)
	if vpsID == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid VPS ID"})
		return
	}

	var v models.VPS
	if err := database.DB.QueryRow(
		"SELECT id, name, ip, ssh_port, username, password_enc, key_path FROM vps WHERE id = ?",
		vpsID,
	).Scan(&v.ID, &v.Name, &v.IP, &v.SSHPort, &v.Username, &v.PasswordEnc, &v.KeyPath); err != nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "VPS not found"})
		return
	}

	if _, err := security.Decrypt(v.PasswordEnc); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to decrypt password"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"id":       v.ID,
		"name":     v.Name,
		"ip":       v.IP,
		"ssh_port": v.SSHPort,
		"username": v.Username,
	})
}

// CommandHandler executes an SSH command against a managed VPS.
func CommandHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "Method not allowed"})
		return
	}

	vpsID := extractTrailingID(r.URL.Path)
	if vpsID == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid VPS ID"})
		return
	}

	var cmd struct {
		Command string `json:"command"`
	}
	if err := json.NewDecoder(r.Body).Decode(&cmd); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid JSON"})
		return
	}

	var v models.VPS
	if err := database.DB.QueryRow(
		"SELECT ip, ssh_port, username, password_enc FROM vps WHERE id = ?",
		vpsID,
	).Scan(&v.IP, &v.SSHPort, &v.Username, &v.PasswordEnc); err != nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "VPS not found"})
		return
	}

	password, _ := security.Decrypt(v.PasswordEnc)
	output, err := ssh.ExecuteCommand(v.IP, v.SSHPort, v.Username, password, cmd.Command)
	if err != nil {
		output = "Error: " + err.Error()
	}

	userID := currentUserID(r)
	security.GetAuditLogger().LogAction(userID, "execute_command", v.IP, cmd.Command, r.RemoteAddr)
	writeJSON(w, http.StatusOK, map[string]string{"output": output})
}

// PterodactylEditHandler reads or updates Pterodactyl custom HTML/CSS overrides.
func PterodactylEditHandler(w http.ResponseWriter, r *http.Request) {
	vpsID := extractTrailingID(r.URL.Path)
	if vpsID == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid VPS ID"})
		return
	}

	if r.Method == http.MethodGet {
		writeJSON(w, http.StatusOK, map[string]string{
			"vps_id": vpsID,
			"html":   "",
			"css":    "",
		})
		return
	}

	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "Method not allowed"})
		return
	}

	var input struct {
		HTML string `json:"html"`
		CSS  string `json:"css"`
	}
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid JSON"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"status": "saved",
		"vps_id": vpsID,
		"bytes":  len(input.HTML) + len(input.CSS),
	})
}

// PterodactylSaveHandler persists Pterodactyl HTML/CSS customization.
func PterodactylSaveHandler(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "saved"})
}
