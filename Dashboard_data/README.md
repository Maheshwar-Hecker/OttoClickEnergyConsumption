# Energy Analytics Dashboard

## Overview
This comprehensive analytics dashboard provides detailed insights into facility energy consumption, production costs, power quality, and real-time monitoring for each connected facility.

## Structure

### Files
- **dashboard.html** - Main dashboard page with analytics and charts
- **style.css** - Styling matching OttoClick theme (dark purple/blue gradient)
- **script.js** - Chart.js configurations and dynamic data loading

## Features

### 1. Dashboard Header
- Facility name and location (loaded dynamically from JSON)
- Real-time status indicator (Online/Offline)
- Back navigation to Energy Dashboard
- Action buttons: Export Report, Share, Print

### 2. Analytics Cards

#### Energy Sources (Pie Chart)
- Distribution of energy sources: Solar, Grid, Wind, Backup Generator
- Shows percentage contribution of each source
- Color-coded for easy identification

#### Overall Energy Usage (Gauge Chart)
- Displays facility efficiency as a percentage
- Doughnut chart with center text showing efficiency value
- Updates based on facility data

#### Trend Analysis (Line Chart)
- 7-day energy consumption trend
- Shows daily consumption patterns
- Helps identify usage spikes and patterns

#### Average Consumption by Sector (Bar Chart)
- Breakdown by: Lighting, HVAC, Equipment, Others
- Filter buttons: Daily, Weekly, Monthly, Yearly
- Multi-colored bars for easy distinction

#### Power Quality Analysis
- Phase voltage monitoring (Phase R, Y, B)
- Quality metrics: Power Factor, THD, Frequency, Voltage Variation
- Bar chart with detailed metrics display

#### Monthly Consumption (Bar Chart)
- 12-month consumption overview
- Identifies seasonal patterns
- Historical comparison

#### Production Costs (Stacked Bar Chart)
- Cost breakdown: Energy, Maintenance, Other
- Monthly tracking over full year
- Stacked format shows total cost per month

### 3. Real-time Alerts
- Three types: Info, Warning, Success
- Color-coded for priority
- Timestamp for each alert

## URL Parameters

The dashboard accepts a facility ID parameter:
```
dashboard.html?facility=1
```

Where the facility ID corresponds to the facilities in `data/facilitiesData.json`:
- 1: CSJMU
- 2: HBTU
- 3: NRI City
- 4: Koramangala Business Park
- 5: Radisson Blu
- 6: V-Mart
- 7: Zudio
- 8: Hyatt Regency
- 9: Shri Vinayak Ganga Valley
- 10: Royal Developers
- 11: The Bagh Villa

## Navigation Flow

1. **Energy Dashboard** (`energyDashboard.html`)
   - Shows all facility cards
   - Click "View Details" button on any facility
   
2. **Redirects to Dashboard** (`dashboard.html?facility=X`)
   - Loads specific facility data
   - Displays all analytics charts
   - Shows facility-specific information

3. **Return Navigation**
   - Click "Back to Dashboard" button
   - Returns to Energy Dashboard

## Chart Library

Uses **Chart.js v4.4.0** for all visualizations:
- Pie charts (Energy Sources)
- Doughnut charts (Overall Usage Gauge)
- Line charts (Trend Analysis)
- Bar charts (Consumption, Quality, Monthly data)
- Stacked bar charts (Production Costs)

## Responsive Design

- Desktop: 3-column grid layout
- Tablet: 2-column layout
- Mobile: Single column, full-width cards

## Color Scheme

Follows OttoClick theme (from `themes.txt`):
- Primary Background: #020420 (deep navy)
- Card Background: White (#FFFFFF)
- Accent Colors:
  - Purple: #9D8CFF
  - Blue: #4A90E2
  - Teal: #00BFA6
  - Orange: #FFA726

## Future Enhancements

- [ ] Export to PDF functionality
- [ ] Share via email/social media
- [ ] Real-time data updates via WebSocket
- [ ] Custom date range filters
- [ ] Comparison mode (multiple facilities)
- [ ] Download chart images
- [ ] Alerts management system
- [ ] Historical data archive viewer
