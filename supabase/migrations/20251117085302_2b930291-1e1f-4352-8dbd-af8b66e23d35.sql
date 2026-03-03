-- Create certificates table
CREATE TABLE public.certificates (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  certificate_code text NOT NULL UNIQUE,
  student_name text NOT NULL,
  usn text,
  event_name text NOT NULL,
  event_date date NOT NULL,
  issued_by text,
  hod_name text,
  coordinator_name text,
  certificate_type text NOT NULL,
  layout text DEFAULT 'horizontal',
  color_theme text DEFAULT 'gold',
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  qr_code_data text,
  user_id uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

-- Policies for certificates
CREATE POLICY "Users can view their own certificates"
  ON public.certificates
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own certificates"
  ON public.certificates
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own certificates"
  ON public.certificates
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Admins can view all certificates (we'll use a role check later)
CREATE POLICY "Public can view approved certificates by code"
  ON public.certificates
  FOR SELECT
  USING (status = 'approved');

-- Add trigger for updated_at
CREATE TRIGGER update_certificates_updated_at
  BEFORE UPDATE ON public.certificates
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to generate unique certificate code
CREATE OR REPLACE FUNCTION public.generate_certificate_code()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  new_code text;
  code_exists boolean;
BEGIN
  LOOP
    -- Generate code: PESCE-YYYY-XXXXXX (e.g., PESCE-2025-A1B2C3)
    new_code := 'PESCE-' || 
                EXTRACT(YEAR FROM CURRENT_DATE)::text || '-' ||
                upper(substring(md5(random()::text) from 1 for 6));
    
    -- Check if code exists
    SELECT EXISTS(SELECT 1 FROM public.certificates WHERE certificate_code = new_code) INTO code_exists;
    
    EXIT WHEN NOT code_exists;
  END LOOP;
  
  RETURN new_code;
END;
$$;