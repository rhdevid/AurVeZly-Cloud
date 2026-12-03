package main

import (
	"log"
	"net/http"
	"os"

	"vps-manager/internal/auth"
	"vps-manager/internal/vps"
	"vps-manager/internal/ssh"
	"vps-manager/internal/installer"
	"vps-manager/internal/security"
)

func main() {
	// Initialize security (encryption, rate limiter, audit log)
	if err := security.Init(); err != nil {
		log.Fatalf("Failed to init security: %v", err)
	}

	// Initialize database (SQLite)
	if err := vps.InitDB(); err != nil {
		log.Fatalf("Failed to init DB: %v", err)
	}
	defer vps.CloseDB()

	// Initialize SSH connection pool
	ssh.InitPool()

	// Initialize installer
	installer.Init()

	// Setup routes
	mux := http.NewServeMux()

	// Auth routes
	mux.HandleFunc("/login", auth.LoginHandler)
	mux.HandleFunc("/logout", auth.LogoutHandler)
	mux.HandleFunc("/register", auth.RegisterHandler)
	mux.HandleFunc("/2fa", auth.TwoFAHandler)

	// Dashboard
	mux.HandleFunc("/", auth.AuthMiddleware(DashboardHandler))
	mux.HandleFunc("/dashboard", auth.AuthMiddleware(DashboardHandler))

	// VPS management
	mux.HandleFunc("/vps/list", auth.AuthMiddleware(vps.ListHandler))
	mux.HandleFunc("/vps/add", auth.AuthMiddleware(vps.AddHandler))
	mux.HandleFunc("/vps/edit/", auth.AuthMiddleware(vps.EditHandler))
	mux.HandleFunc("/vps/delete/", auth.AuthMiddleware(vps.DeleteHandler))
	mux.HandleFunc("/vps/connect/", auth.AuthMiddleware(vps.ConnectHandler))
	mux.HandleFunc("/vps/command/", auth.AuthMiddleware(vps.CommandHandler))

	// Installer
	mux.HandleFunc("/install/", auth.AuthMiddleware(installer.InstallHandler))
	mux.HandleFunc("/install/list", auth.AuthMiddleware(installer.ListHandler))

	// Pterodactyl editor
	mux.HandleFunc("/pterodactyl/edit/", auth.AuthMiddleware(vps.PterodactylEditHandler))
	mux.HandleFunc("/pterodactyl/save/", auth.AuthMiddleware(vps.PterodactylSaveHandler))

	// Static files
	fs := http.FileServer(http.Dir("web/static"))
	mux.Handle("/static/", http.StripPrefix("/static/", fs))

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("VPS Manager starting on :%s", port)
	if err := http.ListenAndServe(":"+port, mux); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}
