// Advanced Authentication System for govWaec.gh
class AuthManager {
    constructor() {
        this.maxAttempts = 3;
        this.lockoutTime = 15 * 60 * 1000; // 15 minutes
        this.sessionTimeout = 30 * 60 * 1000; // 30 minutes
        this.users = this.loadUsers();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkSession();
        this.startSecurityMonitoring();
        this.setupBiometrics();
    }

    loadUsers() {
        return {
            'admin': { 
                password: 'Admin@2024', 
                role: 'administrator', 
                mfa: true,
                lastLogin: null,
                attempts: 0,
                locked: false
            },
            'examiner': { 
                password: 'Exam@2024', 
                role: 'examiner', 
                mfa: false,
                lastLogin: null,
                attempts: 0,
                locked: false
            },
            'student': { 
                password: 'Student@2024', 
                role: 'student', 
                mfa: false,
                lastLogin: null,
                attempts: 0,
                locked: false
            }
        };
    }

    setupEventListeners() {
        const form = document.getElementById('loginForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Real-time password strength
        const passwordField = document.getElementById('password');
        if (passwordField) {
            passwordField.addEventListener('input', () => this.checkPasswordStrength());
        }

        // Caps lock detection
        document.addEventListener('keydown', (e) => this.detectCapsLock(e));
        
        // Session activity tracking
        ['mousedown', 'keydown', 'scroll', 'touchstart'].forEach(event => {
            document.addEventListener(event, () => this.updateActivity());
        });
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        
        if (!username || !password) {
            this.showError('Please enter both username and password');
            return;
        }

        // Check if user is locked
        if (this.isUserLocked(username)) {
            this.showError('Account locked due to multiple failed attempts. Try again later.');
            return;
        }

        // Show loading state
        this.setLoadingState(true);

        try {
            // Simulate API delay
            await this.delay(1000);
            
            const loginResult = await this.authenticateUser(username, password);
            
            if (loginResult.success) {
                if (loginResult.requiresMFA) {
                    await this.handleMFA(username);
                } else {
                    this.loginSuccess(username, loginResult.user);
                }
            } else {
                this.handleFailedLogin(username);
            }
        } catch (error) {
            this.showError('Authentication service unavailable. Please try again.');
        } finally {
            this.setLoadingState(false);
        }
    }

    async authenticateUser(username, password) {
        const user = this.users[username.toLowerCase()];
        
        if (!user) {
            return { success: false, error: 'User not found' };
        }

        if (user.password === password) {
            user.attempts = 0;
            user.lastLogin = new Date().toISOString();
            return { 
                success: true, 
                user: user,
                requiresMFA: user.mfa 
            };
        }

        return { success: false, error: 'Invalid password' };
    }

    async handleMFA(username) {
        const mfaCode = await this.showMFAPrompt();
        
        if (this.validateMFA(mfaCode)) {
            this.loginSuccess(username, this.users[username.toLowerCase()]);
        } else {
            this.showError('Invalid MFA code. Access denied.');
        }
    }

    showMFAPrompt() {
        return new Promise((resolve) => {
            const modal = this.createMFAModal();
            document.body.appendChild(modal);
            
            const codeInput = modal.querySelector('#mfaCode');
            const submitBtn = modal.querySelector('#mfaSubmit');
            
            submitBtn.onclick = () => {
                const code = codeInput.value;
                modal.remove();
                resolve(code);
            };
        });
    }

    createMFAModal() {
        const modal = document.createElement('div');
        modal.className = 'mfa-modal';
        modal.innerHTML = `
            <div class="mfa-content">
                <h3><i class="fas fa-mobile-alt"></i> Two-Factor Authentication</h3>
                <p>Enter the 6-digit code from your authenticator app:</p>
                <input type="text" id="mfaCode" maxlength="6" placeholder="000000">
                <button id="mfaSubmit" class="btn-primary">Verify</button>
            </div>
        `;
        return modal;
    }

    validateMFA(code) {
        // Simulate MFA validation (in real app, verify with server)
        return code === '123456' || code.length === 6;
    }

    loginSuccess(username, user) {
        // Store session data
        const sessionData = {
            username: username,
            role: user.role,
            loginTime: Date.now(),
            lastActivity: Date.now(),
            sessionId: this.generateSessionId()
        };
        
        localStorage.setItem('authSession', JSON.stringify(sessionData));
        localStorage.setItem('userPreferences', JSON.stringify({
            theme: 'default',
            language: 'en',
            notifications: true
        }));

        this.showSuccess('Authentication successful. Redirecting...');
        
        // Log security event
        this.logSecurityEvent('LOGIN_SUCCESS', username);
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    }

    handleFailedLogin(username) {
        const user = this.users[username.toLowerCase()];
        if (user) {
            user.attempts++;
            
            if (user.attempts >= this.maxAttempts) {
                user.locked = true;
                user.lockTime = Date.now();
                this.showError(`Account locked for ${this.lockoutTime / 60000} minutes due to multiple failed attempts.`);
            } else {
                const remaining = this.maxAttempts - user.attempts;
                this.showError(`Invalid credentials. ${remaining} attempts remaining.`);
            }
        } else {
            this.showError('Invalid username or password.');
        }
        
        this.logSecurityEvent('LOGIN_FAILED', username);
    }

    isUserLocked(username) {
        const user = this.users[username.toLowerCase()];
        if (!user || !user.locked) return false;
        
        if (Date.now() - user.lockTime > this.lockoutTime) {
            user.locked = false;
            user.attempts = 0;
            return false;
        }
        
        return true;
    }

    checkPasswordStrength() {
        const password = document.getElementById('password').value;
        const strengthBar = document.querySelector('.password-strength') || this.createStrengthBar();
        
        let strength = 0;
        const checks = [
            password.length >= 8,
            /[A-Z]/.test(password),
            /[a-z]/.test(password),
            /[0-9]/.test(password),
            /[^A-Za-z0-9]/.test(password)
        ];
        
        strength = checks.filter(Boolean).length;
        
        const colors = ['#ff4757', '#ff6b7a', '#ffa502', '#2ed573', '#1e90ff'];
        const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
        
        strengthBar.style.width = `${(strength / 5) * 100}%`;
        strengthBar.style.backgroundColor = colors[strength - 1] || colors[0];
        strengthBar.setAttribute('data-label', labels[strength - 1] || labels[0]);
    }

    createStrengthBar() {
        const container = document.querySelector('.form-group:has(#password)');
        const strengthContainer = document.createElement('div');
        strengthContainer.className = 'password-strength-container';
        strengthContainer.innerHTML = `
            <div class="password-strength-bar">
                <div class="password-strength"></div>
            </div>
        `;
        container.appendChild(strengthContainer);
        return strengthContainer.querySelector('.password-strength');
    }

    detectCapsLock(e) {
        const capsWarning = document.querySelector('.caps-warning') || this.createCapsWarning();
        
        if (e.getModifierState && e.getModifierState('CapsLock')) {
            capsWarning.style.display = 'block';
        } else {
            capsWarning.style.display = 'none';
        }
    }

    createCapsWarning() {
        const warning = document.createElement('div');
        warning.className = 'caps-warning';
        warning.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Caps Lock is ON';
        document.querySelector('.login-form').appendChild(warning);
        return warning;
    }

    setupBiometrics() {
        if (window.PublicKeyCredential) {
            const biometricBtn = document.createElement('button');
            biometricBtn.type = 'button';
            biometricBtn.className = 'biometric-btn';
            biometricBtn.innerHTML = '<i class="fas fa-fingerprint"></i> Use Biometric Login';
            biometricBtn.onclick = () => this.handleBiometricLogin();
            
            document.querySelector('.login-form').appendChild(biometricBtn);
        }
    }

    async handleBiometricLogin() {
        try {
            const credential = await navigator.credentials.create({
                publicKey: {
                    challenge: new Uint8Array(32),
                    rp: { name: "govWaec.gh" },
                    user: {
                        id: new Uint8Array(16),
                        name: "user@govwaec.gh",
                        displayName: "Government User"
                    },
                    pubKeyCredParams: [{ alg: -7, type: "public-key" }],
                    timeout: 60000,
                    attestation: "direct"
                }
            });
            
            if (credential) {
                this.loginSuccess('biometric_user', { role: 'user' });
            }
        } catch (error) {
            this.showError('Biometric authentication failed or not supported.');
        }
    }

    checkSession() {
        // Always require fresh login - clear any existing session
        localStorage.removeItem('authSession');
        localStorage.removeItem('userPreferences');
    }

    updateActivity() {
        const session = localStorage.getItem('authSession');
        if (session) {
            const sessionData = JSON.parse(session);
            sessionData.lastActivity = Date.now();
            localStorage.setItem('authSession', JSON.stringify(sessionData));
        }
    }

    startSecurityMonitoring() {
        // Monitor for suspicious activity
        let rapidClicks = 0;
        let lastClickTime = 0;
        
        document.addEventListener('click', () => {
            const now = Date.now();
            if (now - lastClickTime < 100) {
                rapidClicks++;
                if (rapidClicks > 20) {
                    this.logSecurityEvent('SUSPICIOUS_ACTIVITY', 'rapid_clicking');
                }
            } else {
                rapidClicks = 0;
            }
            lastClickTime = now;
        });

        // Monitor console access
        let devtools = false;
        setInterval(() => {
            if (window.outerHeight - window.innerHeight > 200 || window.outerWidth - window.innerWidth > 200) {
                if (!devtools) {
                    devtools = true;
                    this.logSecurityEvent('DEVTOOLS_OPENED', 'console_access');
                }
            } else {
                devtools = false;
            }
        }, 1000);
    }

    logSecurityEvent(event, details) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            event: event,
            details: details,
            userAgent: navigator.userAgent,
            ip: 'client-side' // In real app, get from server
        };
        
        const logs = JSON.parse(localStorage.getItem('securityLogs') || '[]');
        logs.push(logEntry);
        
        // Keep only last 100 logs
        if (logs.length > 100) {
            logs.splice(0, logs.length - 100);
        }
        
        localStorage.setItem('securityLogs', JSON.stringify(logs));
        console.warn('Security Event:', logEntry);
    }

    logout(reason = 'User logout') {
        localStorage.removeItem('authSession');
        localStorage.removeItem('userPreferences');
        this.logSecurityEvent('LOGOUT', reason);
        
        if (!window.location.pathname.includes('login.html')) {
            window.location.href = 'login.html';
        }
    }

    setLoadingState(loading) {
        const submitBtn = document.querySelector('.login-btn');
        const form = document.getElementById('loginForm');
        
        if (loading) {
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';
            submitBtn.disabled = true;
            form.style.opacity = '0.7';
        } else {
            submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Authenticate & Login';
            submitBtn.disabled = false;
            form.style.opacity = '1';
        }
    }

    showError(message) {
        const errorDiv = document.getElementById('errorMessage');
        errorDiv.querySelector('span').textContent = message;
        errorDiv.style.display = 'block';
        
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 5000);
    }

    showSuccess(message) {
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        successDiv.innerHTML = `<i class="fas fa-check-circle"></i><span>${message}</span>`;
        
        const form = document.querySelector('.login-form');
        form.insertBefore(successDiv, form.firstChild);
        
        setTimeout(() => {
            successDiv.remove();
        }, 3000);
    }

    generateSessionId() {
        return 'sess_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Password visibility toggle
function togglePassword() {
    const passwordField = document.getElementById('password');
    const toggleIcon = document.getElementById('toggleIcon');
    
    if (passwordField.type === 'password') {
        passwordField.type = 'text';
        toggleIcon.className = 'fas fa-eye-slash';
    } else {
        passwordField.type = 'password';
        toggleIcon.className = 'fas fa-eye';
    }
}

// Session management utilities
class SessionManager {
    static isAuthenticated() {
        // Always return false to require fresh login
        return false;
    }
    
    static getUserRole() {
        const session = localStorage.getItem('authSession');
        return session ? JSON.parse(session).role : null;
    }
    
    static requireAuth() {
        // Don't automatically redirect to login
        return true;
    }
    
    static requireRole(requiredRole) {
        if (!this.isAuthenticated() || this.getUserRole() !== requiredRole) {
            alert('Access denied. Insufficient privileges.');
            window.location.href = 'login.html';
            return false;
        }
        return true;
    }
}

// Initialize authentication system
document.addEventListener('DOMContentLoaded', () => {
    window.authManager = new AuthManager();
    window.SessionManager = SessionManager;
});

// Export for use in other scripts
window.AuthUtils = {
    logout: () => window.authManager.logout(),
    isAuthenticated: () => SessionManager.isAuthenticated(),
    getUserRole: () => SessionManager.getUserRole(),
    requireAuth: () => SessionManager.requireAuth(),
    requireRole: (role) => SessionManager.requireRole(role)
};