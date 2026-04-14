# GrowthLinks Business Management Platform

## Overview
A professional business management platform where clients access a digital team through a chat interface. Built with HTML5, CSS3, and vanilla JavaScript.

## Features

### Authentication
- Secure login system for Admin and Client roles
- Email verification for client invites
- Role-based access control

### Admin Dashboard
- View all registered clients with detailed information
- Manage subscription tiers (Starter, Growth, Scale)
- Track edit usage (Website & Automation)
- Error reporting and system health monitoring
- Client invite system with email integration

### Client Dashboard
- **Website Manager**: Request new websites ($50/page) or edits (monthly limits)
- **Automation Manager**: Create Zapier automations with setup fees
- **Content Creator**: Unlimited content generation (ideas, captions, marketing angles)
- **Payment Manager**: View subscription details and billing cycle

### Chat System
- Manager-specific chat interfaces
- Message history persistence
- Quick action buttons
- Typing indicators
- Toast notifications

### Error Reporting
- Automatic error detection and logging
- Admin notification system
- Severity levels (Urgent, Warning)
- Resolution tracking

## File Structure
```
growthlinks-platform/
├── index.html          # Login page
├── admin.html          # Admin dashboard
├── client.html         # Client dashboard
├── css/
│   └── main.css        # Complete stylesheet
└── js/
    ├── auth.js         # Authentication logic
    ├── admin.js        # Admin dashboard functionality
    └── client.js       # Client dashboard with chat system
```

## Demo Credentials

### Admin
- Email: admin@growthlinks.com
- Password: admin123

### Client
- Email: client@acme.com
- Password: client123

## Technical Specifications

### Edit Limits (per month)
- Default: 1 edit
- Ecommerce/SaaS/Agency: 3 edits
- Resets on billing cycle date

### Pricing
- Website: $50 per page
- Automation: Setup fee + monthly subscription
- Content: Included in subscription

### Browser Support
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Getting Started
1. Open `index.html` in a modern web browser
2. Login with demo credentials
3. Explore Admin or Client dashboards

## Data Storage
All data is stored in browser localStorage for demo purposes. In production, this would be replaced with a secure backend API.

## Design System
- **Colors**: Primary indigo (#4f46e5), semantic colors for success/warning/danger
- **Typography**: Inter font family
- **Spacing**: 4px base grid system
- **Shadows**: Layered shadow system for depth
- **Responsive**: Mobile-first approach with breakpoints at 1024px and 640px

## Security Notes
This is a frontend demo. Production implementation requires:
- HTTPS encryption
- Secure authentication (JWT/OAuth)
- Server-side validation
- PCI DSS compliance for payments
- XSS/CSRF protection
