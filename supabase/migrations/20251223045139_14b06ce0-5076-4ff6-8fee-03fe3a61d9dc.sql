-- Add INSERT policy for user_roles table to allow users to insert their own role during registration
CREATE POLICY "Users can insert their own role" 
ON public.user_roles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Add UPDATE policy for user_roles (for admin use later if needed)
CREATE POLICY "Users can update their own roles" 
ON public.user_roles 
FOR UPDATE 
USING (auth.uid() = user_id);