-- ============================================================================
-- TankSathi Phase 2 Migration 003: Row Level Security (RLS) & Private Storage
-- ============================================================================

-- Enable RLS on all 10 application tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.provider_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.provider_documents ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- Safe public provider summary view (excludes private email/phone/status)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.public_providers AS
SELECT
  p.id,
  p.full_name,
  p.business_name,
  p.avatar_url,
  p.provider_verification_status,
  p.created_at
FROM public.profiles p
WHERE p.role = 'provider'
  AND p.account_status = 'active'
  AND p.provider_verification_status = 'approved';

GRANT SELECT ON public.public_providers TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 1. profiles policies
-- ----------------------------------------------------------------------------
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (id = auth.uid() OR public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. addresses policies
-- ----------------------------------------------------------------------------
CREATE POLICY "addresses_select_own_assigned_or_admin"
  ON public.addresses FOR SELECT
  TO authenticated
  USING (
    customer_id = auth.uid()
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.address_id = addresses.id
        AND b.provider_id = auth.uid()
    )
  );

CREATE POLICY "addresses_insert_own"
  ON public.addresses FOR INSERT
  TO authenticated
  WITH CHECK (customer_id = auth.uid() OR public.is_admin());

CREATE POLICY "addresses_update_own_or_admin"
  ON public.addresses FOR UPDATE
  TO authenticated
  USING (customer_id = auth.uid() OR public.is_admin())
  WITH CHECK (customer_id = auth.uid() OR public.is_admin());

CREATE POLICY "addresses_delete_own_or_admin"
  ON public.addresses FOR DELETE
  TO authenticated
  USING (customer_id = auth.uid() OR public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. services policies
-- ----------------------------------------------------------------------------
CREATE POLICY "services_select_active_or_admin"
  ON public.services FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "services_admin_insert"
  ON public.services FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "services_admin_update"
  ON public.services FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "services_admin_delete"
  ON public.services FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. provider_services policies
-- ----------------------------------------------------------------------------
CREATE POLICY "provider_services_select_public_approved_or_owner_admin"
  ON public.provider_services FOR SELECT
  TO anon, authenticated
  USING (
    (is_active = TRUE AND public.is_approved_active_provider(provider_id))
    OR provider_id = auth.uid()
    OR public.is_admin()
  );

CREATE POLICY "provider_services_insert_owner_or_admin"
  ON public.provider_services FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_admin()
    OR (
      provider_id = auth.uid()
      AND EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid()
          AND p.role = 'provider'
          AND p.account_status = 'active'
      )
    )
  );

CREATE POLICY "provider_services_update_owner_or_admin"
  ON public.provider_services FOR UPDATE
  TO authenticated
  USING (provider_id = auth.uid() OR public.is_admin())
  WITH CHECK (provider_id = auth.uid() OR public.is_admin());

CREATE POLICY "provider_services_delete_owner_or_admin"
  ON public.provider_services FOR DELETE
  TO authenticated
  USING (provider_id = auth.uid() OR public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. bookings policies
-- ----------------------------------------------------------------------------
CREATE POLICY "bookings_select_participant_or_admin"
  ON public.bookings FOR SELECT
  TO authenticated
  USING (
    customer_id = auth.uid()
    OR provider_id = auth.uid()
    OR public.is_admin()
  );

CREATE POLICY "bookings_insert_customer_only_for_approved_provider"
  ON public.bookings FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_admin()
    OR (
      customer_id = auth.uid()
      AND status = 'Pending'
      AND public.is_approved_active_provider(provider_id)
      AND EXISTS (
        SELECT 1 FROM public.addresses a
        WHERE a.id = bookings.address_id
          AND a.customer_id = auth.uid()
      )
      AND EXISTS (
        SELECT 1 FROM public.provider_services ps
        WHERE ps.id = bookings.provider_service_id
          AND ps.provider_id = bookings.provider_id
          AND ps.is_active = TRUE
          AND ps.is_available = TRUE
      )
    )
  );

CREATE POLICY "bookings_update_participant_or_admin"
  ON public.bookings FOR UPDATE
  TO authenticated
  USING (
    customer_id = auth.uid()
    OR provider_id = auth.uid()
    OR public.is_admin()
  )
  WITH CHECK (
    customer_id = auth.uid()
    OR provider_id = auth.uid()
    OR public.is_admin()
  );

-- ----------------------------------------------------------------------------
-- 6. booking_status_history policies (read-only for participants & admin)
-- ----------------------------------------------------------------------------
CREATE POLICY "booking_status_history_select_participant_or_admin"
  ON public.booking_status_history FOR SELECT
  TO authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_status_history.booking_id
        AND (b.customer_id = auth.uid() OR b.provider_id = auth.uid())
    )
  );

-- ----------------------------------------------------------------------------
-- 7. payments policies (read-only for customer & assigned provider; server/admin manages writes)
-- ----------------------------------------------------------------------------
CREATE POLICY "payments_select_customer_assigned_provider_or_admin"
  ON public.payments FOR SELECT
  TO authenticated
  USING (
    customer_id = auth.uid()
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = payments.booking_id
        AND b.provider_id = auth.uid()
    )
  );

CREATE POLICY "payments_admin_manage"
  ON public.payments FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. reviews policies
-- ----------------------------------------------------------------------------
CREATE POLICY "reviews_select_approved_own_or_admin"
  ON public.reviews FOR SELECT
  TO anon, authenticated
  USING (
    moderation_status = 'approved'
    OR customer_id = auth.uid()
    OR provider_id = auth.uid()
    OR public.is_admin()
  );

CREATE POLICY "reviews_insert_eligible_completed_booking"
  ON public.reviews FOR INSERT
  TO authenticated
  WITH CHECK (
    customer_id = auth.uid()
    AND moderation_status = 'approved'
    AND EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = reviews.booking_id
        AND b.customer_id = auth.uid()
        AND b.provider_id = reviews.provider_id
        AND b.status = 'Completed'
    )
  );

CREATE POLICY "reviews_admin_update_or_delete"
  ON public.reviews FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "reviews_admin_delete"
  ON public.reviews FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 9. service_reminders policies
-- ----------------------------------------------------------------------------
CREATE POLICY "service_reminders_select_own_or_admin"
  ON public.service_reminders FOR SELECT
  TO authenticated
  USING (customer_id = auth.uid() OR public.is_admin());

CREATE POLICY "service_reminders_insert_own_or_admin"
  ON public.service_reminders FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_admin()
    OR (
      customer_id = auth.uid()
      AND (
        address_id IS NULL
        OR EXISTS (
          SELECT 1 FROM public.addresses a
          WHERE a.id = service_reminders.address_id AND a.customer_id = auth.uid()
        )
      )
    )
  );

CREATE POLICY "service_reminders_update_own_or_admin"
  ON public.service_reminders FOR UPDATE
  TO authenticated
  USING (customer_id = auth.uid() OR public.is_admin())
  WITH CHECK (customer_id = auth.uid() OR public.is_admin());

CREATE POLICY "service_reminders_delete_own_or_admin"
  ON public.service_reminders FOR DELETE
  TO authenticated
  USING (customer_id = auth.uid() OR public.is_admin());

-- ----------------------------------------------------------------------------
-- 10. provider_documents policies (strictly private to owner provider & admin)
-- ----------------------------------------------------------------------------
CREATE POLICY "provider_documents_select_own_or_admin"
  ON public.provider_documents FOR SELECT
  TO authenticated
  USING (provider_id = auth.uid() OR public.is_admin());

CREATE POLICY "provider_documents_insert_own"
  ON public.provider_documents FOR INSERT
  TO authenticated
  WITH CHECK (
    provider_id = auth.uid()
    AND verification_status = 'pending'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'provider'
    )
  );

CREATE POLICY "provider_documents_update_admin_only"
  ON public.provider_documents FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "provider_documents_delete_pending_own_or_admin"
  ON public.provider_documents FOR DELETE
  TO authenticated
  USING (
    public.is_admin()
    OR (provider_id = auth.uid() AND verification_status = 'pending')
  );

-- ----------------------------------------------------------------------------
-- Private Supabase Storage bucket for provider verification documents
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'provider-documents',
  'provider-documents',
  FALSE,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'application/pdf']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "provider_docs_storage_select_own_or_admin"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'provider-documents'
    AND (
      public.is_admin()
      OR (storage.foldername(name))[1] = auth.uid()::TEXT
    )
  );

CREATE POLICY "provider_docs_storage_insert_own"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'provider-documents'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'provider'
    )
  );

CREATE POLICY "provider_docs_storage_delete_own_or_admin"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'provider-documents'
    AND (
      public.is_admin()
      OR (storage.foldername(name))[1] = auth.uid()::TEXT
    )
  );
