# APR Backend Production Readiness Checklist

This is the strict execution-order checklist to move safely from demo state to production MongoDB with no known blind spots.

Status key:
- `[ ]` Not started
- `[~]` In progress
- `[x]` Done
- `[BLOCKER]` Must be fixed before migration

## 1) Non-Negotiable Blockers (Fix First)
- `[BLOCKER]` Backend is still wired to demo auth route (`auth-demo`) and DB connect is disabled.
  - Files: `Apr-backend/server.js`
- `[BLOCKER]` Hardcoded/fallback auth secrets and demo credentials exist.
  - Files: `Apr-backend/routes/auth-demo.js`, `Apr-admin/src/pages/Login.js`
- `[BLOCKER]` Unprotected auth endpoints rely on `req.user` without `auth` middleware.
  - Files: `Apr-backend/routes/auth.js` (`/me`, `/update-profile`, `/logout`)
- `[BLOCKER]` User PII exposure risk: any authenticated user can fetch any user by ID.
  - Files: `Apr-backend/routes/users.js` (`GET /:id`)
- `[BLOCKER]` Upload delete endpoint needs strict filename/path sanitization.
  - Files: `Apr-backend/routes/upload.js`
- `[BLOCKER]` Password policy mismatch (frontend + validator allow 6 chars; schema requires 10).
  - Files: `Apr-backend/models/User.js`, `Apr-backend/middleware/validation.js`, `Apr-app/screens/Auth/RegisterScreen.js`, `Apr-app/screens/Auth/LoginScreen.js`
- `[BLOCKER]` Request validators are defined but not applied on create routes.
  - Files: `Apr-backend/routes/jerseys.js`, `Apr-backend/routes/orders.js`, `Apr-backend/middleware/validation.js`
- `[BLOCKER]` Admin UI contracts do not match backend enums/shape for orders/payments.
  - Files: `Apr-admin/src/pages/ManageOrders.js`, `Apr-admin/src/pages/ManagePayments.js`, `Apr-backend/models/Order.js`

## 2) Target Architecture Decision (Freeze Before Coding)
- `[ ]` Decide auth model:
  - Access token only (current) vs access + refresh token rotation.
  - Session revocation strategy (required for admin panel).
- `[ ]` Decide order policy:
  - Registered-only checkout vs guest checkout support.
  - If guest allowed, relax `Order.customer.userId` requirement and add anti-fraud controls.
- `[ ]` Decide single source of truth for roles:
  - Keep both `role` and `roles[]` temporarily for migration, but define long-term deprecation plan for legacy `role`.

## 3) Final Data Domain Coverage (What Must Exist in DB)
Existing strong coverage (already modeled):
- Users/Auth: `User`, `Role`
- Shop: `Jersey`, `ProductCategory`, `InventoryItem`, `Coupon`, `Order`, `PaymentProvider`, `PaymentTransaction`
- Matches: `Competition`, `Match`, `MatchEvent`
- Club: `Player`, `Staff`, `Transfer`, `Trophy`, `Facility`, `HistoryEntry`, `Sponsor`, `MediaAsset`
- Content/Settings: `Campaign`, `NewsArticle`, `FanPulseMetric`, `AppSetting`, `NotificationTemplate`, `Language`, `Theme`, `PrivacyPolicy`, `HelpArticle`, `ContactChannel`, `OnboardingStep`

Missing entities for full app/backend parity:
- `[ ]` `ContactMessage` (from mobile Contact Us form).
- `[ ]` `UserPreference` (theme/language/notifications per user).
- `[ ]` `Favorite`/`Wishlist` (saved products).
- `[ ]` `AuthSession` + `AuthAuditLog` (token/session revocation + security trail).
- `[ ]` Optional: `MatchStat` (if detailed results metrics need queryable structure: possession, shots, cards).

## 4) Schema Contract Hardening Checklist
- `[ ]` Standardize password rule (recommend min 10 + complexity) across:
  - mobile validation
  - backend request validation
  - Mongoose schema
- `[ ]` Enforce consistent enums across admin UI and backend:
  - Order status (`Pending|Confirmed|Processing|Shipped|Delivered|Cancelled|Refunded`)
  - Payment method (`MTN|Airtel|Card|BankTransfer|Cash`)
  - Payment transaction status (`Pending|Successful|Failed|Refunded`)
- `[ ]` Normalize address model in all clients:
  - Use `province`, `district`, `fullAddress`
  - Avoid free-text `location` shortcuts for persisted writes
- `[ ]` Ensure every write endpoint uses:
  - `runValidators: true` for updates
  - explicit allowed field whitelist
  - ownership/role checks
- `[ ]` Add schema-level anti-abuse constraints:
  - max array lengths where practical (tags/features/images)
  - strict regex + length on slugs/codes/transaction IDs

## 5) Endpoint Contract Matrix (Implement in this Order)
Order here is intentional to reduce integration risk.

### Phase A: Auth + Identity (must be stable before anything else)
- `[ ]` `POST /api/auth/register`
- `[ ]` `POST /api/auth/login`
- `[ ]` `POST /api/auth/forgot-password`
- `[ ]` `POST /api/auth/reset-password`
- `[ ]` `GET /api/auth/me` (protected)
- `[ ]` `PUT /api/auth/update-profile` (protected, ownership only)
- `[ ]` `POST /api/auth/logout` (protected + revoke session if using sessions)

### Phase B: User/RBAC Admin
- `[ ]` `GET /api/users` (admin only)
- `[ ]` `GET /api/users/:id` (admin or self only)
- `[ ]` `PUT /api/users/:id` (admin only, strict field whitelist)
- `[ ]` `DELETE /api/users/:id` (admin only, soft-delete preferred)
- `[ ]` Add CRUD routes for roles/permissions

### Phase C: Shop Core
- `[ ]` Jerseys CRUD
- `[ ]` Categories CRUD
- `[ ]` Inventory CRUD + stock reservation release rules
- `[ ]` Coupons CRUD + applicability checks
- `[ ]` Orders CRUD/status/payment/sms
- `[ ]` Payment providers CRUD
- `[ ]` Payment transactions read/reporting endpoints

### Phase D: Matches + Club + Content + Settings
- `[ ]` Competitions/fixtures/results/live endpoints
- `[ ]` Match events endpoints
- `[ ]` Players/staff/transfers/trophies/facilities/history/sponsors/media endpoints
- `[ ]` Campaign/news/fan pulse endpoints
- `[ ]` Settings endpoints (app, notifications, language, theme, privacy, help, contact, onboarding)

### Phase E: Missing Domain Endpoints
- `[ ]` Contact messages submit/list/respond
- `[ ]` User preferences get/update
- `[ ]` Favorites get/add/remove
- `[ ]` Session/audit admin endpoints

## 6) Security Controls Checklist
- `[ ]` Remove all demo credentials and fallback secrets.
- `[ ]` Reject server startup if `JWT_SECRET` or `MONGODB_URI` missing.
- `[ ]` Use strict CORS allowlist by environment (no broad default in production).
- `[ ]` Add route-level auth/permission middleware consistently.
- `[ ]` Add request validation middleware on all mutating routes.
- `[ ]` Add brute-force protection on login and password reset.
- `[ ]` Store mobile token in secure storage (not plain async storage for production).
- `[ ]` Sanitize filename input on upload delete route.
- `[ ]` Add audit logs for admin/security actions.

## 7) Data Migration Plan (Dry-Run First)
- `[ ]` Freeze schema version (`v1.0-prod` tag in repo).
- `[ ]` Build deterministic seeders for roles, admin user, settings, catalogs.
- `[ ]` Dry-run migration in staging DB from mock/static data.
- `[ ]` Validate indexes creation time and unique conflicts.
- `[ ]` Resolve duplicate/conflicting records before prod migration.
- `[ ]` Run post-migration reconciliation report:
  - counts by collection
  - required field completeness
  - enum violations
  - orphan references

## 8) Test Gates (Must Pass Before Real DB Cutover)
- `[ ]` Unit tests for schema validators/middleware.
- `[ ]` Integration tests for all auth/order/payment critical paths.
- `[ ]` Authorization tests (admin vs non-admin vs owner).
- `[ ]` Negative tests for invalid payloads and enum mismatches.
- `[ ]` Upload security tests (invalid extension/path traversal attempts).
- `[ ]` Performance tests on key list endpoints with pagination + filters.

## 9) Go/No-Go Production Gate
All items below must be true to migrate:
- `[ ]` All `BLOCKER` issues resolved.
- `[ ]` All critical endpoints protected and validated.
- `[ ]` All client contracts aligned with backend schemas/enums.
- `[ ]` Test suite green for auth/order/payment/security.
- `[ ]` Staging migration completed with reconciliation report approved.
- `[ ]` Backups + rollback plan documented and tested.

If any item is false, decision = **NO-GO**.

## 10) Current Confidence Snapshot
Current state: **NO-GO for production migration**.

Reason summary:
- Demo auth is still active.
- Critical security and contract mismatches remain.
- Large parts of admin/mobile are still mock/static and not yet endpoint-backed.

When Sections 1 through 9 are complete, state changes to: **GO**.
