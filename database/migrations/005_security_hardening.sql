-- ============================================================================
-- TankSathi Phase 2 Migration 005: Security Hardening & Index Optimization
-- ============================================================================
-- 
-- This migration addresses security findings from the second-pass validation.
-- It must be executed AFTER migrations 001–004 have been applied to the live
-- Supabase project (sdjxntnusjetqiuxgtjx).
-- 
-- CAUTION: 
--   - Do not run this migration blindly against a fresh database.
--   - This migration assumes the 10 core tables and existing triggers/functions
--     from migrations 001–004 already exist.
--   - Review each statement below before executing against production.
-- 
-- ----------------------------------------------------------------------------
-- RV-001: Secure public.set_updated_at() with explicit search_path
-- ----------------------------------------------------------------------------
-- Issue: The set_updated_at() trigger function (migration 001) has no explicit
-- SET search_path = public. While triggers on public.profiles typically resolve
-- public.schema references correctly, the lack of an explicit search_path setting
-- is a security concern if the function is ever invoked in a different context.
--
-- Fix: Re-create the function with SET search_path = public as the first statement
-- in the function body. This ensures the function always runs with 'public' as
-- the search path, regardless of the calling session's search_path setting.
--
-- Regression risk: Very Low. We are only adding one line (SET search_path = public;)
-- at the top of the function body. The trigger behavior (NEW.updated_at = NOW())
-- is preserved exactly.
--
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- RV-005: Add index on bookings.provider_service_id FK
-- ----------------------------------------------------------------------------
-- Issue: The bookings table has a foreign key provider_service_id REFERENCES
-- public.provider_services(id) ON DELETE RESTRICT, but no supporting index
-- exists. Queries that join bookings with provider_services (e.g., fetching
-- provider service details for a booking, or filtering bookings by provider
-- service) will cause sequential table scans on the provider_services table.
--
-- Fix: Create an index IF NOT EXISTS on public.bookings(provider_service_id).
-- Using IF NOT EXISTS ensures this migration is idempotent — if the index
-- already exists (from a previous partial run or manual creation), no error
-- is thrown and the existing index is preserved.
--
-- The index name idx_bookings_provider_service_id follows the project's
-- naming convention: idx_<table>_<column(s)>.
--
-- Regression risk: Very Low. Creating an index only adds a data structure;
-- it does not modify any existing data or schema. The only side effect is
-- slightly slower INSERT operations on bookings (negligible for this use case)
-- and slightly larger storage usage (minimal for this index size).
--
CREATE INDEX IF NOT EXISTS idx_bookings_provider_service_id
  ON public.bookings(provider_service_id);

-- ----------------------------------------------------------------------------
-- RV-006: Add index on bookings.address_id FK
-- ----------------------------------------------------------------------------
-- Issue: The bookings table has a foreign key address_id REFERENCES
-- public.addresses(id) ON DELETE RESTRICT, but no supporting index exists.
-- Queries that join bookings with addresses (e.g., fetching address details
-- for a booking, or filtering bookings by address) will cause sequential table
-- scans on the addresses table.
--
-- Fix: Create an index IF NOT EXISTS on public.bookings(address_id).
-- Using IF NOT EXISTS ensures idempotency as with RV-005.
--
-- The index name idx_bookings_address_id follows the project's naming convention.
--
-- Regression risk: Very Low. Same as RV-005 — only adds an index, no data
-- modification, negligible impact on INSERT performance.
--
CREATE INDEX IF NOT EXISTS idx_bookings_address_id
  ON public.bookings(address_id);

-- ----------------------------------------------------------------------------
-- RV-002: DOCUMENTATION — public_providers view column exposure
-- ----------------------------------------------------------------------------
-- NOTE: Per the user's conditions, we DO NOT modify the public_providers view
-- or its GRANT permissions in this migration. The view continues to grant
-- SELECT to anon, authenticated as intended for anonymous provider discovery.
--
-- Documented column exposure from public.providers view (defined in migration 003):
--   - p.id                         : UUID — provider's auth user ID
--   - p.full_name                  : TEXT — provider's full name
--   - p.business_name              : TEXT — provider's business/company name
--   - p.avatar_url                 : TEXT — URL to provider's avatar image
--   - p.provider_verification_status: TEXT — verification status
--     (values: not_applicable, pending, approved, rejected)
--   - p.created_at                 : TIMESTAMPTZ — when the provider account was created
--
-- Confirmed NOT exposed (not in the view SELECT):
--   - p.email                      : NOT included (private contact detail)
--   - p.phone                      : NOT included (private contact detail)
--   - p.role                       : NOT included
--   - p.account_status             : NOT included
--   - Auth-related metadata        : NOT included
--
-- This view exposes provider identification and verification status but excludes
-- direct contact details (email, phone). For a service marketplace, showing
-- provider names, business names, and approval status to anonymous visitors is
-- the intended design pattern, enabling customers to discover and evaluate
-- providers before logging in.
--
-- ----------------------------------------------------------------------------
-- END OF MIGRATION 005
-- ============================================================================

-- Verification hints (run after applying this migration):
--   1. Verify the function has search_path:
--      SELECT pg_get_functiondef(oid) FROM pg_proc WHERE proname = 'set_updated_at';
--      The def should contain "SET search_path = public;" as the first statement.
--
--   2. Verify the new indexes exist:
--      SELECT indexname FROM pg_indexes WHERE tablename = 'bookings'
--        AND indexname LIKE 'idx_bookings_provider_service_id'
--        OR indexname LIKE 'idx_bookings_address_id';
--
--   3. Confirm no duplicate indexes were created (IF NOT EXISTS handling):
--      The above queries should return exactly 2 new rows (or already-existing
--      rows if indexes were manually created before).