package models

import (
	"time"
)

// VPS represents a managed VPS server
type VPS struct {
	ID          int       `json:"id"`
	Name        string    `json:"name"`
	IP          string    `json:"ip"`
	SSHPort     int       `json:"ssh_port"`
	Username    string    `json:"username"`
	PasswordEnc string    `json:"password_enc"` // encrypted
	KeyPath     string    `json:"key_path"`     // path to private key
	OS          string    `json:"os"`           // ubuntu, debian, centos, etc.
	Panel       string    `json:"panel"`        // aapanel, pterodactyl, nodejs, none
	Status      string    `json:"status"`       // online, offline, unknown
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
	UserID      int       `json:"user_id"`
}

// User represents a registered user
type User struct {
	ID           int       `json:"id"`
	Username     string    `json:"username"`
	PasswordHash string    `json:"password_hash"`
	Email        string    `json:"email"`
	TwoFASecret  string    `json:"twofa_secret"`
	TwoFAEnabled bool      `json:"twofa_enabled"`
	CreatedAt    time.Time `json:"created_at"`
}

// AuditLog represents an audit log entry
type AuditLog struct {
	ID        int       `json:"id"`
	UserID    int       `json:"user_id"`
	Action    string    `json:"action"`
	Target    string    `json:"target"`
	Details   string    `json:"details"`
	IPAddress string    `json:"ip_address"`
	CreatedAt time.Time `json:"created_at"`
}

// Session represents a user session
type Session struct {
	ID        string    `json:"id"`
	UserID    int       `json:"user_id"`
	Token     string    `json:"token"`
	ExpiresAt time.Time `json:"expires_at"`
	CreatedAt time.Time `json:"created_at"`
}
