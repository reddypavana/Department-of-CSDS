-- Create user roles enum
CREATE TYPE public.app_role AS ENUM ('student', 'faculty', 'parent');

-- Create user_roles table for role-based access control
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Faculty can view all roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'faculty'));

-- Create events table
CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  event_date DATE NOT NULL,
  event_time TIME,
  department TEXT,
  location TEXT,
  reminder_time TIMESTAMP WITH TIME ZONE,
  image_urls TEXT[],
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on events
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- RLS Policies for events
CREATE POLICY "Anyone can view events"
  ON public.events FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Faculty can create events"
  ON public.events FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'faculty'));

CREATE POLICY "Faculty can update their own events"
  ON public.events FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by AND public.has_role(auth.uid(), 'faculty'));

CREATE POLICY "Faculty can delete their own events"
  ON public.events FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by AND public.has_role(auth.uid(), 'faculty'));

-- Create parent_student_links table
CREATE TABLE public.parent_student_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_user_id UUID NOT NULL,
  student_user_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(parent_user_id, student_user_id)
);

-- Enable RLS on parent_student_links
ALTER TABLE public.parent_student_links ENABLE ROW LEVEL SECURITY;

-- RLS Policies for parent_student_links
CREATE POLICY "Users can view their own links"
  ON public.parent_student_links FOR SELECT
  TO authenticated
  USING (auth.uid() = parent_user_id OR auth.uid() = student_user_id);

CREATE POLICY "Parents can create links"
  ON public.parent_student_links FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'parent') AND auth.uid() = parent_user_id);

-- Add semester and USN to profiles table
ALTER TABLE public.profiles ADD COLUMN semester INTEGER;
ALTER TABLE public.profiles ADD COLUMN usn TEXT;
ALTER TABLE public.profiles ADD COLUMN department TEXT;

-- Create trigger for updating events updated_at
CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Update certificates RLS to allow faculty to view all certificates
CREATE POLICY "Faculty can view all certificates"
  ON public.certificates FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'faculty'));

CREATE POLICY "Faculty can update all certificates"
  ON public.certificates FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'faculty'));

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public) 
VALUES 
  ('certificates', 'certificates', true),
  ('posters', 'posters', true),
  ('events', 'events', true);

-- Storage policies for certificates
CREATE POLICY "Anyone can view certificates"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'certificates');

CREATE POLICY "Authenticated users can upload certificates"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'certificates');

-- Storage policies for posters
CREATE POLICY "Anyone can view posters"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'posters');

CREATE POLICY "Authenticated users can upload posters"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'posters');

-- Storage policies for events
CREATE POLICY "Anyone can view event images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'events');

CREATE POLICY "Faculty can upload event images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'events' AND public.has_role(auth.uid(), 'faculty'));