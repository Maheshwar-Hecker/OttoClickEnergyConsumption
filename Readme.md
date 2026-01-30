# 🌟 OTTOCLICK Energy Consumption Dashboard

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Status](https://img.shields.io/badge/status-active-success.svg)

**A comprehensive energy monitoring and IoT device control platform**

[Features](#-features) • [Installation](#-installation) • [Usage](#-usage) • [ESP32 Setup](#-esp32-lamppost-controller)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Installation](#-installation)
- [Usage](#-usage)
- [ESP32 LampPost Controller](#-esp32-lamppost-controller)
- [Project Structure](#-project-structure)
- [Contributing](#-contributing)

---

## 🎯 Overview

**OTTOCLICK** is a modern, feature-rich energy management platform that combines real-time energy monitoring with IoT device control. Built with a focus on user experience and sustainability, it provides comprehensive analytics for energy consumption across multiple facilities and enables remote control of ESP32-based street light systems.

---

## ✨ Features

### 📊 Energy Dashboard
- **Real-time Monitoring** - Live energy consumption tracking
- **Multi-facility Support** - Monitor multiple locations simultaneously
- **Advanced Analytics** - Comprehensive charts and data visualization
- **Excel Reporting** - Export detailed reports with 7+ sheets
- **Customizable Views** - Toggle sections via settings modal
- **Power Quality Analysis** - Track voltage, current, and power factor

### 💡 LampPost Controller
- **ESP32 Integration** - Direct WiFi control of street lights
- **Manual Override** - Instant ON/OFF/AUTO control
- **Smart Scheduling** - Set automated on/off timers
- **Auto Time-Sync** - Background synchronization every minute
- **No-CORS Design** - Optimized for ESP32 compatibility
- **Real-time Feedback** - Console logging for debugging

### 🎨 User Interface
- **Modern Design** - Clean, intuitive interface
- **Dark Theme** - Eye-friendly color scheme
- **Responsive Layout** - Works on all devices
- **Smooth Animations** - Professional transitions and effects
- **White Navbar** - Consistent across all pages

---

## 🛠 Tech Stack

| Technology | Purpose |
|-----------|---------|
| **HTML5** | Structure and markup |
| **CSS3** | Styling and animations |
| **JavaScript (ES6+)** | Interactivity and API calls |
| **Chart.js** | Data visualization |
| **SheetJS (XLSX)** | Excel export functionality |
| **Font Awesome** | Icons |
| **Google Fonts (Poppins)** | Typography |

---

## 📥 Installation

### Prerequisites

- **VS Code** - [Download here](https://code.visualstudio.com/)
- **Live Server Extension** - Install from VS Code marketplace
- **Modern Web Browser** - Chrome, Firefox, Edge, or Safari
- **(Optional) ESP32 Device** - For LampPost controller features

### Steps

1️⃣ **Clone the Repository**

```bash
git clone https://github.com/yourusername/OttoClickEnergyConsumption.git
cd OttoClickEnergyConsumption
```

2️⃣ **Open in VS Code**

```bash
code .
```

3️⃣ **Install Live Server**

- Open VS Code Extensions (`Ctrl+Shift+X`)
- Search for **"Live Server"** by Ritwick Dey
- Click **Install**

4️⃣ **Start the Application**

- Right-click on `index.html`
- Select **"Open with Live Server"**
- Your browser will open at `http://127.0.0.1:5500`

---

## 🚀 Usage

### Navigating the Dashboard

1. **Home Page** - Overview and navigation
2. **Energy Dashboard** - Real-time consumption analytics
3. **LampPost Controller** - ESP32 device control interface
4. **Reach Us** - Contact information

### Using the Energy Dashboard

1. Click **"Energy Dashboard"** in the navigation
2. View real-time metrics across all facilities
3. Explore charts: Power Consumption, Cost Analysis, Sector Breakdown
4. Click **"Export Report"** for Excel download
5. Use **"Settings"** to customize visible sections
6. Settings persist via localStorage

### Excel Export Features

The generated report includes:
- 📊 **Facility Overview** - All locations and stats
- 📈 **7-Day Trends** - Historical consumption data
- 🏭 **Sector Breakdown** - Department-wise analysis
- ⚡ **Power Quality** - Voltage, current, power factor
- 📅 **Monthly Data** - Year-to-date consumption
- 💰 **Cost Analysis** - Financial breakdown
- 🚨 **Active Alerts** - Critical notifications

---

## 🔌 ESP32 LampPost Controller

### Hardware Setup

**Required:**
- ESP32 Development Board
- Relay Module (for light control)
- Power Supply
- Street Light or LED Load

### WiFi Connection

1. **Power on your ESP32** device
2. **Connect to WiFi Network:**
   ```
   SSID: Street_Light_Control
   Password: 12345678
   ```

3. **Access Controller:**
   - Open browser
   - Navigate to: **`http://192.168.4.1`**
   - ⚠️ **Important:** Do NOT use Live Server for ESP32 page

### Control Features

#### Manual Override
- **Turn ON** - Instant light activation
- **Turn OFF** - Immediate shutdown  
- **Enable AUTO** - Switch to scheduled mode

#### Smart Scheduling
1. Toggle **"Active Schedule"** switch
2. Set **Start Time** (e.g., 18:00)
3. Set **Stop Time** (e.g., 06:00)
4. Click **"Save Configuration"**
5. Timer activates automatically

#### Time Synchronization
- **Auto-Sync:** Runs every minute in background
- **Manual Sync:** Click "Sync Time" button
- Ensures ESP32 clock matches your device

### Troubleshooting

| Issue | Solution |
|-------|----------|
| **Cannot connect to WiFi** | Check ESP32 is powered on and in AP mode |
| **Page not loading** | Access via `http://192.168.4.1` directly, not Live Server |
| **Commands not working** | Verify WiFi connection, check console logs |
| **CORS errors** | Normal behavior - commands still work with no-cors mode |

---

## 📁 Project Structure

```
OttoClickEnergyConsumption/
│
├── index.html                      # Home page
├── Readme.md                       # This file
│
├── constants/                      # Assets
│   ├── OTTOCLICK-Logo.png
│   └── themes.txt
│
├── Dashboard_data/                 # Analytics Dashboard
│   ├── dashboard.html
│   ├── style.css
│   ├── script.js
│   ├── facilities_stats.json      # Mock data
│   └── chart.js                    # Chart.js library
│
├── EnergyDashboard/               # Main Energy Dashboard
│   ├── energyDashboard.html
│   ├── style.css
│   ├── script.js
│   └── facilities_stats.json
│
└── LampPost/                       # ESP32 Controller
    ├── lampPost.html
    ├── style.css
    ├── script.js
    └── Readme.md                   # ESP32 specific docs
```

---

## 🎨 Features Breakdown

### Navigation System
- ✅ Consistent white navbar across all pages
- ✅ Active state highlighting
- ✅ Smooth scroll effects
- ✅ Logo zoom animation on hover
- ✅ Underline animations on links
- ✅ Mobile-responsive hamburger menu

### Dashboard Capabilities
- ✅ Real-time data visualization
- ✅ 7 different chart types
- ✅ LocalStorage persistence
- ✅ Customizable card visibility
- ✅ Comprehensive Excel export
- ✅ Professional styling

### ESP32 Integration
- ✅ RESTful API communication
- ✅ No-CORS mode for compatibility
- ✅ Background auto-sync
- ✅ Console debugging
- ✅ Toast notifications
- ✅ Connection status indicators

---

## 🌐 API Routes (ESP32)

| Endpoint | Method | Parameters | Description |
|----------|--------|------------|-------------|
| `/status` | GET | - | Get current device status |
| `/control` | GET | `cmd=on\|off\|auto` | Control light state |
| `/setTimer` | GET | `enabled`, `on`, `off` | Configure schedule |
| `/syncTime` | GET | `h`, `m` | Sync device clock |

**Example:**
```
http://192.168.4.1/control?cmd=on
http://192.168.4.1/setTimer?enabled=true&on=18:00&off=06:00
http://192.168.4.1/syncTime?h=14&m=30
```

---

## 🎯 Quick Start Checklist

- [ ] Clone repository
- [ ] Open in VS Code
- [ ] Install Live Server extension
- [ ] Start Live Server on `index.html`
- [ ] Navigate to Energy Dashboard
- [ ] Test Excel export
- [ ] Configure dashboard settings
- [ ] (Optional) Connect ESP32 WiFi
- [ ] (Optional) Test LampPost controls
- [ ] (Optional) Set automation schedule

---

## 💡 Tips & Best Practices

### For Best Experience
1. **Use Chrome/Edge** for best compatibility
2. **Allow pop-ups** for Excel download
3. **Keep console open** when using ESP32 controller
4. **Don't use Live Server** for ESP32 page - access directly via IP
5. **Check WiFi connection** before controlling LampPost

### Development Notes
- Settings saved in browser localStorage
- Excel exports use SheetJS library
- ESP32 uses no-cors mode (normal behavior)
- Auto-sync runs silently every minute
- All API calls logged to console for debugging

---

## 🐛 Known Issues

- ESP32 responses can't be read due to CORS (expected behavior with no-cors mode)
- Status polling shows generic messages (commands still work)
- Live Server may cause CORS issues with ESP32 (use direct IP access)

---

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 👨‍💻 Author

**OTTOCLICK Team**

- Website: [ottoclick.com](#)
- Email: support@ottoclick.com

---

## 🙏 Acknowledgments

- Chart.js for amazing visualizations
- Font Awesome for beautiful icons
- SheetJS for Excel export functionality
- ESP32 community for IoT inspiration

---

<div align="center">

### ⭐ Star this repo if you find it useful!

**Built with ❤️ for sustainable energy management**

</div>