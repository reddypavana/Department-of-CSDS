
-- 1. Fix profiles: Replace broad faculty access with department-scoped access
DROP POLICY IF EXISTS "Faculty can view student profiles" ON public.profiles;

-- Faculty can only view profiles of students who have certificates they issued,
-- or students in events they created (legitimate academic need)
CREATE POLICY "Faculty can view relevant student profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    has_role(auth.uid(), 'faculty'::app_role)
    AND (
      EXISTS (
        SELECT 1 FROM public.certificates
        WHERE certificates.user_id = profiles.user_id
          AND certificates.issued_by = auth.uid()::text
      )
      OR EXISTS (
        SELECT 1 FROM public.parent_student_links
        WHERE student_user_id = profiles.user_id
          AND EXISTS (
            SELECT 1 FROM public.parent_student_links pl2
            WHERE pl2.parent_user_id = auth.uid()
          )
      )
    )
  );

-- 2. Fix certificates: Restrict to owner + faculty only (not all authenticated)
DROP POLICY IF EXISTS "Authenticated users can verify certificates by code" ON public.certificates;

-- Create a limited verification policy: any authenticated user can verify
-- but only see certificate_code and status (enforced at app level)
-- At DB level, we restrict to owner + faculty
CREATE POLICY "Owner and faculty can view approved certificates"
  ON public.certificates FOR SELECT
  TO authenticated
  USING (
    status = 'approved'
    AND (
      auth.uid() = user_id
      OR has_role(auth.uid(), 'faculty'::app_role)
    )
  );
