# Testing Guide - Analytics Dashboard

## 🧪 How to Test the Dashboard

### Option 1: Direct URL Access
Open your browser and navigate to:
```
Dashboard_data/dashboard.html?facility=1
```

Replace `facility=1` with any ID from 1-11 to test different facilities.

### Option 2: Via Energy Dashboard (Recommended)
1. Open `EnergyDashboard/energyDashboard.html`
2. Scroll to "Connected Facilities" section
3. Click "View Details" button on any facility card
4. Dashboard should open with facility-specific data

---

## ✅ Test Checklist

### Visual Tests
- [ ] Header gradient displays correctly (blue to purple)
- [ ] OTTOCLICK logo appears in navigation
- [ ] Facility name and location load from JSON
- [ ] Status badge shows "Online" with animated pulse
- [ ] All 7 charts render without errors
- [ ] White cards have subtle shadows
- [ ] Footer matches main site design

### Chart Tests
- [ ] **Energy Sources Pie Chart** - Shows 4 colored segments
- [ ] **Overall Usage Gauge** - Displays efficiency percentage in center
- [ ] **Trend Analysis Line** - Shows 7 days with smooth curve
- [ ] **Consumption Bar Chart** - 4 colored bars (Lighting, HVAC, etc.)
- [ ] **Power Quality Bar Chart** - 3 phase bars with metrics below
- [ ] **Monthly Consumption** - 12 month bars (Jan-Dec)
- [ ] **Production Costs** - Stacked bars with 3 color layers

### Interactive Tests
- [ ] Click filter buttons (Daily/Weekly/Monthly/Yearly) - Chart updates
- [ ] Hover over charts - Tooltips appear
- [ ] Click "Back to Dashboard" - Returns to Energy Dashboard
- [ ] Click "Export Report" - Alert message appears
- [ ] Click "Share" - Alert message appears
- [ ] Click "Print" - Print dialog opens
- [ ] Mobile menu toggle works on small screens

### Navigation Tests
- [ ] Logo links to `../index.html`
- [ ] All navbar links work correctly
- [ ] Back button redirects to `../EnergyDashboard/energyDashboard.html`
- [ ] Footer links are functional

### Data Loading Tests
Test with different facility IDs:
- [ ] `?facility=1` - CSJMU data loads
- [ ] `?facility=2` - HBTU data loads
- [ ] `?facility=5` - Radisson Blu data loads
- [ ] `?facility=11` - The Bagh Villa data loads
- [ ] No facility parameter - Defaults to first facility

### Responsive Tests
- [ ] Desktop (1400px+) - 3 column layout
- [ ] Tablet (968px-1400px) - 2 column layout
- [ ] Mobile (<968px) - Single column layout
- [ ] All charts remain readable at all sizes
- [ ] Text doesn't overflow containers
- [ ] Navigation collapses to hamburger menu

---

## 🐛 Known Behaviors

### Sample Data
- Charts use **sample/demo data** for visualization
- Production implementation should connect to real API
- Monthly costs are randomized for demonstration

### Placeholder Functions
- Export Report - Shows alert (not implemented)
- Share - Shows alert (not implemented)
- Print - Opens browser print dialog (functional)

### Default Behavior
- If no `?facility=X` parameter, loads facility ID 1 (CSJMU)
- If invalid facility ID, defaults to first facility

---

## 🔍 What to Look For

### Header Section
```
✓ Facility name appears in large bold text
✓ Location shows with map marker icon
✓ "Online" badge with green pulsing dot
✓ Three action buttons aligned right
✓ Gradient background visible
```

### Charts Section
```
✓ All 7 charts visible and loaded
✓ No console errors
✓ Smooth animations on page load
✓ Charts fit within card boundaries
✓ Colors match OttoClick theme
```

### Responsive Behavior
```
✓ Cards stack vertically on mobile
✓ Charts scale proportionally
✓ Navigation becomes hamburger menu
✓ Text remains readable
✓ No horizontal scroll
```

---

## 📊 Chart Data Validation

### Energy Sources
- Should show: Solar, Grid, Wind, Backup Generator
- Total should equal 100%
- Colors: Orange, Blue, Teal, Purple

### Overall Usage
- Percentage should match facility efficiency from JSON
- Default: 85% for CSJMU
- Center text should be large and blue

### Trend Analysis
- Shows last 7 days
- Line should be smooth (curved)
- Area fill under line
- Points visible on hover

### Consumption by Sector
- 4 sectors: Lighting, HVAC, Equipment, Others
- Different colors for each bar
- Filters change data when clicked

### Power Quality
- 3 bars for 3 phases (R, Y, B)
- Metrics below: Power Factor, THD, Frequency, Voltage
- Values should be realistic (230V range)

### Monthly Consumption
- 12 bars (Jan-Dec)
- Range: 15,000 - 20,000 kWh
- Blue color (#4A90E2)

### Production Costs
- 3 stacked layers per month
- Legend shows: Energy, Maintenance, Other
- Currency symbol: ₹ (Indian Rupee)

---

## 🚨 Troubleshooting

### Charts Not Displaying
**Issue:** Blank white space where charts should be
**Solution:** 
- Check console for Chart.js errors
- Verify Chart.js CDN is loading
- Ensure canvas elements have proper IDs

### Facility Data Not Loading
**Issue:** "undefined" appears in header
**Solution:**
- Check facilitiesData.json path is correct
- Verify JSON is valid (no syntax errors)
- Check browser console for fetch errors

### Navigation Not Working
**Issue:** Clicking "View Details" does nothing
**Solution:**
- Check energyDashboard.html script.js updated
- Verify facility cards have `data-facility-id` attribute
- Check browser console for JavaScript errors

### Styling Issues
**Issue:** Colors/layout don't match design
**Solution:**
- Clear browser cache
- Verify style.css is linked correctly
- Check for CSS conflicts

### Mobile Menu Not Opening
**Issue:** Hamburger icon doesn't toggle menu
**Solution:**
- Check JavaScript console for errors
- Verify hamburger click handler is attached
- Test on actual mobile device, not just resized browser

---

## 🎯 Success Criteria

Your dashboard is working correctly if:

1. ✅ All 7 charts render on page load
2. ✅ Facility name/location appear in header
3. ✅ Navigation links work both ways (to/from Energy Dashboard)
4. ✅ Responsive layout works on mobile/tablet/desktop
5. ✅ No console errors appear
6. ✅ Animations are smooth
7. ✅ OttoClick theme colors are consistent
8. ✅ All interactive elements respond to clicks
9. ✅ Tooltips show on chart hover
10. ✅ Print function opens print dialog

---

## 📸 Visual Checkpoints

### Desktop View (1920x1080)
```
┌──────────────────────────────────────────┐
│  [Logo]  Nav Links...    [ESTIMATE]      │ ← White navbar
├──────────────────────────────────────────┤
│  ← Back to Dashboard                     │
│  FACILITY NAME           [Online]        │ ← Purple gradient
│  📍 Location            [Buttons]        │
├──────────────────────────────────────────┤
│  ┌─────┐  ┌─────┐  ┌─────┐              │
│  │Chart│  │Chart│  │Chart│              │ ← Row 1 (3 cols)
│  └─────┘  └─────┘  └─────┘              │
│  ┌──────────┐  ┌──────────┐             │
│  │ Chart    │  │  Chart   │             │ ← Row 2 (2 cols)
│  └──────────┘  └──────────┘             │
│  ┌──────────┐  ┌──────────┐             │
│  │ Chart    │  │  Chart   │             │ ← Row 3 (2 cols)
│  └──────────┘  └──────────┘             │
│  ┌───────────────────────────┐          │
│  │   Real-time Alerts        │          │ ← Full width
│  └───────────────────────────┘          │
└──────────────────────────────────────────┘
```

### Mobile View (375x667)
```
┌───────────────┐
│ [Logo] [≡]    │ ← Navbar with hamburger
├───────────────┤
│ ← Back        │
│ FACILITY NAME │ ← Header
│ [Online]      │
├───────────────┤
│ ┌───────────┐ │
│ │  Chart 1  │ │ ← Stacked single column
│ └───────────┘ │
│ ┌───────────┐ │
│ │  Chart 2  │ │
│ └───────────┘ │
│ ┌───────────┐ │
│ │  Chart 3  │ │
│ └───────────┘ │
│      ...      │
└───────────────┘
```

---

## 🎨 Color Verification

Check these colors appear correctly:

| Element | Expected Color | Hex Code |
|---------|---------------|----------|
| Header Gradient | Blue → Purple | #4A90E2 → #9D8CFF |
| Cards | White | #FFFFFF |
| Primary Text | Dark Gray | #333333 |
| Chart Bars | Blue | #4A90E2 |
| Success Badge | Green | #4CAF50 |
| Warning Alert | Orange | #FFA726 |
| Info Alert | Blue | #2196F3 |

---

## 📱 Device Testing

Test on these devices/sizes:

- [ ] Desktop: 1920x1080 (Full HD)
- [ ] Desktop: 1366x768 (Laptop)
- [ ] Tablet: 768x1024 (iPad)
- [ ] Mobile: 375x667 (iPhone SE)
- [ ] Mobile: 414x896 (iPhone 11 Pro Max)
- [ ] Mobile: 360x740 (Samsung Galaxy)

---

## ⚡ Performance Checks

- [ ] Page loads in < 2 seconds
- [ ] Charts animate smoothly (60fps)
- [ ] No layout shifts during load
- [ ] Images load progressively
- [ ] No memory leaks (check DevTools)

---

## 🎓 Testing Tips

1. **Open Browser Console** - Watch for errors
2. **Use Network Tab** - Verify all resources load
3. **Test Different Facilities** - Try all 11 facility IDs
4. **Resize Browser** - Test responsive breakpoints
5. **Clear Cache** - If styles don't update
6. **Use Private Window** - For fresh testing

---

## ✨ Expected Results

When everything works:
- Smooth page load with fade-in animations
- All charts populate with data
- Interactive elements respond immediately
- No console errors or warnings
- Professional, polished appearance
- Matches OttoClick branding

---

**Happy Testing! 🚀**
