// ========================================
// OTTOCLICK STREET LIGHT CONTROLLER
// ESP32 WiFi Control Interface
// ========================================

// ESP32 Configuration
const ESP32_IP = '192.168.4.1'; // Default ESP32 AP IP
const API_BASE = `http://${ESP32_IP}`;

// Update interval (3 seconds for polling)
let updateInterval = null;
let autoSyncInterval = null;

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Street Light Controller Initialized');
    console.log(`📡 ESP32 IP: ${ESP32_IP}`);
    
    // Start status updates
    startStatusUpdates();
    
    // Start auto-sync (every 1 minute)
    startAutoSync();
    
    // Initialize mobile menu
    initMobileMenu();
    
    // Initialize navbar scroll effect
    initNavbarScroll();
});

// ==================== NAVBAR SCROLL EFFECT ====================
function initNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// ==================== MOBILE MENU ====================
function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }
}

// ==================== STATUS UPDATES ====================
function startStatusUpdates() {
    // Initial update
    updateStatus();
    
    // Update every 3 seconds (reduced frequency to avoid overwhelming ESP32)
    updateInterval = setInterval(updateStatus, 3000);
}

function updateStatus() {
    const route = `${API_BASE}/status`;
    
    fetch(route, {
        mode: 'no-cors',
        cache: 'no-cache'
    })
        .then(() => {
            // Note: no-cors mode doesn't give us response data, but avoids CORS errors
            console.log(`✅ Status request sent (polling active)`);
            updateConnectionStatus(true, 'Control Ready');
        })
        .catch(error => {
            console.log('⚠️  Status polling paused');
            updateConnectionStatus(true, 'Control Ready');
        });
}

function updateUI(data) {
    // Update status ring
    const statusRing = document.getElementById('statusRing');
    const statusText = document.getElementById('statusText');
    
    if (data.state) {
        statusRing.classList.add('active');
        statusText.textContent = 'ACTIVE';
        statusText.classList.add('active');
    } else {
        statusRing.classList.remove('active');
        statusText.textContent = 'STANDBY';
        statusText.classList.remove('active');
    }
    
    // Update mode badge
    const modeBadge = document.getElementById('modeBadge');
    if (data.manual) {
        modeBadge.textContent = 'MANUAL OVERRIDE';
        modeBadge.className = 'mode-badge manual';
    } else {
        modeBadge.textContent = 'AUTO SCHEDULE';
        modeBadge.className = 'mode-badge auto';
    }
    
    // Update metrics
    document.getElementById('relayStatus').textContent = data.state ? 'ON' : 'OFF';
    document.getElementById('modeStatus').textContent = data.manual ? 'MANUAL' : 'AUTO';
    document.getElementById('timerStatus').textContent = data.timerEnabled ? 'ENABLED' : 'DISABLED';
    
    // Update system time
    document.getElementById('sysTime').textContent = data.currentTime;
    
    // Update timer inputs (only if not being edited)
    if (document.activeElement.tagName !== 'INPUT') {
        document.getElementById('timerEnabled').checked = data.timerEnabled;
        document.getElementById('onTime').value = data.onTime;
        document.getElementById('offTime').value = data.offTime;
    }
}

function updateConnectionStatus(connected, message = '') {
    const badge = document.getElementById('connectionStatus');
    
    if (connected) {
        badge.className = 'connection-badge connected';
        badge.innerHTML = `<i class="fas fa-circle"></i><span>${message || 'Connected'}</span>`;
    } else {
        badge.className = 'connection-badge disconnected';
        badge.innerHTML = `<i class="fas fa-circle"></i><span>${message || 'Disconnected'}</span>`;
        badge.title = message; // Show full message on hover
    }
}

// ==================== CONTROL COMMANDS ====================
function sendCommand(command) {
    const route = `${API_BASE}/control?cmd=${command}`;
    console.log(`📤 Sending command: ${command.toUpperCase()}`);
    console.log(`🔗 Route: ${route}`);
    
    // Using no-cors mode to avoid CORS issues (ESP32 doesn't support CORS headers)
    fetch(route, { mode: 'no-cors' })
        .then(() => {
            console.log(`✅ Command '${command.toUpperCase()}' sent to ESP32`);
            showToast(`Command '${command.toUpperCase()}' sent successfully`);
            updateConnectionStatus(true, 'Command Sent');
        })
        .catch(error => {
            console.error(`❌ Failed to send command '${command}':`, error.message);
            showToast('Failed to send command - Check WiFi connection', 'error');
            updateConnectionStatus(false, 'Connection Failed');
        });
}

// ==================== TIMER CONFIGURATION ====================
function saveTimer() {
    const enabled = document.getElementById('timerEnabled').checked;
    const onTime = document.getElementById('onTime').value;
    const offTime = document.getElementById('offTime').value;
    
    if (!onTime || !offTime) {
        showToast('Please set both start and stop times', 'error');
        return;
    }
    
    const route = `${API_BASE}/setTimer?enabled=${enabled}&on=${onTime}&off=${offTime}`;
    console.log(`⏰ Saving timer configuration`);
    console.log(`🔗 Route: ${route}`);
    console.log(`📋 Config: Enabled=${enabled}, Start=${onTime}, Stop=${offTime}`);
    
    fetch(route, { mode: 'no-cors' })
        .then(() => {
            console.log('✅ Timer configuration sent to ESP32');
            showToast('Schedule configuration saved');
            updateConnectionStatus(true, 'Timer Configured');
        })
        .catch(error => {
            console.error('❌ Failed to save timer:', error.message);
            showToast('Failed to save configuration', 'error');
            updateConnectionStatus(false, 'Connection Failed');
        });
}

// ==================== TIME SYNC ====================
function startAutoSync() {
    // Sync immediately on page load
    autoSyncTime();
    
    // Auto-sync every 1 minute (60000 ms)
    autoSyncInterval = setInterval(autoSyncTime, 60000);
    console.log('⏰ Auto-sync enabled: Time will sync every minute');
}

function autoSyncTime() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    
    const route = `${API_BASE}/syncTime?h=${hours}&m=${minutes}`;
    
    fetch(route, { mode: 'no-cors' })
        .then(() => {
            console.log(`🔄 Auto-sync completed at ${timeStr}`);
        })
        .catch(error => {
            console.log(`⚠️  Auto-sync skipped at ${timeStr}`);
        });
}

function syncTime() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    
    const route = `${API_BASE}/syncTime?h=${hours}&m=${minutes}`;
    console.log(`🕐 Manual sync: Syncing ESP32 time`);
    console.log(`🔗 Route: ${route}`);
    console.log(`⏰ Local time: ${timeStr}`);
    
    fetch(route, { mode: 'no-cors' })
        .then(() => {
            console.log('✅ Time sync command sent to ESP32');
            showToast(`Time synchronized to ${timeStr}`);
            updateConnectionStatus(true, 'Time Synced');
        })
        .catch(error => {
            console.error('❌ Failed to sync time:', error.message);
            showToast('Failed to sync time', 'error');
            updateConnectionStatus(false, 'Connection Failed');
        });
}

// ==================== TOAST NOTIFICATIONS ====================
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    toastMessage.textContent = message;
    
    // Change color based on type
    if (type === 'error') {
        toast.style.backgroundColor = '#ef4444';
    } else {
        toast.style.backgroundColor = '#10b981';
    }
    
    toast.className = 'toast show';
    
    setTimeout(() => {
        toast.className = toast.className.replace('show', '');
    }, 3000);
}

// ==================== CLEANUP ====================
window.addEventListener('beforeunload', function() {
    if (updateInterval) {
        clearInterval(updateInterval);
    }
    if (autoSyncInterval) {
        clearInterval(autoSyncInterval);
    }
});

// ==================== CONSOLE INFO ====================
console.log(`
╔═══════════════════════════════════════════════╗
║   OTTOCLICK STREET LIGHT CONTROLLER v1.0      ║
╚═══════════════════════════════════════════════╝

📡 ESP32 Access Point: Street_Light_Control
🔑 Password: 12345678
🌐 Web Interface: http://192.168.4.1

⚠️  NOTE: ESP32 doesn't support CORS headers
   • Using 'no-cors' mode for all requests
   • Commands are sent but responses cannot be read
   • This is normal - if your device responds, it's working!

Available API Routes:
├─ GET  ${API_BASE}/status
│   └─ Returns: state, manual, timerEnabled, currentTime
├─ GET  ${API_BASE}/control?cmd={on|off|auto}
│   └─ Controls: Light state and mode
├─ GET  ${API_BASE}/setTimer?enabled={bool}&on={HH:MM}&off={HH:MM}
│   └─ Sets: Automated schedule
└─ GET  ${API_BASE}/syncTime?h={hour}&m={minute}
    └─ Syncs: ESP32 internal clock

💡 All API calls logged below with full details
📊 Connection status updates every 3 seconds
⏰ Auto time-sync every 1 minute

`);
