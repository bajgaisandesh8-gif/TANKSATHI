-- ============================================================================
-- TankSathi Phase 2 Migration 004: Initial Service Categories Seed (Idempotent)
-- ============================================================================

INSERT INTO public.services (name, slug, description, is_active)
VALUES
  (
    'Water Tank Cleaning',
    'water-tank-cleaning',
    'Professional cleaning, sludge removal, high-pressure washing, and sanitization for overhead and underground residential or commercial water storage tanks in Biratnagar and surrounding areas.',
    TRUE
  ),
  (
    'Septic Tank Maintenance',
    'septic-tank-maintenance',
    'Safe septic tank desludging, vacuum pumping, blockage inspection, and hygienic waste disposal services for households, hotels, hostels, schools, and commercial buildings.',
    TRUE
  )
ON CONFLICT (slug) DO UPDATE
SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  is_active = EXCLUDED.is_active;
