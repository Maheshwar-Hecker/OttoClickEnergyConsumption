# Facilities Data Structure

This folder contains the JSON data for all connected facilities displayed on the Energy Dashboard.

## File: facilitiesData.json

### Structure:
```json
{
  "facilities": [
    {
      "id": number,
      "name": "string",
      "fullName": "string",
      "location": "string",
      "status": "online" | "offline",
      "icon": "fa-icon-name",
      "currentLoad": number (in kW),
      "todayUsage": number (in kWh),
      "efficiency": number (percentage),
      "description": "string"
    }
  ]
}
```

### Current Facilities (11 total):
1. CSJMU - Chhatrapati Shahu Ji Maharaj University
2. HBTU - Harcourt Butler Technical University
3. NRI City - NRI City Township
4. Koramangala Business Park
5. Radisson Blu Hotel
6. V-Mart Retail Store
7. Zudio Fashion Store
8. Hyatt Regency Hotel
9. Shri Vinayak Ganga Valley
10. Royal Developers Complex
11. The Bagh Villa Resort

### Display Logic:
- Initial display: 6 facilities
- "View More" loads: 3 additional facilities per click
- When all facilities are shown, the "View More" button is hidden

### Adding New Facilities:
1. Add a new object to the `facilities` array in `facilitiesData.json`
2. Ensure the `id` is unique and sequential
3. Use Font Awesome icon names for the `icon` field (without the "fas" prefix)
4. The dashboard will automatically update to display the new facility
