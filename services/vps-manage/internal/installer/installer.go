package installer

import (
	"encoding/json"
	"net/http"
)

// Panel represents an installable panel
type Panel struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Description string `json:"description"`
	Script      string `json:"script"`
}

// Available panels
var Panels = []Panel{
	{
		ID:          "aapanel",
		Name:        "aaPanel",
		Description: "Free hosting control panel",
		Script:      `curl -sO http://www.aapanel.com/script/install_6.0_en.sh && bash install_6.0_en.sh`,
	},
	{
		ID:          "pterodactyl",
		Name:        "Pterodactyl",
		Description: "Game server management panel",
		Script:      `curl -sO https://pterodactyl-installer.sh && bash pterodactyl-installer.sh`,
	},
	{
		ID:          "nodejs",
		Name:        "Node.js",
		Description: "JavaScript runtime",
		Script:      `curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs`,
	},
	{
		ID:          "docker",
		Name:        "Docker",
		Description: "Container platform",
		Script:      `curl -fsSL https://get.docker.com -o get-docker.sh && sh get-docker.sh`,
	},
	{
		ID:          "nginx",
		Name:        "Nginx",
		Description: "Web server",
		Script:      `apt-get update && apt-get install -y nginx`,
	},
}

// Init initializes the installer
func Init() {
	// Nothing to initialize for now
}

// List returns all available panels
func List() []Panel {
	return Panels
}

// InstallHandler handles panel installation
func InstallHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.Write([]byte(`{"status": "installation started"}`))
}

// ListHandler returns available panels
func ListHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	panels := List()
	json.NewEncoder(w).Encode(panels)
}
