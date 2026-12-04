package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"

	"vps-manager/internal/auth"
	"vps-manager/internal/installer"
	"vps-manager/internal/security"
	"vps-manager/internal/ssh"
	"vps-manager/internal/vps"
)

func healthHandler(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(map[string]string{
		"status":  "ok",
		"service": "vps-manage",
	})
}

func main() {
	if err := security.Init(); err != nil {
		log.Fatalf("Failed to init security: %v", err)
	}

	if err := vps.InitDB(); err != nil {
		log.Fatalf("Failed to init DB: %v", err)
	}
	defer vps.CloseDB()

	ssh.InitPool()
	installer.Init()

	mux := http.NewServeMux()

	// Health check
	mux.HandleFunc("/healthz", healthHandler)

	// Auth routes (JSON API)
	mux.HandleFunc("/api/v1/auth/login", auth.LoginHandler)
	mux.HandleFunc("/api/v1/auth/logout", auth.LogoutHandler)
	mux.HandleFunc("/api/v1/auth/register", auth.RegisterHandler)
	mux.HandleFunc("/api/v1/auth/2fa", auth.TwoFAHandler)

	// VPS management routes (JSON API)
	mux.HandleFunc("/api/v1/vps", auth.AuthMiddleware(vps.ListHandler))
	mux.HandleFunc("/api/v1/vps/list", auth.AuthMiddleware(vps.ListHandler))
	mux.HandleFunc("/api/v1/vps/add", auth.AuthMiddleware(vps.AddHandler))
	mux.HandleFunc("/api/v1/vps/edit/", auth.AuthMiddleware(vps.EditHandler))
	mux.HandleFunc("/api/v1/vps/delete/", auth.AuthMiddleware(vps.DeleteHandler))
	mux.HandleFunc("/api/v1/vps/connect/", auth.AuthMiddleware(vps.ConnectHandler))
	mux.HandleFunc("/api/v1/vps/command/", auth.AuthMiddleware(vps.CommandHandler))

	// Panel installer routes (JSON API)
	mux.HandleFunc("/api/v1/install/", auth.AuthMiddleware(installer.InstallHandler))
	mux.HandleFunc("/api/v1/install/list", auth.AuthMiddleware(installer.ListHandler))

	// Pterodactyl editor routes (JSON API)
	mux.HandleFunc("/api/v1/pterodactyl/edit/", auth.AuthMiddleware(vps.PterodactylEditHandler))
	mux.HandleFunc("/api/v1/pterodactyl/save/", auth.AuthMiddleware(vps.PterodactylSaveHandler))

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("VPS Manager API starting on :%s", port)
	if err := http.ListenAndServe(":"+port, mux); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}
