package crypto

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/rand"
	"encoding/base64"
	"errors"
	"io"
	"os"
)

// EncryptionKey is the 32-byte AES-256 key loaded from VPS_MASTER_KEY env var
var EncryptionKey []byte

// Init loads the encryption key from environment variable VPS_MASTER_KEY
func Init() error {
	keyStr := os.Getenv("VPS_MASTER_KEY")
	if keyStr == "" {
		return errors.New("VPS_MASTER_KEY environment variable is required")
	}

	key := []byte(keyStr)
	if len(key) != 32 {
		return errors.New("VPS_MASTER_KEY must be exactly 32 bytes (256 bits)")
	}

	EncryptionKey = key
	return nil
}

// Encrypt encrypts plaintext using AES-256-GCM
func Encrypt(plaintext []byte) ([]byte, error) {
	block, err := aes.NewCipher(EncryptionKey)
	if err != nil {
		return nil, err
	}

	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return nil, err
	}

	nonce := make([]byte, gcm.NonceSize())
	if _, err := io.ReadFull(rand.Reader, nonce); err != nil {
		return nil, err
	}

	ciphertext := gcm.Seal(nonce, nonce, plaintext, nil)
	return ciphertext, nil
}

// Decrypt decrypts ciphertext using AES-256-GCM
func Decrypt(ciphertext []byte) ([]byte, error) {
	block, err := aes.NewCipher(EncryptionKey)
	if err != nil {
		return nil, err
	}

	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return nil, err
	}

	nonceSize := gcm.NonceSize()
	if len(ciphertext) < nonceSize {
		return nil, errors.New("ciphertext too short")
	}

	nonce, ciphertext := ciphertext[:nonceSize], ciphertext[nonceSize:]
	plaintext, err := gcm.Open(nil, nonce, ciphertext, nil)
	if err != nil {
		return nil, err
	}

	return plaintext, nil
}

// EncryptString encrypts a string and returns base64-encoded ciphertext
func EncryptString(plaintext string) (string, error) {
	ciphertext, err := Encrypt([]byte(plaintext))
	if err != nil {
		return "", err
	}
	return base64.StdEncoding.EncodeToString(ciphertext), nil
}

// DecryptString decrypts a base64-encoded ciphertext and returns plaintext string
func DecryptString(ciphertext string) (string, error) {
	data, err := base64.StdEncoding.DecodeString(ciphertext)
	if err != nil {
		return "", err
	}
	plaintext, err := Decrypt(data)
	if err != nil {
		return "", err
	}
	return string(plaintext), nil
}
