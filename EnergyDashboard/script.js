// ==================== FACILITIES DATA LOADING ====================
let facilitiesData = [];
let displayedCount = 6;
const initialDisplay = 6;
const loadMoreCount = 3;

// Fetch facilities data from JSON
const loadFacilitiesData = async () => {
    try {
        const response = await fetch('../data/facilitiesData.json');
        facilitiesData = (await response.json()).facilities;
        renderFacilities();
        setupViewMoreButton();
    } catch (error) {
        console.error('Error loading facilities data:', error);
    }
};

// Create facility card template
const createFacilityCard = (facility) => {
    return `
        <div class="facility-card" data-facility-id="${facility.id}">
            <div class="facility-header">
                <div class="facility-status ${facility.status}">
                    <span class="status-dot"></span>
                    <span>${facility.status.charAt(0).toUpperCase() + facility.status.slice(1)}</span>
                </div>
                <div class="facility-icon">
                    <i class="fas ${facility.icon}"></i>
                </div>
            </div>
            
            <div class="facility-content">
                <h3 class="facility-name">${facility.name}</h3>
                <p class="facility-location">
                    <i class="fas fa-map-marker-alt"></i>
                    ${facility.location}
                </p>
                
                <div class="facility-stats">
                    <div class="stat-item">
                        <span class="stat-label">Current Load</span>
                        <span class="stat-value">${facility.currentLoad} kW</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Today's Usage</span>
                        <span class="stat-value">${facility.todayUsage.toLocaleString()} kWh</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Efficiency</span>
                        <span class="stat-value success">${facility.efficiency}%</span>
                    </div>
                </div>
                
                <p class="facility-description">
                    ${facility.description}
                </p>
                
                <button class="facility-btn">
                    <span>View Details</span>
                    <i class="fas fa-arrow-right"></i>
                </button>
            </div>
        </div>
    `;
};

// Render facilities
const renderFacilities = () => {
    const facilitiesGrid = document.getElementById('facilitiesGrid');
    const displayedFacilities = facilitiesData.slice(0, displayedCount);
    
    facilitiesGrid.innerHTML = displayedFacilities.map(facility => 
        createFacilityCard(facility)
    ).join('');
    
    // Re-observe new cards for animations
    setTimeout(() => {
        document.querySelectorAll('.facility-card').forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            card.style.transition = 'all 0.6s ease';
            
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
            
            fadeInObserver.observe(card);
            statsObserver.observe(card);
        });
        
        // Add ripple effect and navigation to new buttons
        document.querySelectorAll('.facility-btn').forEach(button => {
            button.style.position = 'relative';
            button.style.overflow = 'hidden';
            button.addEventListener('click', createRipple);
            
            // Add navigation to dashboard
            button.addEventListener('click', (e) => {
                const facilityCard = e.target.closest('.facility-card');
                const facilityId = facilityCard.getAttribute('data-facility-id');
                setTimeout(() => {
                    window.location.href = `../Dashboard_data/dashboard.html?facility=${facilityId}`;
                }, 300); // Small delay for ripple effect
            });
        });
    }, 100);
};

// Setup view more button
const setupViewMoreButton = () => {
    const viewMoreBtn = document.getElementById('viewMoreBtn');
    
    if (facilitiesData.length <= initialDisplay) {
        viewMoreBtn.classList.add('hidden');
        return;
    }
    
    viewMoreBtn.addEventListener('click', () => {
        displayedCount += loadMoreCount;
        
        if (displayedCount >= facilitiesData.length) {
            displayedCount = facilitiesData.length;
            viewMoreBtn.classList.add('hidden');
        }
        
        renderFacilities();
    });
};

// Load facilities on page load
document.addEventListener('DOMContentLoaded', () => {
    loadFacilitiesData();
});

// ==================== NAVBAR SCROLL EFFECT ====================
const navbar = document.querySelector('.navbar');
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// ==================== MOBILE MENU TOGGLE ====================
hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
});

// Close menu when clicking on a link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        hamburger.classList.remove('active');
    });
});

// ==================== SMOOTH SCROLL ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ==================== FACILITY CARDS ANIMATION ====================
const observerOptions = {
    threshold: 0.2,
    rootMargin: '0px'
};

const fadeInObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }, index * 100);
        }
    });
}, observerOptions);

// Observe facility cards
document.querySelectorAll('.facility-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'all 0.6s ease';
    fadeInObserver.observe(card);
});

// Observe info cards
document.querySelectorAll('.info-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'all 0.6s ease';
    fadeInObserver.observe(card);
});

// Observe feature items
document.querySelectorAll('.feature-item').forEach(item => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(30px)';
    item.style.transition = 'all 0.6s ease';
    fadeInObserver.observe(item);
});

// ==================== STAT VALUE COUNTER ====================
const animateValue = (element, start, end, duration, suffix = '') => {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const value = Math.floor(progress * (end - start) + start);
        element.textContent = value.toLocaleString() + suffix;
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
};

// Animate stats when facility cards are in view
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statValues = entry.target.querySelectorAll('.stat-value');
            statValues.forEach(stat => {
                if (!stat.classList.contains('animated')) {
                    const text = stat.textContent.trim();
                    const isPercentage = text.includes('%');
                    const hasUnit = text.includes('kW') || text.includes('kWh');
                    
                    let value = parseInt(text.replace(/[^0-9]/g, ''));
                    let suffix = '';
                    
                    if (isPercentage) {
                        suffix = '%';
                    } else if (text.includes('kWh')) {
                        suffix = ' kWh';
                    } else if (text.includes('kW')) {
                        suffix = ' kW';
                    }
                    
                    stat.textContent = '0' + suffix;
                    animateValue(stat, 0, value, 1500, suffix);
                    stat.classList.add('animated');
                }
            });
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('.facility-card').forEach(card => {
    statsObserver.observe(card);
});

// ==================== BUTTON RIPPLE EFFECT ====================
const createRipple = (event) => {
    const button = event.currentTarget;
    const ripple = document.createElement('span');
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;

    ripple.style.width = ripple.style.height = `${diameter}px`;
    ripple.style.left = `${event.clientX - button.offsetLeft - radius}px`;
    ripple.style.top = `${event.clientY - button.offsetTop - radius}px`;
    ripple.style.cssText += `
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: ripple-effect 0.6s ease-out;
        pointer-events: none;
    `;

    const rippleStyle = document.createElement('style');
    rippleStyle.textContent = `
        @keyframes ripple-effect {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
    `;
    if (!document.querySelector('style[data-ripple]')) {
        rippleStyle.setAttribute('data-ripple', '');
        document.head.appendChild(rippleStyle);
    }

    const existingRipple = button.querySelector('span');
    if (existingRipple) {
        existingRipple.remove();
    }

    button.appendChild(ripple);
};

// Add ripple effect and navigation to all buttons
document.querySelectorAll('.estimate-btn, .facility-btn').forEach(button => {
    button.style.position = 'relative';
    button.style.overflow = 'hidden';
    button.addEventListener('click', createRipple);
    
    // Add navigation for facility buttons
    if (button.classList.contains('facility-btn')) {
        button.addEventListener('click', (e) => {
            const facilityCard = e.target.closest('.facility-card');
            if (facilityCard) {
                const facilityId = facilityCard.getAttribute('data-facility-id');
                setTimeout(() => {
                    window.location.href = `../Dashboard_data/dashboard.html?facility=${facilityId}`;
                }, 300); // Small delay for ripple effect
            }
        });
    }
});

// ==================== SCROLL PROGRESS INDICATOR ====================
const createScrollProgress = () => {
    const progressBar = document.createElement('div');
    progressBar.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        height: 4px;
        background: linear-gradient(90deg, #4A90E2, #9D8CFF, #00BFA6);
        z-index: 10000;
        transition: width 0.1s ease;
        box-shadow: 0 0 10px rgba(74, 144, 226, 0.5);
    `;
    document.body.appendChild(progressBar);

    window.addEventListener('scroll', () => {
        const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (window.pageYOffset / windowHeight) * 100;
        progressBar.style.width = `${scrolled}%`;
    });
};

createScrollProgress();

// ==================== PARALLAX EFFECT ====================
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const heroIcon = document.querySelector('.energy-icon');
    
    if (heroIcon) {
        heroIcon.style.transform = `translateY(${scrolled * 0.3}px)`;
    }
});

// ==================== TILT EFFECT FOR CARDS ====================
const addTiltEffect = (selector) => {
    const cards = document.querySelectorAll(selector);
    
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 15;
            const rotateY = (centerX - x) / 15;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
        });
    });
};

// Apply tilt effect to cards
addTiltEffect('.facility-card');
addTiltEffect('.info-card');
addTiltEffect('.feature-item');

// ==================== PERFORMANCE OPTIMIZATION ====================
// Debounce function for scroll events
const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// ==================== PAGE LOAD ANIMATION ====================
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);
});

// ==================== SECTION TITLE ANIMATION ====================
const animateSectionTitles = () => {
    const sections = document.querySelectorAll('.section-header');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const words = entry.target.querySelectorAll('.title-word');
                words.forEach((word, index) => {
                    setTimeout(() => {
                        word.style.opacity = '1';
                        word.style.transform = 'translateY(0)';
                    }, index * 100);
                });
                
                const tag = entry.target.querySelector('.section-tag');
                if (tag) {
                    tag.style.opacity = '1';
                    tag.style.transform = 'translateY(0)';
                }
                
                const subtitle = entry.target.querySelector('.section-subtitle');
                if (subtitle) {
                    setTimeout(() => {
                        subtitle.style.opacity = '1';
                        subtitle.style.transform = 'translateY(0)';
                    }, 300);
                }
            }
        });
    }, { threshold: 0.5 });

    sections.forEach(section => {
        // Set initial state
        const tag = section.querySelector('.section-tag');
        const words = section.querySelectorAll('.title-word');
        const subtitle = section.querySelector('.section-subtitle');
        
        if (tag) {
            tag.style.opacity = '0';
            tag.style.transform = 'translateY(20px)';
            tag.style.transition = 'all 0.6s ease';
        }
        
        words.forEach(word => {
            word.style.opacity = '0';
            word.style.transform = 'translateY(30px)';
            word.style.transition = 'all 0.6s ease';
        });
        
        if (subtitle) {
            subtitle.style.opacity = '0';
            subtitle.style.transform = 'translateY(20px)';
            subtitle.style.transition = 'all 0.6s ease';
        }
        
        observer.observe(section);
    });
};

animateSectionTitles();

// ==================== CONSOLE MESSAGE ====================
console.log('%c⚡ Energy Dashboard Loaded Successfully!', 'color: #4A90E2; font-size: 20px; font-weight: bold;');
console.log('%cMonitoring real-time energy consumption', 'color: #00BFA6; font-size: 14px;');
