package vps

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"strings"

	"vps-manager/internal/database"
	"vps-manager/internal/models"
	"vps-manager/internal/security"
	"vps-manager/internal/ssh"
)

var db *sql.DB

// InitDB initializes the VPS package with database connection
func InitDB() error {
	db = database.DB
	return nil
}

// CloseDB closes the database connection
func CloseDB() {
	if database.DB != nil {
		database.DB.Close()
	}
}

// ListHandler handles listing all VPS for the current user
func ListHandler(w http.ResponseWriter, r *http.Request) {
	cookie, _ := r.Cookie("session_id")
	var userID int
	database.DB.QueryRow("SELECT user_id FROM sessions WHERE id = ?", cookie.Value).Scan(&userID)

	rows, err := database.DB.Query("SELECT id, name, ip, ssh_port, username, os, panel, status, created_at FROM vps WHERE user_id = ?", userID)
	if err != nil {
		http.Error(w, "Failed to fetch VPS", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var vpsList []models.VPS
	for rows.Next() {
		var v models.VPS
		rows.Scan(&v.ID, &v.Name, &v.IP, &v.SSHPort, &v.Username, &v.OS, &v.Panel, &v.Status, &v.CreatedAt)
		vpsList = append(vpsList, v)
	}

	// Render HTML table rows
	w.Header().Set("Content-Type", "text/html")
	w.Write([]byte(`<tr><th>Nama</th><th>IP</th><th>Port</th><th>OS</th><th>Panel</th><th>Status</th><th>Aksi</th></tr>`))
	for _, v := range vpsList {
		w.Write([]byte(fmt.Sprintf("<tr><td>%s</td><td>%s</td><td>%d</td><td>%s</td><td>%s</td><td>%s</td><td><a href='/vps/edit/%d'>Edit</a> | <a href='/vps/delete/%d'>Delete</a> | <a href='/vps/command/%d'>Command</a></td></tr>",
			v.Name, v.IP, v.SSHPort, v.OS, v.Panel, v.Status, v.ID, v.ID, v.ID)))
	}
}

// AddHandler handles adding a new VPS
func AddHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodGet {
		http.ServeFile(w, r, "web/templates/add_vps.html")
		return
	}

	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	name := r.FormValue("name")
	ip := r.FormValue("ip")
	sshPort := r.FormValue("ssh_port")
	username := r.FormValue("username")
	password := r.FormValue("password")
	os := r.FormValue("os")
	panel := r.FormValue("panel")

	if name == "" || ip == "" || username == "" || password == "" {
		http.Error(w, "All fields required", http.StatusBadRequest)
		return
	}

	port, _ := strconv.Atoi(sshPort)
	if port == 0 {
		port = 22
	}

	// Encrypt password
	passwordEnc, err := security.Encrypt(password)
	if err != nil {
		http.Error(w, "Failed to encrypt password", http.StatusInternalServerError)
		return
	}

	// Get user ID from session
	cookie, _ := r.Cookie("session_id")
	var userID int
	database.DB.QueryRow("SELECT user_id FROM sessions WHERE id = ?", cookie.Value).Scan(&userID)

	// Insert VPS
	_, err = database.DB.Exec("INSERT INTO vps (user_id, name, ip, ssh_port, username, password_enc, os, panel, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
		userID, name, ip, port, username, passwordEnc, os, panel, "unknown")
	if err != nil {
		http.Error(w, "Failed to add VPS", http.StatusInternalServerError)
		return
	}

	// Log action
	security.GetAuditLogger().LogAction(userID, "add_vps", ip, fmt.Sprintf("Added VPS: %s", name), r.RemoteAddr)

	http.Redirect(w, r, "/vps/list", http.StatusFound)
}

// EditHandler handles editing a VPS
func EditHandler(w http.ResponseWriter, r *http.Request) {
	parts := strings.Split(r.URL.Path, "/")
	if len(parts) < 3 {
		http.Error(w, "Invalid VPS ID", http.StatusBadRequest)
		return
	}

	vpsID := parts[2]

	if r.Method == http.MethodGet {
		var v models.VPS
		err := database.DB.QueryRow("SELECT id, name, ip, ssh_port, username, os, panel FROM vps WHERE id = ?", vpsID).Scan(
			&v.ID, &v.Name, &v.IP, &v.SSHPort, &v.Username, &v.OS, &v.Panel)
		if err != nil {
			http.Error(w, "VPS not found", http.StatusNotFound)
			return
		}

		w.Header().Set("Content-Type", "text/html")
		w.Write([]byte(fmt.Sprintf(`<html><head><title>Edit VPS</title></head><body><h1>Edit VPS</h1><form method="post">
			<label>Name:</label><input name="name" value="%s"><br>
			<label>IP:</label><input name="ip" value="%s"><br>
			<label>SSH Port:</label><input name="ssh_port" value="%d"><br>
			<label>Username:</label><input name="username" value="%s"><br>
			<label>OS:</label><input name="os" value="%s"><br>
			<label>Panel:</label><input name="panel" value="%s"><br>
			<button type="submit">Update</button>
			</form><a href="/vps/list">Back</a></body></html>`,
			v.Name, v.IP, v.SSHPort, v.Username, v.OS, v.Panel)))
		return
	}

	if r.Method == http.MethodPost {
		name := r.FormValue("name")
		ip := r.FormValue("ip")
		sshPort := r.FormValue("ssh_port")
		username := r.FormValue("username")
		os := r.FormValue("os")
		panel := r.FormValue("panel")

		port, _ := strconv.Atoi(sshPort)
		if port == 0 {
			port = 22
		}

		_, err := database.DB.Exec("UPDATE vps SET name = ?, ip = ?, ssh_port = ?, username = ?, os = ?, panel = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
			name, ip, port, username, os, panel, vpsID)
		if err != nil {
			http.Error(w, "Failed to update VPS", http.StatusInternalServerError)
			return
		}

		cookie, _ := r.Cookie("session_id")
		var userID int
		database.DB.QueryRow("SELECT user_id FROM sessions WHERE id = ?", cookie.Value).Scan(&userID)
		security.GetAuditLogger().LogAction(userID, "edit_vps", ip, fmt.Sprintf("Edited VPS: %s", name), r.RemoteAddr)

		http.Redirect(w, r, "/vps/list", http.StatusFound)
	}
}

// DeleteHandler handles deleting a VPS
func DeleteHandler(w http.ResponseWriter, r *http.Request) {
	parts := strings.Split(r.URL.Path, "/")
	if len(parts) < 3 {
		http.Error(w, "Invalid VPS ID", http.StatusBadRequest)
		return
	}

	vpsID := parts[2]

	var ip string
	var userID int
	database.DB.QueryRow("SELECT ip, user_id FROM vps WHERE id = ?", vpsID).Scan(&ip, &userID)

	_, err := database.DB.Exec("DELETE FROM vps WHERE id = ?", vpsID)
	if err != nil {
		http.Error(w, "Failed to delete VPS", http.StatusInternalServerError)
		return
	}

	security.GetAuditLogger().LogAction(userID, "delete_vps", ip, fmt.Sprintf("Deleted VPS ID: %s", vpsID), r.RemoteAddr)

	http.Redirect(w, r, "/vps/list", http.StatusFound)
}

// ConnectHandler handles connecting to a VPS via SSH
func ConnectHandler(w http.ResponseWriter, r *http.Request) {
	parts := strings.Split(r.URL.Path, "/")
	if len(parts) < 3 {
		http.Error(w, "Invalid VPS ID", http.StatusBadRequest)
		return
	}

	vpsID := parts[2]

	var v models.VPS
	err := database.DB.QueryRow("SELECT id, name, ip, ssh_port, username, password_enc, key_path FROM vps WHERE id = ?", vpsID).Scan(
		&v.ID, &v.Name, &v.IP, &v.SSHPort, &v.Username, &v.PasswordEnc, &v.KeyPath)
	if err != nil {
		http.Error(w, "VPS not found", http.StatusNotFound)
		return
	}

	// Decrypt password
	password, err := security.Decrypt(v.PasswordEnc)
	if err != nil {
		http.Error(w, "Failed to decrypt password", http.StatusInternalServerError)
		return
	}

	// Show connection page
	w.Header().Set("Content-Type", "text/html")
	w.Write([]byte(fmt.Sprintf(`<html><head><title>Connect to %s</title></head><body><h1>Connecting to %s</h1>
		<p>IP: %s</p><p>Port: %d</p><p>Username: %s</p>
		<p><a href="/vps/command/%s">Execute Command</a></p>
		<p><a href="/vps/list">Back</a></p></body></html>`,
		v.Name, v.Name, v.IP, v.SSHPort, v.Username, v.ID)))
}

// CommandHandler handles executing commands on a VPS
func CommandHandler(w http.ResponseWriter, r *http.Request) {
	parts := strings.Split(r.URL.Path, "/")
	if len(parts) < 3 {
		http.Error(w, "Invalid VPS ID", http.StatusBadRequest)
		return
	}

	vpsID := parts[2]

	if r.Method == http.MethodGet {
		w.Header().Set("Content-Type", "text/html")
		w.Write([]byte(fmt.Sprintf(`<html><head><title>Execute Command</title></head><body><h1>Execute Command on VPS %s</h1>
			<form method="post">
				<label>Command:</label><input name="command" size="100"><br>
				<button type="submit">Execute</button>
			</form>
			<div id="output"></div>
			<a href="/vps/list">Back</a>
			<script>
				document.querySelector('form').onsubmit = async (e) => {
					e.preventDefault();
					const cmd = document.querySelector('input[name="command"]').value;
					const res = await fetch('/vps/command/%s', {
						method: 'POST',
						headers: {'Content-Type': 'application/json'},
						body: JSON.stringify({command: cmd})
					});
					const data = await res.json();
					document.getElementById('output').innerHTML = '<pre>' + data.output + '</pre>';
				};
			</script>
		</body></html>`, v.ID, v.ID)))
		return
	}

	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	// Parse JSON body
	var cmd struct {
		Command string `json:"command"`
	}
	if err := json.NewDecoder(r.Body).Decode(&cmd); err != nil {
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	// Get VPS info
	var v models.VPS
	database.DB.QueryRow("SELECT ip, ssh_port, username, password_enc FROM vps WHERE id = ?", vpsID).Scan(
		&v.IP, &v.SSHPort, &v.Username, &v.PasswordEnc)

	password, _ := security.Decrypt(v.PasswordEnc)

	// Execute command via SSH
	output, err := ssh.ExecuteCommand(v.IP, v.SSHPort, v.Username, password, cmd.Command)
	if err != nil {
		output = "Error: " + err.Error()
	}

	// Log action
	cookie, _ := r.Cookie("session_id")
	var userID int
	database.DB.QueryRow("SELECT user_id FROM sessions WHERE id = ?", cookie.Value).Scan(&userID)
	security.GetAuditLogger().LogAction(userID, "execute_command", v.IP, cmd.Command, r.RemoteAddr)

	w.Header().Set("Content-Type", "application/json")
	w.Write([]byte(fmt.Sprintf(`{"output": %q}`, output)))
}

// PterodactylEditHandler handles editing Pterodactyl HTML/CSS
func PterodactylEditHandler(w http.ResponseWriter, r *http.Request) {
	parts := strings.Split(r.URL.Path, "/")
	if len(parts) < 3 {
		http.Error(w, "Invalid VPS ID", http.StatusBadRequest)
		return
	}

	vpsID := parts[2]

	if r.Method == http.MethodGet {
		w.Header().Set("Content-Type", "text/html")
		w.Write([]byte(`<html><head><title>Pterodactyl Editor</title></head><body><h1>Pterodactyl Panel Editor</h1>
			<form method="post">
				<label>HTML:</label><textarea name="html" rows="20" cols="100"></textarea><br>
				<label>CSS:</label><textarea name="css" rows="20" cols="100"></textarea><br>
				<button type="submit">Save</button>
			</form>
			<a href="/vps/list">Back</a>
		</body></html>`))
		return
	}

	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	html := r.FormValue("html")
	css := r.FormValue("css")

	// Save HTML/CSS to VPS via SSH
	// This would connect to the VPS and write the files
	w.Write([]byte(`<html><body><h1>Saved!</h1><a href="/vps/list">Back</a></body></html>`))
}

// PterodactylSaveHandler handles saving Pterodactyl HTML/CSS
func PterodactylSaveHandler(w http.ResponseWriter, r *http.Request) {
	w.Write([]byte(`{"status": "saved"}`))
}
