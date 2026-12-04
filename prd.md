# PRODUCT REQUIREMENTS DOCUMENT (PRD)
# TankSathi
### Water Tank Cleaning & Septic Tank Maintenance Platform

**Version:** 1.0  
**Product Type:** Web Application  
**Initial Market:** Biratnagar, Nepal  
**Project Status:** Development Planning  
**Frontend:** React.js + Vite  
**Backend:** Node.js + Express.js  
**Database:** Supabase PostgreSQL  
**Authentication:** Supabase Auth  
**Payment Gateway:** eSewa  
**UI Design:** Google Stitch  
**Development Agent:** Google Antigravity

---

# 1. Product Overview

## 1.1 Product Description

TankSathi is a digital service-booking and maintenance-management platform that connects households, hotels, hostels, schools, and businesses with local water tank cleaning and septic tank maintenance service providers.

The platform simplifies the process of discovering services, requesting bookings, coordinating service providers, making payments, and maintaining service records.

TankSathi aims to make essential building maintenance more accessible, organized, transparent, and reliable.

## 1.2 Problem Statement

Many households and commercial buildings struggle to manage regular water tank cleaning and septic tank maintenance.

Common problems include:

- Difficulty finding reliable service providers.
- Unclear service pricing.
- Lack of organized booking systems.
- Difficulty coordinating service dates.
- No centralized maintenance history.
- Forgetting when the next maintenance service is required.
- Lack of transparency regarding booking and payment status.

Traditional service discovery often depends on phone calls, personal contacts, or informal recommendations.

TankSathi will provide a centralized digital platform to address these problems.

## 1.3 Product Vision

To become a trusted maintenance-service platform that helps people manage essential building maintenance through verified local service providers and organized digital booking systems.

---

# 2. Product Objectives

The primary objectives are:

1. Allow customers to discover and book maintenance services online.
2. Provide service providers with a structured booking-management system.
3. Enable secure customer authentication and role-based access.
4. Integrate eSewa for online payments.
5. Maintain complete booking and payment records.
6. Provide maintenance reminders for recurring services.
7. Give administrators control over platform operations.
8. Build a scalable architecture that supports additional cities and services in the future.

---

# 3. Target Users

## 3.1 Customer

Potential customers include:

- Individual households.
- Hotels and restaurants.
- Hostels and educational institutions.
- Office buildings.
- Commercial property owners.

Customer needs:

- Find appropriate maintenance services.
- View service information and pricing.
- Book services online.
- Track booking status.
- Make digital payments.
- Access previous service records.
- Receive maintenance reminders.

## 3.2 Service Provider

Local maintenance professionals and service businesses.

Provider needs:

- Create a professional account.
- Register available services.
- Manage service requests.
- Accept or reject bookings.
- Update booking progress.
- Track completed jobs.
- View earnings and payment information.

## 3.3 Administrator

The administrator manages the overall platform.

Admin responsibilities:

- Manage customer accounts.
- Review and approve service providers.
- Manage service categories.
- Monitor bookings.
- Review payment records.
- Handle complaints and disputes.
- Monitor platform activity.

---

# 4. User Roles and Permissions

The application must implement three primary roles.

| Feature | Customer | Provider | Admin |
|---|---|---|---|
| Register/Login | Yes | Yes | Controlled |
| View services | Yes | Yes | Yes |
| Create bookings | Yes | No | Yes |
| Manage bookings | Own bookings | Assigned bookings | All |
| Manage services | No | Own services | All |
| Manage profiles | Own | Own | Authorized |
| View payments | Own | Relevant records | All |
| Approve providers | No | No | Yes |
| Manage users | No | No | Yes |
| Platform analytics | No | Own performance | Yes |

Role permissions must be enforced on the backend and database policies, not merely by hiding frontend buttons.

---

# 5. Functional Requirements

## 5.1 Authentication and User Management

The application must provide:

- Customer registration.
- Service provider registration.
- Email and password login.
- Email verification.
- Logout.
- Forgot-password functionality.
- Password reset.
- Persistent login sessions.
- User profile management.
- Role-based dashboard redirection.

### Authentication Workflow

1. User opens the registration page.
2. User enters required information.
3. Supabase Auth creates the account.
4. A corresponding profile record is created.
5. Email verification is completed.
6. The user logs in.
7. The application loads the correct dashboard according to the user's authorized role.

Admin accounts must be created through a controlled administrative process. Public registration must never allow users to assign themselves the admin role.

## 5.2 Customer Dashboard

The customer dashboard must contain:

- Welcome section.
- Quick service-booking button.
- Available service categories.
- Upcoming bookings.
- Recent booking history.
- Booking status.
- Maintenance reminders.
- Payment history.
- Profile settings.

## 5.3 Service Management

Initial service categories:

### Water Tank Cleaning

Customers can request cleaning services for residential and commercial water storage tanks.

Information displayed:

- Service description.
- Supported tank types.
- Estimated pricing or quotation status.
- Available providers.
- Service availability.

### Septic Tank Maintenance

Customers can request septic tank maintenance services.

Information displayed:

- Service description.
- Service coverage area.
- Provider information.
- Estimated pricing or quotation status.
- Booking availability.

Pricing must be configurable by administrators or providers according to approved business rules. Do not hardcode unverified prices.

## 5.4 Booking Management

Customers must be able to:

- Select a service.
- Select an available provider or request assignment.
- Enter their service address.
- Select a preferred date.
- Select a preferred time.
- Add service instructions.
- Review booking details.
- Submit a booking request.

### Booking Statuses

- Pending
- Accepted
- Rejected
- Confirmed
- In Progress
- Completed
- Cancelled

The system must record status changes with timestamps and the responsible user.

### Booking Workflow

Customer creates booking → Provider receives request → Provider accepts/rejects → Customer receives status update → Provider performs service → Provider marks service completed → Customer confirms completion.

## 5.5 Service Provider Dashboard

The provider dashboard must contain:

- Provider profile.
- Verification status.
- Registered services.
- Incoming booking requests.
- Accepted bookings.
- Rejected bookings.
- Completed bookings.
- Booking details.
- Service management.
- Basic earnings summary.

Providers must only access their own service and assigned booking information.

Providers must not be able to modify payment verification records.

## 5.6 Admin Dashboard

The admin dashboard must provide:

### User Management
- View registered customers.
- View registered providers.
- Suspend or reactivate accounts.

### Provider Management
- Review provider registration.
- Approve or reject provider applications.
- View verification documents.
- Manage provider status.

### Service Management
- Create service categories.
- Update descriptions.
- Configure pricing rules.
- Enable or disable services.

### Booking Management
- View all bookings.
- Search and filter bookings.
- Review booking details.
- Handle cancellations and disputes.

### Payment Management
- View payment records.
- Review transaction references.
- Monitor pending, successful and failed payments.

### Analytics
- Total registered customers.
- Total active providers.
- Total bookings.
- Completed bookings.
- Booking cancellation rate.
- Total verified payment amount.

---

# 6. Payment Integration

## 6.1 Payment Gateway

The application will integrate eSewa ePay.

Payment processing must happen through the backend.

## 6.2 Payment Workflow

1. Customer submits a booking.
2. Backend validates the booking and calculates the payable amount.
3. Backend creates a pending payment record.
4. Customer selects eSewa.
5. Backend generates the required payment signature.
6. Customer is redirected to the eSewa payment page.
7. eSewa returns the payment response.
8. Backend verifies the response signature.
9. Backend performs transaction-status verification as required by the current eSewa documentation.
10. Payment status is updated only after successful verification.
11. Customer sees the updated payment status.

### Payment Statuses

- Pending
- Initiated
- Completed
- Failed
- Refunded

The system must prevent duplicate payment processing and duplicate transaction records.

Never trust frontend payment success messages or redirect parameters as proof of payment.

The eSewa secret key must only exist in backend environment variables.

---

# 7. Maintenance Reminder System

Customers should be able to access their previous maintenance records.

The platform should support:

- Last service date.
- Service type.
- Service completion status.
- Next recommended maintenance date.
- Reminder notifications.

Reminder intervals should be configurable and should not be presented as medical or regulatory recommendations. Customers should be able to adjust or disable reminders.

---

# 8. User Interface Requirements

## 8.1 Design Direction

TankSathi should have a professional, clean, trustworthy and modern interface.

Visual direction:

- Primary colors: Deep Navy and Teal.
- Background: White and light neutral shades.
- Typography: Modern, readable sans-serif.
- Cards: Rounded corners with subtle shadows.
- Buttons: Clear and accessible.
- Icons: Lucide React.
- Layout: Responsive desktop, tablet and mobile.

Avoid excessive animations, unnecessary gradients, crowded dashboards and generic template aesthetics.

## 8.2 Required Screens

### Public Pages
1. Landing Page
2. About TankSathi
3. Service Listing
4. Service Details
5. Contact Page

### Authentication Pages
6. Login
7. Customer Registration
8. Provider Registration
9. Forgot Password
10. Reset Password

### Customer Pages
11. Customer Dashboard
12. Booking Form
13. Booking Confirmation
14. Booking Details
15. Booking History
16. Payment History
17. Maintenance Records
18. Profile Settings

### Provider Pages
19. Provider Dashboard
20. Incoming Requests
21. Booking Management
22. Service Management
23. Provider Profile
24. Earnings Overview

### Admin Pages
25. Admin Dashboard
26. User Management
27. Provider Verification
28. Service Management
29. Booking Management
30. Payment Management
31. Reports and Analytics

---

# 9. Technical Architecture

## 9.1 Frontend

Technology:

- React.js
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Axios or Fetch API
- Lucide React

Responsibilities:

- Render application interfaces.
- Handle navigation.
- Manage user interactions.
- Display booking and payment information.
- Communicate with Express APIs.
- Manage authenticated sessions.

## 9.2 Backend

Technology:

- Node.js
- Express.js
- JavaScript
- Supabase JavaScript SDK
- Zod for request validation

Responsibilities:

- Provide REST APIs.
- Verify authenticated user tokens.
- Enforce role permissions.
- Manage booking operations.
- Validate service and pricing data.
- Process eSewa payment requests.
- Verify payment transactions.
- Handle administrative operations.

## 9.3 Database

Database: Supabase PostgreSQL.

Required tables:

| Table | Purpose |
|---|---|
| profiles | User information and authorized roles |
| addresses | Customer service locations |
| services | Service categories and details |
| provider_services | Services offered by providers |
| bookings | Customer booking information |
| booking_status_history | Booking status audit history |
| payments | Payment transactions |
| reviews | Customer feedback |
| service_reminders | Maintenance reminders |
| provider_documents | Provider verification documents |

Every exposed application table must have Row Level Security enabled and appropriate policies.

Authorization data must not depend on user-editable profile metadata. Privileged role assignment must use a trusted backend or administrative workflow.

## 9.4 API Structure

Base URL:

`/api/v1`

### Authentication
- GET `/auth/me`
- POST `/auth/verify-role` (authorization verification, not role assignment)

Authentication signup, login and password reset will primarily use Supabase Auth.

### Profiles
- GET `/profiles/me`
- PUT `/profiles/me`

### Services
- GET `/services`
- GET `/services/:id`
- POST `/services` (authorized provider/admin)
- PUT `/services/:id` (authorized owner/admin)

### Bookings
- POST `/bookings`
- GET `/bookings`
- GET `/bookings/:id`
- PATCH `/bookings/:id/status`
- POST `/bookings/:id/confirm-completion`

### Providers
- GET `/providers`
- GET `/providers/:id`
- POST `/providers/apply`

### Payments
- POST `/payments/esewa/initiate`
- GET `/payments/:id/status`
- POST `/payments/esewa/verify`

### Admin
- GET `/admin/dashboard`
- GET `/admin/users`
- GET `/admin/bookings`
- GET `/admin/payments`
- PATCH `/admin/providers/:id/verification`

All protected endpoints must verify the user's access token and permissions.

---

# 10. Project Folder Structure

```text
tanksathi/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── services/
│   │   ├── routes/
│   │   └── lib/
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── utils/
│   │   └── server.js
│   └── package.json
│
├── database/
│   ├── schema.sql
│   └── migrations/
│
├── docs/
│   ├── PRD.md
│   └── API.md
│
├── .gitignore
└── README.md
```

---

# 11. Security Requirements

Security is a core requirement.

- Use Supabase Auth for authentication.
- Verify JWTs on protected backend routes.
- Enforce role-based authorization.
- Enable RLS on exposed database tables.
- Prevent users from accessing other users' private records.
- Validate all incoming API requests.
- Sanitize and validate user-controlled inputs.
- Store secrets in environment variables.
- Never expose Supabase service-role keys in the frontend.
- Never expose eSewa secret keys in the frontend.
- Verify payment responses on the backend.
- Use rate limiting on sensitive endpoints.
- Maintain audit records for important administrative actions.
- Restrict access to provider verification documents.

---

# 12. Non-Functional Requirements

## Performance
- Fast page loading.
- Optimized images.
- Efficient database queries.
- Pagination for large lists.
- Avoid unnecessary API calls.

## Reliability
- Proper API error handling.
- Consistent booking status transitions.
- Payment idempotency.
- Reliable transaction records.

## Usability
- Simple booking workflow.
- Clear status messages.
- Mobile-first responsive design.
- Accessible form controls.

## Scalability
- Modular frontend and backend.
- Reusable components.
- Versioned API routes.
- Database design suitable for multiple cities.

---

# 13. MVP Scope

The first release must prioritize the following:

1. Customer registration and login.
2. Provider registration and approval.
3. Role-based dashboards.
4. Service listing.
5. Booking creation.
6. Provider booking acceptance.
7. Booking status updates.
8. eSewa sandbox payment.
9. Payment verification.
10. Booking history.
11. Basic admin dashboard.
12. Responsive design.

Features such as real-time GPS tracking, mobile applications, advanced analytics, automated dispatch, AI recommendations and live chat are outside the initial MVP scope.

---

# 14. Acceptance Criteria

The MVP will be considered functionally complete when:

- A customer can register and log in.
- A provider can register and submit an application.
- An administrator can approve a provider.
- Customers can view available services.
- Customers can create bookings.
- Providers can accept or reject their assigned requests.
- Booking statuses update correctly.
- Customers can initiate an eSewa sandbox payment.
- The backend verifies payment results before marking payment successful.
- Users cannot access unauthorized records.
- Admin can monitor users, providers, bookings and payments.
- The application works on desktop and mobile.
- Critical workflows pass end-to-end tests.

---

# 15. Development Workflow

The project will be developed in the following sequence:

**Phase 1 — Planning**
- Finalize product requirements.
- Establish project architecture.
- Create GitHub repository.

**Phase 2 — UI/UX**
- Generate design system using Google Stitch.
- Create all primary screens.
- Review and refine designs.

**Phase 3 — Frontend**
- Set up React and Vite.
- Implement reusable components.
- Build public and role-specific pages.

**Phase 4 — Backend**
- Set up Node.js and Express.
- Implement REST APIs.
- Add validation and middleware.

**Phase 5 — Database and Authentication**
- Configure Supabase.
- Create database schema.
- Implement authentication.
- Configure RLS.

**Phase 6 — Core Integration**
- Connect frontend to backend.
- Implement booking workflows.
- Integrate provider management.

**Phase 7 — Payments**
- Integrate eSewa sandbox.
- Verify transactions.
- Test payment failure and success cases.

**Phase 8 — Quality Assurance**
- Test all roles.
- Test permissions.
- Test booking and payment workflows.
- Fix bugs and improve responsiveness.

**Phase 9 — Deployment**
- Deploy frontend.
- Deploy backend.
- Configure production environment variables.
- Conduct final production checks.

---

# 16. Product Success Metrics

Initial pilot metrics to measure:

- Number of registered customers.
- Number of approved providers.
- Number of booking requests.
- Booking acceptance rate.
- Booking completion rate.
- Payment success rate.
- Customer repeat-booking rate.
- Customer satisfaction.
- Time taken to fulfill a booking.

These metrics should be measured during the initial pilot rather than assumed in advance.

---

# 17. Future Roadmap

Potential future features:

- Multi-city service expansion.
- Provider ratings and reviews.
- Automated maintenance reminders.
- SMS and email notifications.
- Additional payment methods.
- Business maintenance subscriptions.
- Provider performance analytics.
- Customer support and dispute management.
- Mobile application.

---

# 18. Final Product Definition

TankSathi is not simply a service-listing website.

It is a maintenance-service coordination platform that connects customers with local service providers and manages the complete service lifecycle — from discovery and booking to service completion, payment and future maintenance records.

**Core Product Principle:**

Make essential building maintenance easier to find, book, track and manage.

**End of PRD — Version 1.0**
