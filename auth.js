// Authentication System
const AUTH_KEY = 'growthlinks_auth';
const USER_TYPE_KEY = 'growthlinks_user_type';

// Demo users
const DEMO_USERS = {
    admin: {
        email: 'admin@growthlinks.com',
        password: 'admin123',
        type: 'admin',
        name: 'System Administrator'
    },
    client: {
        email: 'client@acme.com',
        password: 'client123',
        type: 'client',
        name: 'John Doe',
        business: 'Acme Corp',
        niche: 'Ecommerce',
        tier: 'Growth'
    }
};

// Initialize
if (!localStorage.getItem(AUTH_KEY)) {
    localStorage.setItem(AUTH_KEY, JSON.stringify({ isLoggedIn: false }));
}

// Login Form Handler
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Check auth status on page load
    checkAuth();
});

function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    // Validate credentials
    let user = null;
    let userType = null;

    if (email === DEMO_USERS.admin.email && password === DEMO_USERS.admin.password) {
        user = DEMO_USERS.admin;
        userType = 'admin';
    } else if (email === DEMO_USERS.client.email && password === DEMO_USERS.client.password) {
        user = DEMO_USERS.client;
        userType = 'client';
    }

    if (user) {
        // Set auth data
        const authData = {
            isLoggedIn: true,
            user: user,
            timestamp: new Date().toISOString()
        };

        localStorage.setItem(AUTH_KEY, JSON.stringify(authData));
        localStorage.setItem(USER_TYPE_KEY, userType);

        showToast('Success', 'Login successful! Redirecting...', 'success');

        // Redirect based on user type
        setTimeout(() => {
            if (userType === 'admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'client.html';
            }
        }, 1000);
    } else {
        showToast('Error', 'Invalid email or password', 'error');
    }
}

function checkAuth() {
    const authData = JSON.parse(localStorage.getItem(AUTH_KEY) || '{}');
    const currentPage = window.location.pathname.split('/').pop();

    // Redirect if not logged in
    if (!authData.isLoggedIn && currentPage !== 'index.html' && currentPage !== '') {
        window.location.href = 'index.html';
        return;
    }

    // Redirect if wrong dashboard
    if (authData.isLoggedIn) {
        const userType = localStorage.getItem(USER_TYPE_KEY);
        if (userType === 'admin' && currentPage === 'client.html') {
            window.location.href = 'admin.html';
        } else if (userType === 'client' && currentPage === 'admin.html') {
            window.location.href = 'client.html';
        }
    }
}

function logout() {
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(USER_TYPE_KEY);
    window.location.href = 'index.html';
}

// Toast Notification System
function showToast(title, message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icon = type === 'success' ? 'check-circle' : 
                 type === 'error' ? 'exclamation-circle' : 
                 type === 'warning' ? 'exclamation-triangle' : 'info-circle';

    toast.innerHTML = `
        <i class="fas fa-${icon} toast-icon"></i>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;

    container.appendChild(toast);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
}

// Export for use in other files
window.showToast = showToast;
window.logout = logout;
