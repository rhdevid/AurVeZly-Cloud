// Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    loadVpsList();
    loadPanels();
});

async function loadVpsList() {
    try {
        const response = await fetch('/vps/list');
        const html = await response.text();
        document.getElementById('vpsTableBody').innerHTML = html;
    } catch (error) {
        console.error('Error loading VPS list:', error);
    }
}

async function loadPanels() {
    try {
        const response = await fetch('/install/list');
        const panels = await response.json();
        const panelGrid = document.getElementById('panelGrid');
        
        panelGrid.innerHTML = panels.map(panel => `
            <div class="panel-card">
                <h3>${panel.name}</h3>
                <p>${panel.description}</p>
                <button onclick="installPanel('${panel.id}')">Install</button>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading panels:', error);
    }
}

async function installPanel(panelId) {
    if (!confirm('Apakah Anda yakin ingin menginstal panel ini?')) return;
    
    try {
        const response = await fetch('/install/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ panelId: panelId })
        });
        
        const result = await response.json();
        alert(result.status || 'Installation started');
    } catch (error) {
        console.error('Error installing panel:', error);
        alert('Error installing panel');
    }
}
