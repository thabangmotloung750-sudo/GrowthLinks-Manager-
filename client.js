// Client Dashboard JavaScript
const CHAT_HISTORY_KEY = 'growthlinks_chat_history';
const CLIENT_DATA_KEY = 'growthlinks_client_data';

// Demo client data (in real app, this comes from server)
const DEMO_CLIENT_DATA = {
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
    lastReset: '2026-04-15'
};

// Manager configurations
const MANAGERS = {
    website: {
        title: 'Website Manager',
        subtitle: 'Request website builds and edits',
        icon: 'fa-globe',
        editLimit: 3, // Will be calculated based on niche
        pricePerPage: 50,
        requiresConfirmation: true,
        confirmationMessage: 'By continuing, you agree that website creation is a paid service and may take time to complete.'
    },
    automation: {
        title: 'Automation Manager',
        subtitle: 'Create and manage Zapier automations',
        icon: 'fa-cogs',
        editLimit: 3,
        requiresConfirmation: true,
        confirmationMessage: 'Automation setup includes one-time fee plus monthly subscription.'
    },
    content: {
        title: 'Content Creator',
        subtitle: 'Generate content ideas, captions, and marketing angles',
        icon: 'fa-pen-fancy',
        editLimit: Infinity,
        requiresConfirmation: false
    },
    payment: {
        title: 'Payment Manager',
        subtitle: 'View subscription details and billing information',
        icon: 'fa-credit-card',
        editLimit: Infinity,
        requiresConfirmation: false
    }
};

// Initialize client data
function initClientData() {
    if (!localStorage.getItem(CLIENT_DATA_KEY)) {
        localStorage.setItem(CLIENT_DATA_KEY, JSON.stringify(DEMO_CLIENT_DATA));
    }
    if (!localStorage.getItem(CHAT_HISTORY_KEY)) {
        localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify({}));
    }
}

// Get client data
function getClientData() {
    return JSON.parse(localStorage.getItem(CLIENT_DATA_KEY) || '{}');
}

// Save client data
function saveClientData(data) {
    localStorage.setItem(CLIENT_DATA_KEY, JSON.stringify(data));
}

// Get chat history
function getChatHistory() {
    return JSON.parse(localStorage.getItem(CHAT_HISTORY_KEY) || '{}');
}

// Save chat history
function saveChatHistory(history) {
    localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(history));
}

// Current state
let currentManager = 'website';
let isWaitingForConfirmation = false;
let pendingAction = null;

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    initClientData();
    loadClientDashboard();
    setupEventListeners();
    loadChatHistory();
});

function loadClientDashboard() {
    const client = getClientData();

    // Update sidebar info
    document.getElementById('clientBusinessName').textContent = client.businessName;
    document.getElementById('clientTier').textContent = client.tier;
    document.getElementById('clientName').textContent = client.fullName;
    document.getElementById('clientEmail').textContent = client.email;

    // Update edit badges
    const websiteRemaining = client.websiteEditsLimit - client.websiteEditsUsed;
    const automationRemaining = client.automationEditsLimit - client.automationEditsUsed;

    document.getElementById('websiteEditBadge').textContent = websiteRemaining;
    document.getElementById('automationEditBadge').textContent = automationRemaining;

    // Set initial manager
    switchManager('website');
}

function setupEventListeners() {
    // Sidebar navigation
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const manager = item.dataset.manager;
            if (manager) {
                switchManager(manager);
            }
        });
    });

    // Chat input
    const messageInput = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');

    messageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    sendBtn.addEventListener('click', sendMessage);

    // Auto-resize textarea
    messageInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 120) + 'px';
    });

    // Modal actions
    document.getElementById('approveBtn')?.addEventListener('click', handleApproval);
    document.getElementById('rejectBtn')?.addEventListener('click', handleRejection);
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });

    // Requirements form
    document.getElementById('requirementsForm')?.addEventListener('submit', handleRequirementsSubmit);

    // View history button
    document.getElementById('viewHistoryBtn')?.addEventListener('click', () => {
        showToast('Info', 'Full history view coming soon', 'info');
    });

    // Help button
    document.getElementById('helpBtn')?.addEventListener('click', () => {
        showToast('Info', 'Help center coming soon', 'info');
    });
}

function switchManager(manager) {
    currentManager = manager;
    const config = MANAGERS[manager];

    // Update sidebar active state
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.manager === manager) {
            item.classList.add('active');
        }
    });

    // Update chat header
    document.getElementById('managerTitle').textContent = config.title;
    document.getElementById('managerSubtitle').textContent = config.subtitle;
    document.getElementById('managerIcon').className = `fas ${config.icon}`;

    // Update edit counter display
    const client = getClientData();
    const counterEl = document.getElementById('editCounter');

    if (manager === 'website') {
        const remaining = client.websiteEditsLimit - client.websiteEditsUsed;
        counterEl.textContent = `${remaining} edits remaining this month`;
    } else if (manager === 'automation') {
        const remaining = client.automationEditsLimit - client.automationEditsUsed;
        counterEl.textContent = `${remaining} edits remaining this month`;
    } else {
        counterEl.textContent = 'Unlimited access';
    }

    // Load chat history for this manager
    loadChatHistory();
}

function loadChatHistory() {
    const container = document.getElementById('messagesContainer');
    const history = getChatHistory();
    const managerHistory = history[currentManager] || [];

    // Clear container except keep welcome message structure
    container.innerHTML = '';

    // Add welcome message based on manager
    const welcomeContent = getWelcomeContent(currentManager);
    container.innerHTML = welcomeContent;

    // Add historical messages
    managerHistory.forEach(msg => {
        if (!msg.isSystemWelcome) {
            appendMessage(msg.content, msg.type, false);
        }
    });

    // Scroll to bottom
    scrollToBottom();
}

function getWelcomeContent(manager) {
    const welcomes = {
        website: `
            <div class="message system-message">
                <div class="message-content">
                    <p>Welcome to your Website Manager. How can we help you today?</p>
                    <div class="quick-actions">
                        <button class="quick-btn" onclick="sendQuickMessage('I need a new website')">I need a new website</button>
                        <button class="quick-btn" onclick="sendQuickMessage('I want to edit my current site')">Edit current site</button>
                        <button class="quick-btn" onclick="sendQuickMessage('Check my edit limits')">Check edit limits</button>
                    </div>
                </div>
            </div>
        `,
        automation: `
            <div class="message system-message">
                <div class="message-content">
                    <p>Welcome to your Automation Manager. What would you like to automate?</p>
                    <div class="quick-actions">
                        <button class="quick-btn" onclick="sendQuickMessage('Connect Facebook leads to my email')">Facebook → Email</button>
                        <button class="quick-btn" onclick="sendQuickMessage('Sync my CRM with Slack')">CRM → Slack</button>
                        <button class="quick-btn" onclick="sendQuickMessage('Check my edit limits')">Check edit limits</button>
                    </div>
                </div>
            </div>
        `,
        content: `
            <div class="message system-message">
                <div class="message-content">
                    <p>Welcome to your Content Creator. What content do you need?</p>
                    <div class="quick-actions">
                        <button class="quick-btn" onclick="sendQuickMessage('Give me 5 Instagram captions for a product launch')">Instagram captions</button>
                        <button class="quick-btn" onclick="sendQuickMessage('Generate blog post ideas about SaaS marketing')">Blog ideas</button>
                        <button class="quick-btn" onclick="sendQuickMessage('Create a viral marketing angle for my business')">Viral angle</button>
                    </div>
                </div>
            </div>
        `,
        payment: `
            <div class="message system-message">
                <div class="message-content">
                    <p>Welcome to your Payment Manager. View your subscription details below.</p>
                    <div class="quick-actions">
                        <button class="quick-btn" onclick="sendQuickMessage('Show my subscription details')">View subscription</button>
                        <button class="quick-btn" onclick="sendQuickMessage('How many edits do I have left')">Check edit limits</button>
                        <button class="quick-btn" onclick="sendQuickMessage('When is my next billing date')">Next billing date</button>
                    </div>
                </div>
            </div>
        `
    };
    return welcomes[manager] || welcomes.website;
}

function sendQuickMessage(text) {
    document.getElementById('messageInput').value = text;
    sendMessage();
}

function sendMessage() {
    const input = document.getElementById('messageInput');
    const text = input.value.trim();

    if (!text) return;

    // Add user message
    appendMessage(text, 'user');
    saveToHistory(text, 'user');

    // Clear input
    input.value = '';
    input.style.height = 'auto';

    // Show typing indicator
    showTyping();

    // Process message
    setTimeout(() => {
        processMessage(text);
    }, 1000);
}

function appendMessage(content, type, save = true) {
    const container = document.getElementById('messagesContainer');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.innerHTML = `<div class="message-content">${formatMessage(content)}</div>`;
    container.appendChild(messageDiv);

    if (save) {
        saveToHistory(content, type);
    }

    scrollToBottom();
}

function formatMessage(content) {
    // Convert URLs to links, preserve line breaks
    return content
        .replace(/
/g, '<br>')
        .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" style="color: inherit; text-decoration: underline;">$1</a>');
}

function saveToHistory(content, type) {
    const history = getChatHistory();
    if (!history[currentManager]) {
        history[currentManager] = [];
    }
    history[currentManager].push({
        content,
        type,
        timestamp: new Date().toISOString()
    });
    saveChatHistory(history);
}

function showTyping() {
    const indicator = document.getElementById('typingIndicator');
    indicator.classList.remove('hidden');
    scrollToBottom();
}

function hideTyping() {
    document.getElementById('typingIndicator').classList.add('hidden');
}

function scrollToBottom() {
    const container = document.getElementById('messagesContainer');
    container.scrollTop = container.scrollHeight;
}

function processMessage(text) {
    hideTyping();

    const client = getClientData();
    const lowerText = text.toLowerCase();

    // Check for edit limit inquiries
    if (lowerText.includes('edit limit') || lowerText.includes('edits left') || lowerText.includes('how many')) {
        handleEditLimitQuery(client);
        return;
    }

    // Check for subscription/billing inquiries
    if (lowerText.includes('subscription') || lowerText.includes('billing') || lowerText.includes('payment')) {
        handleSubscriptionQuery(client);
        return;
    }

    // Manager-specific processing
    switch (currentManager) {
        case 'website':
            handleWebsiteRequest(text, client);
            break;
        case 'automation':
            handleAutomationRequest(text, client);
            break;
        case 'content':
            handleContentRequest(text);
            break;
        case 'payment':
            handlePaymentQuery(text, client);
            break;
    }
}

function handleEditLimitQuery(client) {
    let response = '';

    if (currentManager === 'website') {
        const remaining = client.websiteEditsLimit - client.websiteEditsUsed;
        response = `You have **${remaining}** website edits remaining this month (resets on ${client.lastReset}).\n\nYour plan includes ${client.websiteEditsLimit} edits per month.`;
    } else if (currentManager === 'automation') {
        const remaining = client.automationEditsLimit - client.automationEditsUsed;
        response = `You have **${remaining}** automation edits remaining this month (resets on ${client.lastReset}).\n\nYour plan includes ${client.automationEditsLimit} edits per month.`;
    } else {
        response = 'Content Creator has unlimited access. Generate as much content as you need!';
    }

    appendMessage(response, 'system');
}

function handleSubscriptionQuery(client) {
    const response = `**Current Plan:** ${client.tier}\n**Status:** ${client.status}\n**Next Reset:** ${client.lastReset}\n\n**Website Edits:** ${client.websiteEditsUsed}/${client.websiteEditsLimit} used\n**Automation Edits:** ${client.automationEditsUsed}/${client.automationEditsLimit} used\n\nContact your admin to upgrade your plan or switch to annual billing (save 20%).`;
    appendMessage(response, 'system');
}

function handleWebsiteRequest(text, client) {
    const remaining = client.websiteEditsLimit - client.websiteEditsUsed;

    if (remaining <= 0) {
        appendMessage(`You've used all your website edits for this month. Your limit resets on ${client.lastReset}.\n\nContact your admin to upgrade your plan for more edits.`, 'system');
        return;
    }

    // Check if it's a new website request
    if (text.toLowerCase().includes('new website') || text.toLowerCase().includes('build')) {
        showPreview({
            type: 'new_website',
            description: 'New website build request',
            details: [
                'Custom design tailored to your brand',
                'Mobile responsive layout',
                'SEO optimization',
                'Contact form integration',
                'Social media links'
            ],
            pricing: 'Calculated at $50 per page',
            nextSteps: 'Please specify number of pages and provide content'
        });
    } else if (text.toLowerCase().includes('edit') || text.toLowerCase().includes('change')) {
        showPreview({
            type: 'edit',
            description: 'Website edit request',
            details: [
                'Review current site structure',
                'Implement requested changes',
                'Preview before going live',
                'Mobile compatibility check'
            ],
            pricing: 'Included in your subscription (1 edit used)',
            nextSteps: 'Please describe the changes you want to make'
        });
    } else {
        appendMessage('I can help you with:\n\n1. **New website build** - Starting at $50/page\n2. **Edit existing site** - Uses 1 monthly edit\n\nWhich would you like to proceed with?', 'system');
    }
}

function handleAutomationRequest(text, client) {
    const remaining = client.automationEditsLimit - client.automationEditsUsed;

    if (remaining <= 0) {
        appendMessage(`You've used all your automation edits for this month. Your limit resets on ${client.lastReset}.\n\nContact your admin to upgrade your plan for more edits.`, 'system');
        return;
    }

    // Show preview of automation
    showPreview({
        type: 'automation',
        description: 'Zapier automation setup',
        details: [
            'Connect your chosen platforms',
            'Configure trigger conditions',
            'Set up action sequences',
            'Test and validate workflow'
        ],
        pricing: 'Setup fee + monthly subscription per automation',
        nextSteps: 'Please complete the requirements form'
    });
}

function handleContentRequest(text) {
    // Generate content based on request
    let response = '';

    if (text.toLowerCase().includes('caption') || text.toLowerCase().includes('instagram')) {
        response = `**5 Instagram Captions for Product Launch:**\n\n1. "The wait is over 🚀 Introducing our game-changing solution. Link in bio!\n\n2. "3 years of development. 1000+ beta testers. 1 mission: to transform how you work. Meet our newest innovation 💡\n\n3. "Tuesday just got better. Our latest release is now live! Tap to shop 👆\n\n4. "We listened. We built. We perfected. Welcome to the future of [your industry] 🌟\n\n5. "Launch day energy ⚡ Who's ready to experience something extraordinary?"`;
    } else if (text.toLowerCase().includes('blog') || text.toLowerCase().includes('idea')) {
        response = `**Blog Post Ideas for SaaS Marketing:**\n\n1. "10 Automation Workflows That Saved Our Clients 20+ Hours/Week"\n\n2. "The Complete Guide to Scaling Your Ecommerce Business in 2026"\n\n3. "Why Your Current Website Is Costing You Customers (And How to Fix It)"\n\n4. "From 0 to 10K: A Viral Marketing Case Study"\n\n5. "The Hidden ROI of Professional Website Management"`;
    } else if (text.toLowerCase().includes('viral') || text.toLowerCase().includes('angle')) {
        response = `**Viral Marketing Angles:**\n\n**Angle 1: Contrarian**\n"Why We Deleted Our Most Profitable Product Line (And Made More Money)"\n\n**Angle 2: Transparency**\n"The Exact Automation Stack That Powers Our $1M Business"\n\n**Angle 3: Speed**\n"How We Built a 6-Figure Sales Funnel in 48 Hours"\n\n**Angle 4: Challenge**\n"Can You Spot What's Wrong With This Website? 90% Get It Wrong"`;
    } else {
        response = 'I can generate:\n\n• **Social media captions** (Instagram, LinkedIn, Twitter)\n• **Blog post ideas** and outlines\n• **Marketing angles** and hooks\n• **Email subject lines**\n• **Ad copy variations**\n\nWhat type of content do you need?';
    }

    appendMessage(response, 'system');
}

function handlePaymentQuery(text, client) {
    const response = `**Subscription Details**\n\n**Plan:** ${client.tier}\n**Status:** ${client.status}\n**Billing Cycle:** Monthly\n**Next Renewal:** ${client.lastReset}\n\n**Current Usage:**\n• Website Edits: ${client.websiteEditsUsed}/${client.websiteEditsLimit}\n• Automation Edits: ${client.automationEditsUsed}/${client.automationEditsLimit}\n\n**Available Actions:**\n• Upgrade to annual billing (save 20%)\n• Change subscription tier\n• View invoice history\n\nContact your admin to make changes to your subscription.`;

    appendMessage(response, 'system');
}

function showPreview(data) {
    pendingAction = data;

    const modal = document.getElementById('previewModal');
    const content = document.getElementById('previewContent');

    let detailsHtml = data.details.map(d => `<li><i class="fas fa-check"></i> ${d}</li>`).join('');

    content.innerHTML = `
        <h4>${data.description}</h4>
        <ul>${detailsHtml}</ul>
        <div class="info-row" style="margin-top: 1rem;">
            <span>Pricing</span>
            <strong>${data.pricing}</strong>
        </div>
        <div class="info-row">
            <span>Next Steps</span>
            <strong>${data.nextSteps}</strong>
        </div>
    `;

    modal.classList.add('active');
}

function handleApproval() {
    closeAllModals();

    const client = getClientData();

    if (pendingAction.type === 'new_website' || pendingAction.type === 'edit') {
        // Increment website edit counter
        client.websiteEditsUsed++;
        saveClientData(client);

        // Update badge
        const remaining = client.websiteEditsLimit - client.websiteEditsUsed;
        document.getElementById('websiteEditBadge').textContent = remaining;

        appendMessage('Request submitted successfully. Your digital team will begin work and update you within 24 hours.', 'system');
        showToast('Success', 'Request submitted successfully', 'success');

        // Report to admin (simulate)
        if (window.reportError) {
            window.reportError({
                managerType: 'Website Manager',
                errorCode: 'NEW_REQUEST',
                clientId: client.id,
                clientName: client.businessName,
                description: `New website ${pendingAction.type} request approved`,
                severity: 'info'
            });
        }
    } else if (pendingAction.type === 'automation') {
        // Show requirements form
        document.getElementById('formModal').classList.add('active');
    }

    pendingAction = null;
}

function handleRejection() {
    closeAllModals();
    appendMessage('Request cancelled. Let me know if you need anything else.', 'system');
    pendingAction = null;
}

function handleRequirementsSubmit(e) {
    e.preventDefault();
    closeAllModals();

    const client = getClientData();
    client.automationEditsUsed++;
    saveClientData(client);

    // Update badge
    const remaining = client.automationEditsLimit - client.automationEditsUsed;
    document.getElementById('automationEditBadge').textContent = remaining;

    appendMessage('Automation update scheduled. Your digital team will configure the workflow and notify you when complete.', 'system');
    showToast('Success', 'Automation update scheduled', 'success');
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
}

// Toast notification (if not already defined)
if (!window.showToast) {
    window.showToast = function(title, message, type = 'info') {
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

        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 5000);
    };
}

// Export functions for HTML onclick handlers
window.sendQuickMessage = sendQuickMessage;
window.handleApproval = handleApproval;
window.handleRejection = handleRejection;
window.handleRequirementsSubmit = handleRequirementsSubmit;
