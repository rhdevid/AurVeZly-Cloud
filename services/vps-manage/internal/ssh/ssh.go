package ssh

import (
	"crypto/rand"
	"crypto/rsa"
	"crypto/x509"
	"encoding/pem"
	"fmt"
	"io"
	"net"
	"os"
	"sync"
	"time"

	"golang.org/x/crypto/ssh"
)

// SSHClient represents an SSH connection
type SSHClient struct {
	client *ssh.Client
	config *ssh.ClientConfig
}

// Connect connects to an SSH server
func Connect(host string, port int, username, password, keyPath string) (*SSHClient, error) {
	var authMethods []ssh.AuthMethod

	// Try password authentication
	if password != "" {
		authMethods = append(authMethods, ssh.Password(password))
	}

	// Try key authentication
	if keyPath != "" {
		key, err := os.ReadFile(keyPath)
		if err == nil {
			signer, err := ssh.ParsePrivateKey(key)
			if err == nil {
				authMethods = append(authMethods, ssh.PublicKeys(signer))
			}
		}
	}

	if len(authMethods) == 0 {
		return nil, fmt.Errorf("no authentication method available")
	}

	config := &ssh.ClientConfig{
		User:            username,
		Auth:            authMethods,
		HostKeyCallback: ssh.InsecureIgnoreHostKey(),
		Timeout:         30 * time.Second,
	}

	addr := fmt.Sprintf("%s:%d", host, port)
	client, err := ssh.Dial("tcp", addr, config)
	if err != nil {
		return nil, err
	}

	return &SSHClient{
		client: client,
		config: config,
	}, nil
}

// ExecuteCommand executes a command on the remote server
func (c *SSHClient) ExecuteCommand(command string) (string, error) {
	session, err := c.client.NewSession()
	if err != nil {
		return "", err
	}
	defer session.Close()

	output, err := session.CombinedOutput(command)
	if err != nil {
		return string(output), err
	}

	return string(output), nil
}

// ExecuteScript executes a script on the remote server
func (c *SSHClient) ExecuteScript(script string) (string, error) {
	session, err := c.client.NewSession()
	if err != nil {
		return "", err
	}
	defer session.Close()

	writeCmd := fmt.Sprintf("cat > /tmp/install_script.sh << 'EOF'\n%s\nEOF\nchmod +x /tmp/install_script.sh\nbash /tmp/install_script.sh", script)
	output, err := session.CombinedOutput(writeCmd)
	if err != nil {
		return string(output), err
	}

	return string(output), nil
}

// Close closes the SSH connection
func (c *SSHClient) Close() error {
	return c.client.Close()
}

// Pool manages SSH connections
type Pool struct {
	connections map[string]*SSHClient
	mu          sync.Mutex
}

var pool *Pool

// InitPool initializes the SSH connection pool
func InitPool() {
	pool = &Pool{
		connections: make(map[string]*SSHClient),
	}
}

// GetConnection gets or creates an SSH connection
func (p *Pool) GetConnection(host string, port int, username, password, keyPath string) (*SSHClient, error) {
	key := fmt.Sprintf("%s:%d:%s", host, port, username)

	p.mu.Lock()
	defer p.mu.Unlock()

	if client, ok := p.connections[key]; ok {
		return client, nil
	}

	client, err := Connect(host, port, username, password, keyPath)
	if err != nil {
		return nil, err
	}

	p.connections[key] = client
	return client, nil
}

// CloseAll closes all connections
func (p *Pool) CloseAll() {
	p.mu.Lock()
	defer p.mu.Unlock()

	for key, client := range p.connections {
		client.Close()
		delete(p.connections, key)
	}
}

// ExecuteCommand is a convenience function to execute a command via SSH
func ExecuteCommand(host string, port int, username, password, command string) (string, error) {
	client, err := Connect(host, port, username, password, "")
	if err != nil {
		return "", err
	}
	defer client.Close()

	return client.ExecuteCommand(command)
}

// GenerateKeyPair generates a new SSH key pair
func GenerateKeyPair() (privateKey []byte, publicKey []byte, err error) {
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		return nil, nil, err
	}

	signer, err := ssh.NewSignerFromKey(key)
	if err != nil {
		return nil, nil, err
	}

	// Marshal private key to PKCS8 PEM block
	privateKeyDER, err := x509.MarshalPKCS8PrivateKey(key)
	if err != nil {
		return nil, nil, err
	}
	privateKeyBlock := pem.Block{Type: "PRIVATE KEY", Bytes: privateKeyDER}
	privateKeyBytes := pem.EncodeToMemory(&privateKeyBlock)

	// Marshal public key to OpenSSH authorized_keys format
	publicKeyBytes := ssh.MarshalAuthorizedKey(signer.PublicKey())

	return privateKeyBytes, publicKeyBytes, nil
}

func randBytes(n int) []byte {
	b := make([]byte, n)
	if _, err := io.ReadFull(rand.Reader, b); err != nil {
		panic(err)
	}
	return b
}
