// Admin Dashboard JavaScript
const CLIENTS_KEY = 'growthlinks_clients';
const ERRORS_KEY = 'growthlinks_errors';

// Demo data
const DEMO_CLIENTS = [
    {
        id: '1',
        fullName: 'John Doe',
        businessName: 'Acme Corp',
        email: 'client@acme.com',
        phone: '+1-555-0100',
        niche: 'Ecommerce',
        websiteUrl: 'https://acme.com',
        tier: 'Growth',
        status: 'Active',
        websiteEditsUsed: 1,
        websiteEditsLimit: 3,
        automationEditsUsed: 0,
        automationEditsLimit: 3,
        lastReset: '2026-04-15',
        notes: 'High-value client, prefers email communication',
        flagged: true
    },
    {
        id: '2',
        fullName: 'Sarah Smith',
        businessName: 'TechStart SaaS',
        email: 'sarah@techstart.com',
        phone: '+1-555-0200',
        niche: 'SaaS',
        websiteUrl: 'https://techstart.io',
        tier: 'Scale',
        status: 'Active',
        websiteEditsUsed: 2,
        websiteEditsLimit: 3,
        automationEditsUsed: 1,
        automationEditsLimit: 3,
        lastReset: '2026-04-15',
        notes: 'Enterprise client, dedicated account manager assigned',
        flagged: true
    },
    {
        id: '3',
        fullName: 'Mike Johnson',
        businessName: 'Local Retail Shop',
        email: 'mike@localretail.com',
        phone: '+1-555-0300',
        niche: 'Retail',
        websiteUrl: 'https://localretail.com',
        tier: 'Starter',
        status: 'Active',
        websiteEditsUsed: 0,
        websiteEditsLimit: 1,
        automationEditsUsed: 0,
        automationEditsLimit: 1,
        lastReset: '2026-04-15',
        notes: 'New client, onboarding in progress',
        flagged: false
    }
];

const DEMO_ERRORS = [
    {
        id: '1',
        managerType: 'Website Manager',
        errorCode: 'COUNTER_RESET_FAIL',
        clientId: '1',
        clientName: 'Acme Corp',
        description: 'Counter reset failed for client billing cycle',
        severity: 'urgent',
        status: 'open',
        reportedAt: '2026-04-13T09:45:00',
        resolvedAt: null,
        resolvedBy: null
    },
    {
        id: '2',
        managerType: 'Automation Manager',
        errorCode: 'ZAPIER_WEBHOOK_TIMEOUT',
        clientId: '2',
        clientName: 'TechStart SaaS',
        description: 'Zapier webhook timeout during automation setup',
        severity: 'warning',
        status: 'open',
        reportedAt: '2026-04-13T10:02:00',
        resolvedAt: null,
        resolvedBy: null
    }
];

// Initialize data
function initData() {
    if (!localStorage.getItem(CLIENTS_KEY)) {
        localStorage.setItem(CLIENTS_KEY, JSON.stringify(DEMO_CLIENTS));
    }
    if (!localStorage.getItem(ERRORS_KEY)) {
        localStorage.setItem(ERRORS_KEY, JSON.stringify(DEMO_ERRORS));
    }
}

// Get clients
function getClients() {
    return JSON.parse(localStorage.getItem(CLIENTS_KEY) || '[]');
}

// Save clients
function saveClients(clients) {
    localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
}

// Get errors
function getErrors() {
    return JSON.parse(localStorage.getItem(ERRORS_KEY) || '[]');
}

// Save errors
function saveErrors(errors) {
    localStorage.setItem(ERRORS_KEY, JSON.stringify(errors));
}

// Calculate edit limit based on niche
function getEditLimit(niche) {
    const highEditNichest = ['Ecommerce', 'SaaS', 'Agency'];
    return highEditNichest.includes(niche) ? 3 : 1;
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    initData();
    loadDashboard();
    setupEventListeners();
});

function loadDashboard() {
    const clients = getClients();
    const errors = getErrors();

    // Update stats
    document.getElementById('totalClients').textContent = clients.length;
    document.getElementById('activeClients').textContent = clients.filter(c => c.status === 'Active').length;
    document.getElementById('topClients').textContent = clients.filter(c => c.flagged).length;

    // Update error stats
    const urgentErrors = errors.filter(e => e.severity === 'urgent' && e.status === 'open').length;
    const warningErrors = errors.filter(e => e.severity === 'warning' && e.status === 'open').length;

    document.getElementById('errorBadge').textContent = urgentErrors + warningErrors;
    document.getElementById('activeErrors').textContent = urgentErrors + warningErrors;

    if (urgentErrors > 0) {
        document.getElementById('errorStatCard').style.display = 'flex';
    }

    // Render table
    renderClientsTable(clients);
}

function renderClientsTable(clients) {
    const tbody = document.getElementById('clientsTableBody');
    tbody.innerHTML = '';

    clients.forEach(client => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${client.flagged ? '<i class="fas fa-star text-warning"></i>' : ''}</td>
            <td>
                <div class="font-medium">${client.businessName}</div>
                <div class="text-xs text-gray-500">${client.niche}</div>
            </td>
            <td>
                <div class="font-medium">${client.fullName}</div>
                <div class="text-xs text-gray-500">${client.email}</div>
            </td>
            <td>${client.niche}</td>
            <td><span class="badge">${client.tier}</span></td>
            <td><span class="status-badge status-${client.status.toLowerCase()}">${client.status}</span></td>
            <td>${client.websiteEditsUsed}/${client.websiteEditsLimit}</td>
            <td>${client.automationEditsUsed}/${client.automationEditsLimit}</td>
            <td>
                <button class="btn btn-icon" onclick="viewClient('${client.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-icon" onclick="editClient('${client.id}')">
                    <i class="fas fa-edit"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function setupEventListeners() {
    // Invite modal
    const inviteBtn = document.getElementById('inviteBtn');
    const inviteModal = document.getElementById('inviteModal');
    const inviteForm = document.getElementById('inviteForm');

    inviteBtn.addEventListener('click', () => {
        inviteModal.classList.add('active');
    });

    inviteForm.addEventListener('submit', handleInvite);

    // Modal closes
    document.querySelectorAll('.modal-close, .modal-cancel').forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });

    // Filters
    document.getElementById('searchClients').addEventListener('input', filterClients);
    document.getElementById('filterNiche').addEventListener('change', filterClients);
    document.getElementById('filterTier').addEventListener('change', filterClients);

    // Error modal
    const errorNav = document.querySelector('[data-section="errors"]');
    if (errorNav) {
        errorNav.addEventListener('click', (e) => {
            e.preventDefault();
            openErrorModal();
        });
    }
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
}

function handleInvite(e) {
    e.preventDefault();

    const niche = document.getElementById('inviteNiche').value;
    const editLimit = getEditLimit(niche);

    const newClient = {
        id: Date.now().toString(),
        fullName: document.getElementById('inviteName').value,
        businessName: document.getElementById('inviteBusiness').value,
        email: document.getElementById('inviteEmail').value,
        phone: document.getElementById('invitePhone').value,
        niche: niche,
        websiteUrl: document.getElementById('inviteWebsite').value,
        tier: document.getElementById('inviteTier').value,
        status: 'Active',
        websiteEditsUsed: 0,
        websiteEditsLimit: editLimit,
        automationEditsUsed: 0,
        automationEditsLimit: editLimit,
        lastReset: new Date().toISOString().split('T')[0],
        notes: document.getElementById('inviteNotes').value,
        flagged: false
    };

    const clients = getClients();
    clients.push(newClient);
    saveClients(clients);

    closeAllModals();
    loadDashboard();
    showToast('Success', 'Client invited successfully', 'success');

    // Reset form
    document.getElementById('inviteForm').reset();
}

function filterClients() {
    const search = document.getElementById('searchClients').value.toLowerCase();
    const niche = document.getElementById('filterNiche').value;
    const tier = document.getElementById('filterTier').value;

    let clients = getClients();

    if (search) {
        clients = clients.filter(c => 
            c.businessName.toLowerCase().includes(search) ||
            c.fullName.toLowerCase().includes(search) ||
            c.email.toLowerCase().includes(search)
        );
    }

    if (niche) {
        clients = clients.filter(c => c.niche === niche);
    }

    if (tier) {
        clients = clients.filter(c => c.tier === tier);
    }

    renderClientsTable(clients);
}

function viewClient(id) {
    const clients = getClients();
    const client = clients.find(c => c.id === id);
    if (!client) return;

    const modal = document.getElementById('clientModal');
    const title = document.getElementById('clientModalTitle');
    const body = document.getElementById('clientModalBody');

    title.textContent = client.businessName;
    body.innerHTML = `
        <div class="client-detail">
            <div class="info-section">
                <h3>Contact Information</h3>
                <div class="info-grid">
                    <div class="info-item">
                        <label>Name</label>
                        <span>${client.fullName}</span>
                    </div>
                    <div class="info-item">
                        <label>Email</label>
                        <span>${client.email}</span>
                    </div>
                    <div class="info-item">
                        <label>Phone</label>
                        <span>${client.phone || 'N/A'}</span>
                    </div>
                </div>
            </div>

            <div class="info-section">
                <h3>Subscription</h3>
                <div class="info-grid">
                    <div class="info-item">
                        <label>Plan</label>
                        <span class="badge">${client.tier}</span>
                    </div>
                    <div class="info-item">
                        <label>Status</label>
                        <span class="status-badge status-${client.status.toLowerCase()}">${client.status}</span>
                    </div>
                    <div class="info-item">
                        <label>Next Reset</label>
                        <span>${client.lastReset}</span>
                    </div>
                </div>
            </div>

            <div class="info-section">
                <h3>Usage This Cycle</h3>
                <div class="usage-bars">
                    <div class="usage-item">
                        <label>Website Edits</label>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${(client.websiteEditsUsed/client.websiteEditsLimit)*100}%"></div>
                        </div>
                        <span>${client.websiteEditsUsed} of ${client.websiteEditsLimit} used</span>
                    </div>
                    <div class="usage-item">
                        <label>Automation Edits</label>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${(client.automationEditsUsed/client.automationEditsLimit)*100}%"></div>
                        </div>
                        <span>${client.automationEditsUsed} of ${client.automationEditsLimit} used</span>
                    </div>
                </div>
            </div>

            <div class="info-section">
                <h3>Admin Notes</h3>
                <textarea id="editNotes" rows="4" class="form-control">${client.notes}</textarea>
                <button class="btn btn-primary mt-4" onclick="saveNotes('${client.id}')">Save Notes</button>
            </div>
        </div>
    `;

    modal.classList.add('active');
}

function saveNotes(id) {
    const notes = document.getElementById('editNotes').value;
    const clients = getClients();
    const client = clients.find(c => c.id === id);
    if (client) {
        client.notes = notes;
        saveClients(clients);
        showToast('Success', 'Notes saved successfully', 'success');
    }
}

function editClient(id) {
    viewClient(id); // For now, same as view
}

function openErrorModal() {
    const modal = document.getElementById('errorModal');
    const errors = getErrors();

    // Update error stats
    const urgent = errors.filter(e => e.severity === 'urgent' && e.status === 'open').length;
    const warning = errors.filter(e => e.severity === 'warning' && e.status === 'open').length;
    const resolved = errors.filter(e => e.status === 'resolved').length;

    document.getElementById('urgentErrors').textContent = urgent;
    document.getElementById('warningErrors').textContent = warning;
    document.getElementById('resolvedErrors').textContent = resolved;

    // Render error list
    const list = document.getElementById('errorList');
    list.innerHTML = '';

    errors.filter(e => e.status === 'open').forEach(error => {
        const item = document.createElement('div');
        item.className = `error-item ${error.severity}`;
        item.innerHTML = `
            <div class="error-details">
                <h4>${error.managerType}: ${error.errorCode}</h4>
                <p>Client: ${error.clientName} | Time: ${new Date(error.reportedAt).toLocaleString()}</p>
                <p>${error.description}</p>
            </div>
            <div class="error-actions">
                <button class="btn btn-primary" onclick="resolveError('${error.id}')">Resolve</button>
                <button class="btn btn-secondary" onclick="escalateError('${error.id}')">Escalate</button>
            </div>
        `;
        list.appendChild(item);
    });

    modal.classList.add('active');
}

function resolveError(id) {
    const errors = getErrors();
    const error = errors.find(e => e.id === id);
    if (error) {
        error.status = 'resolved';
        error.resolvedAt = new Date().toISOString();
        error.resolvedBy = 'Admin';
        saveErrors(errors);
        openErrorModal(); // Refresh
        loadDashboard(); // Refresh stats
        showToast('Success', 'Error marked as resolved', 'success');
    }
}

function escalateError(id) {
    showToast('Info', 'Error escalated to development team', 'info');
}

// Report error function (called from client side)
function reportError(errorData) {
    const errors = getErrors();
    errors.push({
        id: Date.now().toString(),
        ...errorData,
        status: 'open',
        reportedAt: new Date().toISOString()
    });
    saveErrors(errors);
}

window.reportError = reportError;
window.viewClient = viewClient;
window.editClient = editClient;
window.saveNotes = saveNotes;
window.resolveError = resolveError;
window.escalateError = escalateError;
