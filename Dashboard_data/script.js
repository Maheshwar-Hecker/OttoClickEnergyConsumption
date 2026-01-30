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
            consumption.others
        ];
        charts.avgConsumption.update();
    }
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

// ==================== EXPORT FUNCTIONS ====================
function exportReport() {
    alert('Report export functionality will be implemented soon!');
}

function shareReport() {
    alert('Report sharing functionality will be implemented soon!');
}

function printReport() {
    window.print();
}
