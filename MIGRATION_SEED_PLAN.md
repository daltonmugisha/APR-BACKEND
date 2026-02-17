# Migration & Seed Plan (No Live DB Actions Yet)

This is a safe, review-first plan. No live DB connection or collection creation will happen until approval.

## Phase 0: Pre-flight (review)
1) Approve schema review document.
2) Confirm scope for each collection (what is truly needed).
3) Confirm unique constraints and enums (to avoid conflicts with existing data).

## Phase 1: Dry-run checks (local-only)
1) Generate a list of planned indexes per model.
2) Validate that all unique indexes match expected uniqueness rules.
3) Prepare a compatibility report for existing data (if any).

## Phase 2: Migration scripts (still offline)
1) Create an index creation script (idempotent).
2) Create seed scripts for:
   - Admin roles and permissions
   - Default settings
   - Default languages
   - Default notification templates
   - Default competitions (if needed)
3) Add rollback notes (manual): how to drop indexes or delete seed docs if needed.

## Phase 3: Controlled execution (later, with approval)
1) Backup database before any change.
2) Run index creation scripts.
3) Run seed scripts with logging.
4) Verify index status and document counts.

## Phase 4: Post-migration verification
1) Run read-only queries to ensure data shape is valid.
2) Verify auth/RBAC against seeded roles.
3) Confirm no duplicate key errors on initial writes.

## Seed data (proposed)
- Roles:
  - Super Admin (Full Access)
  - Shop Admin (Orders, Products, Inventory)
  - Content Admin (Campaigns, News, Media)
  - Match Admin (Fixtures, Results, Live)
- App settings:
  - app_name, support_email, default_language, timezone
- Languages:
  - en, fr, rw
- Notification templates:
  - Order Confirmation, Match Reminder, Password Reset

## Safety constraints
- All scripts are idempotent.
- All writes require explicit admin approval.
- No credentials stored in code; connection uses env only.
