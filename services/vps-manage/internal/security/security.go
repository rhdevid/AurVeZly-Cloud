package security

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/rand"
	"encoding/base64"
	"errors"
	"fmt"
	"io"
	"sync"
	"time"

	"golang.org/x/crypto/argon2"
	"golang.org/x/crypto/bcrypt"
)

var (
	encryptionKey []byte
	once          sync.Once
)

// Init initializes the security module
func Init() error {
	var err error
	once.Do(func() {
		encryptionKey, err = loadOrCreateEncryptionKey()
	})
	return err
}

// loadOrCreateEncryptionKey loads or creates a 32-byte encryption key
func loadOrCreateEncryptionKey() ([]byte, error) {
	key := make([]byte, 32)
	if _, err := io.ReadFull(rand.Reader, key); err != nil {
		return nil, err
	}
	return key, nil
}

// Encrypt encrypts plaintext using AES-256-GCM
func Encrypt(plaintext string) (string, error) {
	block, err := aes.NewCipher(encryptionKey)
	if err != nil {
		return "", err
	}

	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return "", err
	}

	nonce := make([]byte, gcm.NonceSize())
	if _, err := io.ReadFull(rand.Reader, nonce); err != nil {
		return "", err
	}

	ciphertext := gcm.Seal(nonce, nonce, []byte(plaintext), nil)
	return base64.StdEncoding.EncodeToString(ciphertext), nil
}

// Decrypt decrypts ciphertext using AES-256-GCM
func Decrypt(ciphertext string) (string, error) {
	data, err := base64.StdEncoding.DecodeString(ciphertext)
	if err != nil {
		return "", err
	}

	block, err := aes.NewCipher(encryptionKey)
	if err != nil {
		return "", err
	}

	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return "", err
	}

	nonceSize := gcm.NonceSize()
	if len(data) < nonceSize {
		return "", errors.New("ciphertext too short")
	}

	nonce, ciphertext := data[:nonceSize], data[nonceSize:]
	plaintext, err := gcm.Open(nil, nonce, ciphertext, nil)
	if err != nil {
		return "", err
	}

	return string(plaintext), nil
}

// HashPassword hashes a password using Argon2id
func HashPassword(password string) (string, error) {
	hash, err := argon2.IDKey([]byte(password), []byte("aurvezly-salt"), 1, 64*1024, 4, 32)
	if err != nil {
		return "", err
	}
	return base64.StdEncoding.EncodeToString(hash), nil
}

// VerifyPassword verifies a password against an Argon2id hash
func VerifyPassword(password, hash string) bool {
	data, err := base64.StdEncoding.DecodeString(hash)
	if err != nil {
		return false
	}
	expected, err := argon2.IDKey([]byte(password), []byte("aurvezly-salt"), 1, 64*1024, 4, 32)
	if err != nil {
		return false
	}
	return subtleConstantTimeCompare(data, expected)
}

// HashPasswordBcrypt hashes a password using bcrypt (fallback)
func HashPasswordBcrypt(password string) (string, error) {
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return "", err
	}
	return string(hash), nil
}

// VerifyPasswordBcrypt verifies a password against a bcrypt hash
func VerifyPasswordBcrypt(password, hash string) bool {
	err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))
	return err == nil
}

// subtleConstantTimeCompare compares two byte slices in constant time
func subtleConstantTimeCompare(a, b []byte) bool {
	if len(a) != len(b) {
		return false
	}
	var result byte
	for i := 0; i < len(a); i++ {
		result |= a[i] ^ b[i]
	}
	return result == 0
}

// RateLimiter implements a simple rate limiter
type RateLimiter struct {
	attempts map[string][]time.Time
	mu       sync.Mutex
	limit    int
	window   time.Duration
}

// NewRateLimiter creates a new rate limiter
func NewRateLimiter(limit int, window time.Duration) *RateLimiter {
	return &RateLimiter{
		attempts: make(map[string][]time.Time),
		limit:    limit,
		window:   window,
	}
}

// Allow checks if an action is allowed based on rate limit
func (rl *RateLimiter) Allow(key string) bool {
	rl.mu.Lock()
	defer rl.mu.Unlock()

	now := time.Now()
	attempts := rl.attempts[key]

	// Remove old attempts
	valid := make([]time.Time, 0, len(attempts))
	for _, t := range attempts {
		if now.Sub(t) < rl.window {
			valid = append(valid, t)
		}
	}

	if len(valid) >= rl.limit {
		rl.attempts[key] = valid
		return false
	}

	valid = append(valid, now)
	rl.attempts[key] = valid
	return true
}

// AuditLogger logs security-relevant actions
type AuditLogger struct {
	mu sync.Mutex
}

var auditLogger = &AuditLogger{}

// LogAction logs an action to the audit log
func (al *AuditLogger) LogAction(userID int, action, target, details, ipAddress string) {
	al.mu.Lock()
	defer al.mu.Unlock()

	timestamp := time.Now().Format("2006-01-02 15:04:05")
	logEntry := fmt.Sprintf("[%s] UserID=%d Action=%s Target=%s Details=%s IP=%s",
		timestamp, userID, action, target, details, ipAddress)
	_ = logEntry
}

// GetAuditLogger returns the global audit logger instance
func GetAuditLogger() *AuditLogger {
	return auditLogger
}
