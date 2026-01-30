// ========================================
// OTTOCLICK ANALYTICS DASHBOARD SCRIPTS
// Dynamic Data Loading from facilities_stats.json
// ========================================

// ==================== GLOBAL VARIABLES ====================
let currentFacility = null;
let charts = {};
let realtimeInterval = null;

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    // Get facility ID from URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const facilityId = urlParams.get('facility');
    
    // Load facility data
    loadFacilityData(facilityId);
    
    // Load saved settings
    loadSettings();
    
    // Initialize mobile menu
    initMobileMenu();
    
    // Initialize charts after facility data loads
    setTimeout(() => {
        initializeCharts();
        startRealtimeMonitoring();
    }, 500);
});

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

// ==================== LOAD FACILITY DATA ====================
async function loadFacilityData(facilityId) {
    try {
        const response = await fetch('../data/facilities_stats.json');
        const data = await response.json();
        
        // Find facility by ID
        currentFacility = data.facilities.find(f => f.id === parseInt(facilityId));
        
        if (currentFacility) {
            updateFacilityInfo(currentFacility);
            updateAlertsSection(currentFacility.alerts);
        } else {
            console.error('Facility not found');
            // Default to first facility
            currentFacility = data.facilities[0];
            updateFacilityInfo(currentFacility);
            updateAlertsSection(currentFacility.alerts);
        }
    } catch (error) {
        console.error('Error loading facility data:', error);
    }
}

// ==================== UPDATE FACILITY INFO ====================
function updateFacilityInfo(facility) {
    // Update header
    document.getElementById('facilityName').textContent = facility.fullName || facility.name;
    document.getElementById('facilityLocation').textContent = facility.location;
    
    // Update status badge
    const statusBadge = document.querySelector('.status-badge');
    const statusText = statusBadge.querySelector('span');
    statusText.textContent = facility.status || 'Online';
    
    if (facility.status && facility.status.toLowerCase() === 'offline') {
        statusBadge.classList.remove('online');
        statusBadge.classList.add('offline');
    }
    
    // Update usage stats (Today's Peak and Average Load)
    if (facility.trendData && facility.trendData.last7Days) {
        const todayData = facility.trendData.last7Days;
        const peak = Math.max(...todayData);
        const average = Math.round(todayData.reduce((a, b) => a + b, 0) / todayData.length);
        
        document.getElementById('peakUsage').textContent = peak + ' kW';
        document.getElementById('avgLoad').textContent = average + ' kW';
    }
    
    // Update consumption stats with rupee symbol
    if (facility.consumptionBySector) {
        const costPerKwh = 8; // ₹8 per kWh
        document.getElementById('lightingCost').textContent = '₹' + Math.round(facility.consumptionBySector.lighting * costPerKwh);
        document.getElementById('hvacCost').textContent = '₹' + Math.round(facility.consumptionBySector.hvac * costPerKwh);
        document.getElementById('equipmentCost').textContent = '₹' + Math.round(facility.consumptionBySector.equipment * costPerKwh);
    }
}

// ==================== UPDATE ALERTS SECTION ====================
function updateAlertsSection(alerts) {
    const alertsContainer = document.querySelector('.alerts-container');
    if (!alertsContainer || !alerts) return;
    
    alertsContainer.innerHTML = alerts.map(alert => `
        <div class="alert-item ${alert.type}">
            <div class="alert-icon">
                <i class="fas ${getAlertIcon(alert.type)}"></i>
            </div>
            <div class="alert-content">
                <h4>${alert.title}</h4>
                <p>${alert.message}</p>
                <span class="alert-time">${alert.time}</span>
            </div>
        </div>
    `).join('');
}

function getAlertIcon(type) {
    switch(type) {
        case 'warning': return 'fa-exclamation-triangle';
        case 'success': return 'fa-check-circle';
        case 'info': return 'fa-info-circle';
        default: return 'fa-bell';
    }
}

// ==================== INITIALIZE ALL CHARTS ====================
function initializeCharts() {
    initEnergySourcesChart();
    initOverallUsageChart();
    initTrendAnalysisChart();
    initAverageConsumptionChart();
    initPowerQualityChart();
    initMonthlyConsumptionChart();
    initProductionCostsChart();
}

// ==================== ENERGY SOURCES PIE CHART ====================
function initEnergySourcesChart() {
    const ctx = document.getElementById('energySourcesChart').getContext('2d');
    
    const energySources = currentFacility?.energySources || {solar: 45, grid: 35, wind: 15, generator: 5};
    
    charts.energySources = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Solar', 'Grid', 'Wind', 'Backup Generator'],
            datasets: [{
                data: [energySources.solar, energySources.grid, energySources.wind, energySources.generator],
                backgroundColor: [
                    '#FFA726',
                    '#4A90E2',
                    '#00BFA6',
                    '#9D8CFF'
                ],
                borderWidth: 0,
                hoverOffset: 15
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 13
                    },
                    callbacks: {
                        label: function(context) {
                            return context.label + ': ' + context.parsed + '%';
                        }
                    }
                }
            }
        }
    });
}

// ==================== OVERALL USAGE GAUGE CHART ====================
function initOverallUsageChart() {
    const ctx = document.getElementById('overallUsageChart').getContext('2d');
    
    const efficiency = currentFacility ? currentFacility.efficiency : 85;
    
    charts.overallUsage = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Used', 'Available'],
            datasets: [{
                data: [efficiency, 100 - efficiency],
                backgroundColor: [
                    '#9D8CFF',
                    'rgba(157, 140, 255, 0.1)'
                ],
                borderWidth: 0,
                cutout: '75%'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    enabled: false
                }
            }
        },
        plugins: [{
            id: 'gaugeText',
            afterDraw: function(chart) {
                const ctx = chart.ctx;
                const width = chart.width;
                const height = chart.height;
                
                ctx.restore();
                ctx.font = 'bold 32px Poppins';
                ctx.fillStyle = '#9D8CFF';
                ctx.textBaseline = 'middle';
                
                const text = efficiency + '%';
                const textX = Math.round((width - ctx.measureText(text).width) / 2);
                const textY = height / 2;
                
                ctx.fillText(text, textX, textY);
                ctx.save();
            }
        }]
    });
}

// ==================== TREND ANALYSIS LINE CHART ====================
function initTrendAnalysisChart() {
    const ctx = document.getElementById('trendAnalysisChart').getContext('2d');
    
    // Get last 7 days data from facility or generate
    const trendData = currentFacility?.trendData?.last7Days || [];
    const labels = [];
    const data = trendData.length > 0 ? trendData : [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        
        // If no data from JSON, generate random
        if (trendData.length === 0) {
            data.push(Math.floor(Math.random() * 200) + 800);
        }
    }
    
    charts.trendAnalysis = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Energy Consumption (kWh)',
                data: data,
                borderColor: '#9D8CFF',
                backgroundColor: 'rgba(157, 140, 255, 0.2)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointHoverRadius: 8,
                pointBackgroundColor: '#9D8CFF',
                pointBorderColor: '#020420',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 13
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false,
                        color: 'rgba(157, 140, 255, 0.1)'
                    },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.7)'
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.7)',
                        callback: function(value) {
                            return value + ' kWh';
                        }
                    },
                    grid: {
                        color: 'rgba(157, 140, 255, 0.1)'
                    }
                }
            }
        }
    });
}

// ==================== AVERAGE CONSUMPTION BY SECTOR ====================
function initAverageConsumptionChart() {
    const ctx = document.getElementById('avgConsumptionChart').getContext('2d');
    
    const consumption = currentFacility?.consumptionBySector || {lighting: 320, hvac: 560, equipment: 380, others: 180};
    
    charts.avgConsumption = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Lighting', 'HVAC', 'Equipment', 'Others'],
            datasets: [{
                label: 'Consumption (kWh)',
                data: [consumption.lighting, consumption.hvac, consumption.equipment, consumption.others],
                backgroundColor: [
                    '#FFA726',
                    '#4A90E2',
                    '#00BFA6',
                    '#9D8CFF'
                ],
                borderRadius: 8,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 13
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.7)'
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.7)',
                        callback: function(value) {
                            return value + ' kWh';
                        }
                    },
                    grid: {
                        color: 'rgba(157, 140, 255, 0.1)'
                    }
                }
            }
        }
    });
}

// ==================== POWER QUALITY ANALYSIS ====================
function initPowerQualityChart() {
    const ctx = document.getElementById('powerQualityChart').getContext('2d');
    
    const quality = currentFacility?.powerQuality || {phaseR: 230, phaseY: 228, phaseB: 232};
    
    // Update quality metrics in DOM
    if (currentFacility?.powerQuality) {
        const metrics = currentFacility.powerQuality;
        document.getElementById('powerFactorValue').textContent = metrics.powerFactor;
        document.getElementById('thdValue').textContent = metrics.thd + '%';
        document.getElementById('frequencyValue').textContent = metrics.frequency + ' Hz';
        document.getElementById('voltageVariationValue').textContent = '±' + metrics.voltageVariation + '%';
    }
    
    charts.powerQuality = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Phase R', 'Phase Y', 'Phase B'],
            datasets: [{
                label: 'Voltage (V)',
                data: [quality.phaseR, quality.phaseY, quality.phaseB],
                backgroundColor: ['#9D8CFF', '#4A90E2', '#00BFA6'],
                borderRadius: 8,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 13
                    },
                    callbacks: {
                        label: function(context) {
                            return 'Voltage: ' + context.parsed.y + ' V';
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.7)'
                    }
                },
                y: {
                    beginAtZero: false,
                    min: 200,
                    max: 250,
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.7)',
                        callback: function(value) {
                            return value + ' V';
                        }
                    },
                    grid: {
                        color: 'rgba(157, 140, 255, 0.1)'
                    }
                }
            }
        }
    });
}

// ==================== MONTHLY CONSUMPTION ====================
function initMonthlyConsumptionChart() {
    const ctx = document.getElementById('monthlyConsumptionChart').getContext('2d');
    
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const data = currentFacility?.monthlyConsumption || months.map(() => Math.floor(Math.random() * 5000) + 15000);
    
    charts.monthlyConsumption = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: months,
            datasets: [{
                label: 'Consumption (kWh)',
                data: data,
                backgroundColor: '#9D8CFF',
                borderRadius: 8,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 13
                    },
                    callbacks: {
                        label: function(context) {
                            return 'Consumption: ' + context.parsed.y.toLocaleString() + ' kWh';
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.7)'
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.7)',
                        callback: function(value) {
                            return (value / 1000) + 'k kWh';
                        }
                    },
                    grid: {
                        color: 'rgba(157, 140, 255, 0.1)'
                    }
                }
            }
        }
    });
}

// ==================== PRODUCTION COSTS ====================
function initProductionCostsChart() {
    const ctx = document.getElementById('productionCostsChart').getContext('2d');
    
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const costs = currentFacility?.productionCosts;
    
    const energyData = costs?.energyCost || months.map(() => Math.floor(Math.random() * 30000) + 50000);
    const maintenanceData = costs?.maintenanceCost || months.map(() => Math.floor(Math.random() * 15000) + 10000);
    const otherData = costs?.otherCosts || months.map(() => Math.floor(Math.random() * 10000) + 5000);
    
    charts.productionCosts = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: months,
            datasets: [
                {
                    label: 'Energy Cost',
                    data: energyData,
                    backgroundColor: '#9D8CFF',
                    borderRadius: 8,
                    borderSkipped: false
                },
                {
                    label: 'Maintenance Cost',
                    data: maintenanceData,
                    backgroundColor: '#00BFA6',
                    borderRadius: 8,
                    borderSkipped: false
                },
                {
                    label: 'Other Costs',
                    data: otherData,
                    backgroundColor: '#FFA726',
                    borderRadius: 8,
                    borderSkipped: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        boxWidth: 15,
                        padding: 15,
                        color: 'rgba(255, 255, 255, 0.8)',
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 13
                    },
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ₹' + context.parsed.y.toLocaleString();
                        }
                    }
                }
            },
            scales: {
                x: {
                    stacked: true,
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.7)'
                    }
                },
                y: {
                    stacked: true,
                    beginAtZero: true,
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.7)',
                        callback: function(value) {
                            return '₹' + (value / 1000) + 'k';
                        }
                    },
                    grid: {
                        color: 'rgba(157, 140, 255, 0.1)'
                    }
                }
            }
        }
    });
}

// ==================== FILTER FUNCTIONS ====================
function filterConsumption(period) {
    // Remove active class from all buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Add active class to clicked button
    event.target.classList.add('active');
    
    // Update chart data based on consumption data from current facility
    if (charts.avgConsumption && currentFacility?.consumptionBySector) {
        const consumption = currentFacility.consumptionBySector;
        charts.avgConsumption.data.datasets[0].data = [
            consumption.lighting,
            consumption.hvac,
            consumption.equipment,
            consumption.other
        ];
        charts.avgConsumption.update();
    }
}

// ==================== SETTINGS MODAL ====================
const settingsModal = document.getElementById('settingsModal');
const settingsBtn = document.getElementById('settingsBtn');
const settingsBackdrop = document.querySelector('.settings-backdrop');
const settingsClose = document.querySelector('.settings-close');
const settingsApply = document.querySelector('.settings-btn.apply');
const settingsReset = document.querySelector('.settings-btn.reset');

// Load saved settings from localStorage
function loadSettings() {
    const savedSettings = localStorage.getItem('dashboardSettings');
    if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        Object.keys(settings).forEach(section => {
            const checkbox = document.querySelector(`input[data-target="${section}"]`);
            const element = document.querySelector(`[data-section="${section}"]`);
            
            if (checkbox && element) {
                checkbox.checked = settings[section];
                if (!settings[section]) {
                    element.classList.add('hidden');
                }
            }
        });
    }
}

// Save settings to localStorage
function saveSettings() {
    const settings = {};
    document.querySelectorAll('.setting-checkbox').forEach(checkbox => {
        const target = checkbox.getAttribute('data-target');
        settings[target] = checkbox.checked;
    });
    localStorage.setItem('dashboardSettings', JSON.stringify(settings));
}

// Open settings modal
function openSettings() {
    settingsModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close settings modal
function closeSettings() {
    settingsModal.classList.remove('active');
    document.body.style.overflow = '';
}

// Toggle dashboard section visibility
function toggleSection(target, show) {
    const element = document.querySelector(`[data-section="${target}"]`);
    if (element) {
        if (show) {
            element.classList.remove('hidden');
        } else {
            element.classList.add('hidden');
        }
    }
}

// Reset all settings to show all sections
function resetSettings() {
    document.querySelectorAll('.setting-checkbox').forEach(checkbox => {
        checkbox.checked = true;
        toggleSection(checkbox.getAttribute('data-target'), true);
    });
}

// Apply settings
function applySettings() {
    document.querySelectorAll('.setting-checkbox').forEach(checkbox => {
        const target = checkbox.getAttribute('data-target');
        toggleSection(target, checkbox.checked);
    });
    saveSettings();
    closeSettings();
}

// Event listeners for settings
if (settingsBtn) {
    settingsBtn.addEventListener('click', openSettings);
}

if (settingsBackdrop) {
    settingsBackdrop.addEventListener('click', closeSettings);
}

if (settingsClose) {
    settingsClose.addEventListener('click', closeSettings);
}

if (settingsApply) {
    settingsApply.addEventListener('click', applySettings);
}

if (settingsReset) {
    settingsReset.addEventListener('click', resetSettings);
}

// ESC key to close modal
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && settingsModal.classList.contains('active')) {
        closeSettings();
    }
});

// Real-time checkbox toggle
document.querySelectorAll('.setting-checkbox').forEach(checkbox => {
    checkbox.addEventListener('change', (e) => {
        const target = e.target.getAttribute('data-target');
        toggleSection(target, e.target.checked);
    });
});

// ==================== EXCEL EXPORT ====================
function exportReport() {
    if (!currentFacility) {
        alert('No facility data available to export!');
        return;
    }

    // Create workbook
    const wb = XLSX.utils.book_new();
    
    // ===== SHEET 1: FACILITY OVERVIEW =====
    const summaryData = [
        ['OTTOCLICK ENERGY DASHBOARD - FACILITY REPORT'],
        [''],
        ['Facility Information'],
        ['Full Name:', currentFacility.fullName || currentFacility.name],
        ['Short Name:', currentFacility.name],
        ['Location:', currentFacility.location],
        ['Status:', currentFacility.status.toUpperCase()],
        ['Report Generated:', new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })],
        [''],
        ['Key Performance Indicators'],
        ['Metric', 'Value', 'Unit'],
        ['Energy Efficiency', currentFacility.efficiency, '%'],
        ['Current Load', currentFacility.currentLoad, 'kW'],
        ['Today\'s Total Usage', currentFacility.todayUsage, 'kWh'],
        [''],
        ['Energy Source Distribution'],
        ['Source', 'Percentage'],
        ['Solar Energy', currentFacility.energySources.solar + '%'],
        ['Grid Power', currentFacility.energySources.grid + '%'],
        ['Wind Energy', currentFacility.energySources.wind + '%'],
        ['Backup Generator', currentFacility.energySources.generator + '%']
    ];
    const ws1 = XLSX.utils.aoa_to_sheet(summaryData);
    
    // Set column widths for Summary
    ws1['!cols'] = [
        { wch: 35 },
        { wch: 25 },
        { wch: 15 }
    ];
    
    XLSX.utils.book_append_sheet(wb, ws1, 'Facility Overview');
    
    // ===== SHEET 2: 7-DAY CONSUMPTION TREND =====
    const trendData = [
        ['7-DAY ENERGY CONSUMPTION TREND'],
        ['Facility: ' + currentFacility.fullName],
        [''],
        ['Day', 'Date', 'Consumption (kWh)', 'Average'],
    ];
    
    const today = new Date();
    const avgConsumption = currentFacility.trendData.last7Days.reduce((a, b) => a + b, 0) / 7;
    
    currentFacility.trendData.last7Days.forEach((value, index) => {
        const date = new Date(today);
        date.setDate(date.getDate() - (6 - index));
        trendData.push([
            'Day ' + (index + 1),
            date.toLocaleDateString('en-IN'),
            value,
            Math.round(avgConsumption)
        ]);
    });
    
    trendData.push(['']);
    trendData.push(['Total 7-Day Consumption:', currentFacility.trendData.last7Days.reduce((a, b) => a + b, 0) + ' kWh']);
    trendData.push(['Daily Average:', Math.round(avgConsumption) + ' kWh']);
    
    const ws2 = XLSX.utils.aoa_to_sheet(trendData);
    ws2['!cols'] = [{ wch: 12 }, { wch: 15 }, { wch: 20 }, { wch: 15 }];
    XLSX.utils.book_append_sheet(wb, ws2, '7-Day Trend');
    
    // ===== SHEET 3: SECTOR-WISE CONSUMPTION =====
    const sectorData = [
        ['CONSUMPTION BY SECTOR'],
        ['Facility: ' + currentFacility.fullName],
        [''],
        ['Sector', 'Consumption (kWh)', 'Percentage', 'Cost (₹8/kWh)'],
    ];
    
    const totalSector = currentFacility.consumptionBySector.lighting + 
                        currentFacility.consumptionBySector.hvac + 
                        currentFacility.consumptionBySector.equipment + 
                        currentFacility.consumptionBySector.others;
    
    const sectors = [
        ['Lighting Systems', currentFacility.consumptionBySector.lighting],
        ['HVAC (Heating/Cooling)', currentFacility.consumptionBySector.hvac],
        ['Equipment & Machinery', currentFacility.consumptionBySector.equipment],
        ['Others', currentFacility.consumptionBySector.others]
    ];
    
    sectors.forEach(([name, value]) => {
        sectorData.push([
            name,
            value,
            ((value / totalSector) * 100).toFixed(1) + '%',
            '₹' + (value * 8).toLocaleString('en-IN')
        ]);
    });
    
    sectorData.push(['']);
    sectorData.push(['TOTAL', totalSector, '100%', '₹' + (totalSector * 8).toLocaleString('en-IN')]);
    
    const ws3 = XLSX.utils.aoa_to_sheet(sectorData);
    ws3['!cols'] = [{ wch: 25 }, { wch: 20 }, { wch: 15 }, { wch: 20 }];
    XLSX.utils.book_append_sheet(wb, ws3, 'Sector Consumption');
    
    // ===== SHEET 4: POWER QUALITY ANALYSIS =====
    const powerData = [
        ['POWER QUALITY ANALYSIS'],
        ['Facility: ' + currentFacility.fullName],
        [''],
        ['THREE-PHASE VOLTAGE READINGS'],
        ['Phase', 'Voltage (V)', 'Status'],
        ['Phase R (Red)', currentFacility.powerQuality.phaseR, currentFacility.powerQuality.phaseR >= 220 && currentFacility.powerQuality.phaseR <= 240 ? 'Normal' : 'Alert'],
        ['Phase Y (Yellow)', currentFacility.powerQuality.phaseY, currentFacility.powerQuality.phaseY >= 220 && currentFacility.powerQuality.phaseY <= 240 ? 'Normal' : 'Alert'],
        ['Phase B (Blue)', currentFacility.powerQuality.phaseB, currentFacility.powerQuality.phaseB >= 220 && currentFacility.powerQuality.phaseB <= 240 ? 'Normal' : 'Alert'],
        [''],
        ['POWER QUALITY METRICS'],
        ['Parameter', 'Value', 'Standard Range', 'Status'],
        ['Power Factor', currentFacility.powerQuality.powerFactor, '0.90 - 1.00', currentFacility.powerQuality.powerFactor >= 0.90 ? 'Good' : 'Needs Improvement'],
        ['Total Harmonic Distortion', currentFacility.powerQuality.thd + '%', '< 5%', currentFacility.powerQuality.thd < 5 ? 'Excellent' : 'Monitor'],
        ['Frequency', currentFacility.powerQuality.frequency + ' Hz', '49.5 - 50.5 Hz', 'Normal'],
        ['Voltage Variation', '±' + currentFacility.powerQuality.voltageVariation + '%', '< 2%', currentFacility.powerQuality.voltageVariation < 2 ? 'Stable' : 'Monitor']
    ];
    
    const ws4 = XLSX.utils.aoa_to_sheet(powerData);
    ws4['!cols'] = [{ wch: 30 }, { wch: 15 }, { wch: 20 }, { wch: 20 }];
    XLSX.utils.book_append_sheet(wb, ws4, 'Power Quality');
    
    // ===== SHEET 5: MONTHLY CONSUMPTION =====
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    const monthlyData = [
        ['MONTHLY ENERGY CONSUMPTION'],
        ['Facility: ' + currentFacility.fullName],
        ['Year: 2026'],
        [''],
        ['Month', 'Consumption (kWh)', 'Cost (₹8/kWh)', 'vs Previous Month']
    ];
    
    currentFacility.monthlyConsumption.forEach((value, index) => {
        const prevValue = index > 0 ? currentFacility.monthlyConsumption[index - 1] : value;
        const change = index > 0 ? (((value - prevValue) / prevValue) * 100).toFixed(1) + '%' : '-';
        monthlyData.push([
            months[index],
            value,
            '₹' + (value * 8).toLocaleString('en-IN'),
            change
        ]);
    });
    
    const totalYearly = currentFacility.monthlyConsumption.reduce((a, b) => a + b, 0);
    monthlyData.push(['']);
    monthlyData.push(['ANNUAL TOTAL', totalYearly, '₹' + (totalYearly * 8).toLocaleString('en-IN'), '']);
    monthlyData.push(['MONTHLY AVERAGE', Math.round(totalYearly / 12), '₹' + Math.round((totalYearly / 12) * 8).toLocaleString('en-IN'), '']);
    
    const ws5 = XLSX.utils.aoa_to_sheet(monthlyData);
    ws5['!cols'] = [{ wch: 15 }, { wch: 20 }, { wch: 20 }, { wch: 20 }];
    XLSX.utils.book_append_sheet(wb, ws5, 'Monthly Consumption');
    
    // ===== SHEET 6: COST ANALYSIS =====
    const costData = [
        ['PRODUCTION COST ANALYSIS'],
        ['Facility: ' + currentFacility.fullName],
        ['All costs in Indian Rupees (₹)'],
        [''],
        ['Month', 'Energy Cost', 'Maintenance', 'Other Costs', 'Total Cost']
    ];
    
    let totalEnergy = 0, totalMaint = 0, totalOther = 0;
    
    months.forEach((month, index) => {
        const energy = currentFacility.productionCosts.energyCost[index];
        const maint = currentFacility.productionCosts.maintenanceCost[index];
        const other = currentFacility.productionCosts.otherCosts[index];
        const total = energy + maint + other;
        
        totalEnergy += energy;
        totalMaint += maint;
        totalOther += other;
        
        costData.push([
            month,
            '₹' + energy.toLocaleString('en-IN'),
            '₹' + maint.toLocaleString('en-IN'),
            '₹' + other.toLocaleString('en-IN'),
            '₹' + total.toLocaleString('en-IN')
        ]);
    });
    
    const grandTotal = totalEnergy + totalMaint + totalOther;
    costData.push(['']);
    costData.push(['ANNUAL TOTAL', 
                   '₹' + totalEnergy.toLocaleString('en-IN'),
                   '₹' + totalMaint.toLocaleString('en-IN'),
                   '₹' + totalOther.toLocaleString('en-IN'),
                   '₹' + grandTotal.toLocaleString('en-IN')]);
    costData.push(['']);
    costData.push(['Cost Distribution']);
    costData.push(['Energy Costs', ((totalEnergy / grandTotal) * 100).toFixed(1) + '%']);
    costData.push(['Maintenance Costs', ((totalMaint / grandTotal) * 100).toFixed(1) + '%']);
    costData.push(['Other Costs', ((totalOther / grandTotal) * 100).toFixed(1) + '%']);
    
    const ws6 = XLSX.utils.aoa_to_sheet(costData);
    ws6['!cols'] = [{ wch: 15 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 20 }];
    XLSX.utils.book_append_sheet(wb, ws6, 'Cost Analysis');
    
    // ===== SHEET 7: ALERTS & NOTIFICATIONS =====
    const alertData = [
        ['ALERTS & NOTIFICATIONS'],
        ['Facility: ' + currentFacility.fullName],
        ['Report Date: ' + new Date().toLocaleString('en-IN')],
        [''],
        ['Priority', 'Alert Type', 'Title', 'Message', 'Time']
    ];
    
    currentFacility.alerts.forEach((alert, index) => {
        const priority = alert.type === 'warning' ? 'HIGH' : 
                        alert.type === 'info' ? 'LOW' : 'MEDIUM';
        alertData.push([
            priority,
            alert.type.toUpperCase(),
            alert.title,
            alert.message,
            alert.time
        ]);
    });
    
    alertData.push(['']);
    alertData.push(['Alert Summary']);
    alertData.push(['Total Alerts:', currentFacility.alerts.length]);
    alertData.push(['Warnings:', currentFacility.alerts.filter(a => a.type === 'warning').length]);
    alertData.push(['Info:', currentFacility.alerts.filter(a => a.type === 'info').length]);
    alertData.push(['Success:', currentFacility.alerts.filter(a => a.type === 'success').length]);
    
    const ws7 = XLSX.utils.aoa_to_sheet(alertData);
    ws7['!cols'] = [{ wch: 12 }, { wch: 15 }, { wch: 30 }, { wch: 50 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, ws7, 'Alerts');
    
    // Generate filename
    const facilityName = currentFacility.name.replace(/[^a-z0-9]/gi, '_');
    const date = new Date().toISOString().split('T')[0];
    const filename = `${facilityName}_Energy_Report_${date}.xlsx`;
    
    // Download file
    XLSX.writeFile(wb, filename);
}

// ==================== REAL-TIME MONITORING ====================
function startRealtimeMonitoring() {
    // Initial update
    updateRealtimeData();
    
    // Update every 3 seconds
    realtimeInterval = setInterval(updateRealtimeData, 3000);
}

function updateRealtimeData() {
    if (!currentFacility) return;
    
    // Simulate real-time consumption (vary by ±5%)
    const baseLoad = currentFacility.currentLoad || 245;
    const variation = (Math.random() - 0.5) * 0.1; // ±5%
    const currentConsumption = Math.round(baseLoad * (1 + variation));
    
    // Update consumption
    document.getElementById('realtimeConsumption').textContent = currentConsumption + ' kW';
    
    // Calculate consumption change
    const consumptionChange = ((currentConsumption - baseLoad) / baseLoad * 100).toFixed(1);
    const consumptionChangeEl = document.getElementById('consumptionChange');
    consumptionChangeEl.textContent = (consumptionChange >= 0 ? '+' : '') + consumptionChange + '%';
    consumptionChangeEl.className = 'monitor-change ' + (consumptionChange >= 0 ? 'negative' : 'positive');
    
    // Calculate carbon emissions (0.82 kg CO2 per kWh)
    const carbonRate = 0.82;
    const carbonEmissions = (currentConsumption * carbonRate).toFixed(2);
    document.getElementById('carbonEmissions').textContent = carbonEmissions + ' kg CO₂';
    
    // Simulate carbon reduction (based on solar percentage)
    const solarPercentage = currentFacility.energySources?.solar || 45;
    const carbonReduction = (-solarPercentage / 10).toFixed(1);
    const carbonChangeEl = document.getElementById('carbonChange');
    carbonChangeEl.textContent = carbonReduction + '%';
    carbonChangeEl.className = 'monitor-change positive';
    
    // Calculate energy saved today (based on efficiency)
    const efficiency = currentFacility.efficiency || 92;
    const theoreticalMax = currentFacility.todayUsage / (efficiency / 100);
    const energySaved = Math.round(theoreticalMax - currentFacility.todayUsage);
    document.getElementById('energySaved').textContent = energySaved + ' kWh';
    
    const savedPercentage = ((energySaved / theoreticalMax) * 100).toFixed(1);
    document.getElementById('savedChange').textContent = '+' + savedPercentage + '%';
    
    // Calculate cost savings (₹8 per kWh saved)
    const costPerKwh = 8;
    const costSavings = Math.round(energySaved * costPerKwh);
    document.getElementById('costSavings').textContent = '₹' + costSavings.toLocaleString();
    
    const costSavingsPercent = savedPercentage;
    document.getElementById('costChange').textContent = '+' + costSavingsPercent + '%';
}

// Clean up interval when page unloads
window.addEventListener('beforeunload', function() {
    if (realtimeInterval) {
        clearInterval(realtimeInterval);
    }
});

function shareReport() {
    alert('Report sharing functionality will be implemented soon!');
}

function printReport() {
    window.print();
}
