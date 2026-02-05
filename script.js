// Main JavaScript for govWaec.gh
document.addEventListener('DOMContentLoaded', function() {
    // Loading screen
    const loadingScreen = document.getElementById('loading');
    if (loadingScreen) {
        setTimeout(() => {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }, 2000);
    }

    // Mobile menu toggle
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
    }

    // Smooth scrolling for navigation links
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

    // Navbar background change on scroll
    const header = document.querySelector('.header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 100) {
                header.style.background = 'rgba(26, 54, 93, 0.98)';
            } else {
                header.style.background = 'rgba(26, 54, 93, 0.95)';
            }
        });
    }

    // Animate elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, observerOptions);

    // Observe all cards and sections
    document.querySelectorAll('.about-card, .exam-card, .circular-item, .dashboard-card').forEach(el => {
        observer.observe(el);
    });

    // Exam card interactions
    document.querySelectorAll('.exam-card .btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const examType = this.closest('.exam-card').querySelector('h3').textContent;
            showExamDetails(examType);
        });
    });

    // Security warning system
    let securityCheckInterval;
    
    function startSecurityMonitoring() {
        securityCheckInterval = setInterval(() => {
            // Simulate security monitoring
            const securityStatus = document.querySelector('.security-status');
            if (securityStatus) {
                securityStatus.style.animation = 'pulse 1s ease';
                setTimeout(() => {
                    securityStatus.style.animation = '';
                }, 1000);
            }
        }, 30000); // Check every 30 seconds
    }

    startSecurityMonitoring();

    // Dynamic time updates
    function updateTime() {
        const timeElements = document.querySelectorAll('.current-time');
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-GB', {
            hour12: false,
            timeZone: 'Africa/Accra'
        });
        
        timeElements.forEach(el => {
            el.textContent = `Ghana Time: ${timeString}`;
        });
    }

    setInterval(updateTime, 1000);

    // Form validation helpers
    function validateInput(input) {
        const value = input.value.trim();
        const type = input.type;
        
        if (type === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(value);
        }
        
        if (type === 'password') {
            return value.length >= 8;
        }
        
        return value.length > 0;
    }

    // Add input validation to all forms
    document.querySelectorAll('input').forEach(input => {
        input.addEventListener('blur', function() {
            if (!validateInput(this)) {
                this.style.borderColor = '#e53e3e';
            } else {
                this.style.borderColor = '#38a169';
            }
        });
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl + L for login
        if (e.ctrlKey && e.key === 'l') {
            e.preventDefault();
            window.location.href = 'login.html';
        }
        
        // Ctrl + H for home
        if (e.ctrlKey && e.key === 'h') {
            e.preventDefault();
            window.location.href = 'index.html';
        }
        
        // Escape to close mobile menu
        if (e.key === 'Escape' && navMenu && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
        }
    });

    // Performance monitoring
    function logPerformance() {
        if (window.performance) {
            const loadTime = window.performance.timing.loadEventEnd - window.performance.timing.navigationStart;
            console.log(`Page load time: ${loadTime}ms`);
        }
    }

    window.addEventListener('load', logPerformance);

    // Accessibility improvements
    function improveAccessibility() {
        // Add skip link
        const skipLink = document.createElement('a');
        skipLink.href = '#main';
        skipLink.textContent = 'Skip to main content';
        skipLink.className = 'skip-link';
        skipLink.style.cssText = `
            position: absolute;
            top: -40px;
            left: 6px;
            background: #000;
            color: #fff;
            padding: 8px;
            text-decoration: none;
            z-index: 10000;
        `;
        
        skipLink.addEventListener('focus', () => {
            skipLink.style.top = '6px';
        });
        
        skipLink.addEventListener('blur', () => {
            skipLink.style.top = '-40px';
        });
        
        document.body.insertBefore(skipLink, document.body.firstChild);

        // Add ARIA labels to interactive elements
        document.querySelectorAll('button, .btn').forEach(btn => {
            if (!btn.getAttribute('aria-label') && btn.textContent) {
                btn.setAttribute('aria-label', btn.textContent.trim());
            }
        });
    }

    improveAccessibility();
});

// Exam details modal functionality
function showExamDetails(examType) {
    const modal = createModal();
    const examData = getExamData(examType);
    
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-graduation-cap"></i> ${examType} Details</h3>
                <button class="modal-close" onclick="closeModal()">&times;</button>
            </div>
            <div class="modal-body">
                <div class="exam-info">
                    <h4>Examination Information</h4>
                    <p><strong>Duration:</strong> ${examData.duration}</p>
                    <p><strong>Subjects:</strong> ${examData.subjects}</p>
                    <p><strong>Format:</strong> ${examData.format}</p>
                    <p><strong>Next Session:</strong> ${examData.nextSession}</p>
                </div>
                <div class="exam-requirements">
                    <h4>Requirements</h4>
                    <ul>
                        ${examData.requirements.map(req => `<li>${req}</li>`).join('')}
                    </ul>
                </div>
                <div class="exam-resources">
                    <h4>Available Resources</h4>
                    <div class="resource-grid">
                        ${examData.resources.map(resource => `
                            <div class="resource-item">
                                <i class="fas fa-${resource.icon}"></i>
                                <span>${resource.name}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-primary" onclick="accessExam('${examType}')">
                    <i class="fas fa-lock"></i> Access Secure Portal
                </button>
                <button class="btn btn-secondary" onclick="closeModal()">Close</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    setTimeout(() => modal.classList.add('active'), 10);
}

function createModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        opacity: 0;
        transition: opacity 0.3s ease;
    `;
    
    return modal;
}

function closeModal() {
    const modal = document.querySelector('.modal');
    if (modal) {
        modal.style.opacity = '0';
        setTimeout(() => modal.remove(), 300);
    }
}

function getExamData(examType) {
    const examDatabase = {
        'BECE': {
            duration: '3 days',
            subjects: 'Mathematics, English, Science, Social Studies, ICT, French, Ghanaian Languages',
            format: 'Written examination with practical components',
            nextSession: 'June 2024',
            requirements: [
                'Valid student registration',
                'School endorsement',
                'Completed coursework',
                'Payment of examination fees'
            ],
            resources: [
                { name: 'Past Questions', icon: 'file-alt' },
                { name: 'Marking Schemes', icon: 'check-circle' },
                { name: 'Study Materials', icon: 'book' },
                { name: 'Practice Tests', icon: 'edit' }
            ]
        },
        'WASSCE': {
            duration: '3 weeks',
            subjects: 'Core and Elective subjects based on programme',
            format: 'Written, practical, and oral examinations',
            nextSession: 'May-June 2024',
            requirements: [
                'SHS completion certificate',
                'School-based assessment scores',
                'Valid registration',
                'Examination fees payment'
            ],
            resources: [
                { name: 'Syllabus', icon: 'list' },
                { name: 'Past Papers', icon: 'file-pdf' },
                { name: 'Chief Examiner Reports', icon: 'chart-line' },
                { name: 'Specimen Papers', icon: 'file-contract' }
            ]
        },
        'Mock Exams': {
            duration: 'Varies by school',
            subjects: 'All examination subjects',
            format: 'Practice examinations mimicking actual conditions',
            nextSession: 'Ongoing',
            requirements: [
                'School enrollment',
                'Teacher supervision',
                'Completed preparation',
                'Mock exam registration'
            ],
            resources: [
                { name: 'Sample Papers', icon: 'file' },
                { name: 'Time Tables', icon: 'clock' },
                { name: 'Performance Analytics', icon: 'chart-bar' },
                { name: 'Feedback Reports', icon: 'comments' }
            ]
        }
    };
    
    return examDatabase[examType] || examDatabase['BECE'];
}

function accessExam(examType) {
    // Simulate secure access requirement
    const userConfirmed = confirm(`Access to ${examType} requires secure authentication. Proceed to login?`);
    if (userConfirmed) {
        window.location.href = 'login.html';
    }
}

// Security monitoring functions
function detectSuspiciousActivity() {
    let clickCount = 0;
    let lastClickTime = 0;
    
    document.addEventListener('click', function() {
        const currentTime = Date.now();
        if (currentTime - lastClickTime < 100) {
            clickCount++;
            if (clickCount > 10) {
                console.warn('Suspicious rapid clicking detected');
                // In a real system, this would trigger security measures
            }
        } else {
            clickCount = 0;
        }
        lastClickTime = currentTime;
    });
}

detectSuspiciousActivity();

// Export functions for use in other scripts
window.govWaecUtils = {
    showExamDetails,
    closeModal,
    accessExam,
    validateInput: function(input) {
        const value = input.value.trim();
        const type = input.type;
        
        if (type === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(value);
        }
        
        if (type === 'password') {
            return value.length >= 8;
        }
        
        return value.length > 0;
    }
};