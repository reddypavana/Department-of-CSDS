
-- Fix 1: Remove dangerous UPDATE policy on user_roles (privilege escalation)
DROP POLICY IF EXISTS "Users can update their own roles" ON public.user_roles;

-- Fix 2: Restrict INSERT to only allow the role selected during registration
-- Users can only insert their own role row (already enforced by auth.uid() = user_id)
-- but we add a constraint that they can only set student/parent roles during self-registration
DROP POLICY IF EXISTS "Users can insert their own role" ON public.user_roles;
CREATE POLICY "Users can insert their own role during registration"
ON public.user_roles
FOR INSERT
WITH CHECK (auth.uid() = user_id AND role IN ('student'::app_role, 'parent'::app_role));

-- Fix 3: Restrict generated_images INSERT to authenticated users only
DROP POLICY IF EXISTS "Anyone can insert generated images" ON public.generated_images;
CREATE POLICY "Authenticated users can insert generated images"
ON public.generated_images
FOR INSERT
TO authenticated
WITH CHECK (true);
