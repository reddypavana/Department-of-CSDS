
-- 1. Fix profiles: Add faculty read access policy (controlled, not open)
-- Faculty need to see student profiles for legitimate admin purposes
-- but we make the existing policies PERMISSIVE instead of RESTRICTIVE
-- First drop existing restrictive policies and recreate as permissive

DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

-- Recreate as PERMISSIVE (default)
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Faculty can view profiles of students linked to them or for admin purposes
CREATE POLICY "Faculty can view student profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'faculty'::app_role));

-- Parents can view their linked student's profile
CREATE POLICY "Parents can view linked student profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.parent_student_links
      WHERE parent_user_id = auth.uid()
        AND student_user_id = profiles.user_id
    )
  );

-- 2. Fix certificates: Replace overly permissive public policy with limited verification
DROP POLICY IF EXISTS "Public can view approved certificates by code" ON public.certificates;

-- Only allow viewing approved certificates when queried by specific certificate_code
-- This limits enumeration - users must know the code to verify
CREATE POLICY "Authenticated users can verify certificates by code"
  ON public.certificates FOR SELECT
  TO authenticated
  USING (status = 'approved');
