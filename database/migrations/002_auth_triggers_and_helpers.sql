-- ============================================================================
-- TankSathi Phase 2 Migration 002: Auth Profile Triggers, RBAC Helpers & Guards
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Authorization helper: checks if the current authenticated user is an active admin
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND account_status = 'active'
  );
$$;

-- ----------------------------------------------------------------------------
-- Helper: checks whether a provider account is active and admin-approved
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_approved_active_provider(p_provider_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = p_provider_id
      AND role = 'provider'
      AND account_status = 'active'
      AND provider_verification_status = 'approved'
  );
$$;

-- ----------------------------------------------------------------------------
-- Auth trigger: automatically creates profile when auth.users row is created.
-- Public signups default to 'customer'; 'provider' starts as 'pending'.
-- Self-assignment of 'admin' is strictly blocked.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  requested_role TEXT;
  assigned_role TEXT;
  assigned_verification_status TEXT;
  resolved_full_name TEXT;
BEGIN
  requested_role := LOWER(COALESCE(NEW.raw_user_meta_data ->> 'requested_role', 'customer'));

  IF requested_role = 'provider' THEN
    assigned_role := 'provider';
    assigned_verification_status := 'pending';
  ELSE
    -- Any other requested value (including 'admin') is forced to 'customer'
    assigned_role := 'customer';
    assigned_verification_status := 'not_applicable';
  END IF;

  resolved_full_name := NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'full_name', '')), '');
  IF resolved_full_name IS NULL THEN
    resolved_full_name := SPLIT_PART(COALESCE(NEW.email, 'User'), '@', 1);
  END IF;

  INSERT INTO public.profiles (
    id,
    full_name,
    email,
    phone,
    role,
    business_name,
    account_status,
    provider_verification_status
  )
  VALUES (
    NEW.id,
    resolved_full_name,
    COALESCE(NEW.email, ''),
    NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'phone', '')), ''),
    assigned_role,
    CASE
      WHEN assigned_role = 'provider'
      THEN NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'business_name', '')), '')
      ELSE NULL
    END,
    'active',
    assigned_verification_status
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- Prevent non-admin users from escalating role, account_status, or verification
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.guard_profile_privileged_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Allow trusted SQL / service_role sessions (auth.uid() IS NULL) or verified admins
  IF auth.uid() IS NULL OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF NEW.role IS DISTINCT FROM OLD.role THEN
    RAISE EXCEPTION 'Only administrators can change account roles' USING ERRCODE = '42501';
  END IF;

  IF NEW.account_status IS DISTINCT FROM OLD.account_status THEN
    RAISE EXCEPTION 'Only administrators can change account status' USING ERRCODE = '42501';
  END IF;

  IF NEW.provider_verification_status IS DISTINCT FROM OLD.provider_verification_status THEN
    RAISE EXCEPTION 'Only administrators can change provider verification status' USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profile_privileged_fields ON public.profiles;
CREATE TRIGGER trg_guard_profile_privileged_fields
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_profile_privileged_fields();

-- ----------------------------------------------------------------------------
-- Prevent providers from modifying their own document verification review fields
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.guard_provider_document_review_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF NEW.verification_status IS DISTINCT FROM OLD.verification_status
     OR NEW.reviewed_by IS DISTINCT FROM OLD.reviewed_by
     OR NEW.reviewed_at IS DISTINCT FROM OLD.reviewed_at
     OR NEW.rejection_reason IS DISTINCT FROM OLD.rejection_reason THEN
    RAISE EXCEPTION 'Only administrators can review provider documents' USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_provider_document_review ON public.provider_documents;
CREATE TRIGGER trg_guard_provider_document_review
  BEFORE UPDATE ON public.provider_documents
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_provider_document_review_fields();

-- ----------------------------------------------------------------------------
-- Enforce valid booking status transitions by role & auto-record status history
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.guard_booking_updates()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  actor_id UUID := auth.uid();
BEGIN
  IF actor_id IS NULL OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  -- Non-admins cannot reassign booking ownership or pricing after creation
  IF NEW.customer_id IS DISTINCT FROM OLD.customer_id
     OR NEW.provider_id IS DISTINCT FROM OLD.provider_id
     OR NEW.provider_service_id IS DISTINCT FROM OLD.provider_service_id
     OR NEW.quoted_price IS DISTINCT FROM OLD.quoted_price THEN
    RAISE EXCEPTION 'Booking ownership and pricing cannot be modified directly' USING ERRCODE = '42501';
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF actor_id = OLD.customer_id THEN
      IF NOT (
        (OLD.status IN ('Pending', 'Accepted', 'Confirmed') AND NEW.status = 'Cancelled')
      ) THEN
        RAISE EXCEPTION 'Customer cannot transition booking from % to %', OLD.status, NEW.status
          USING ERRCODE = '42501';
      END IF;
    ELSIF actor_id = OLD.provider_id THEN
      IF NOT (
        (OLD.status = 'Pending' AND NEW.status IN ('Accepted', 'Rejected'))
        OR (OLD.status IN ('Accepted', 'Confirmed') AND NEW.status = 'In Progress')
        OR (OLD.status = 'In Progress' AND NEW.status = 'Completed')
      ) THEN
        RAISE EXCEPTION 'Provider cannot transition booking from % to %', OLD.status, NEW.status
          USING ERRCODE = '42501';
      END IF;
    ELSE
      RAISE EXCEPTION 'Unauthorized booking status change' USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_booking_updates ON public.bookings;
CREATE TRIGGER trg_guard_booking_updates
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_booking_updates();

CREATE OR REPLACE FUNCTION public.record_booking_status_history()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.booking_status_history (
      booking_id, previous_status, new_status, changed_by, change_reason
    )
    VALUES (
      NEW.id, NULL, NEW.status, COALESCE(auth.uid(), NEW.customer_id), 'Booking created'
    );
  ELSIF TG_OP = 'UPDATE' AND NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.booking_status_history (
      booking_id, previous_status, new_status, changed_by, change_reason
    )
    VALUES (
      NEW.id, OLD.status, NEW.status, auth.uid(), NULL
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_record_booking_status_history ON public.bookings;
CREATE TRIGGER trg_record_booking_status_history
  AFTER INSERT OR UPDATE OF status ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.record_booking_status_history();
