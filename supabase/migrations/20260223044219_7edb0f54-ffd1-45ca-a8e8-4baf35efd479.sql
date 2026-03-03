
-- Create announcements table
CREATE TABLE public.announcements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- Anyone authenticated can view announcements
CREATE POLICY "Anyone can view announcements"
  ON public.announcements FOR SELECT
  USING (true);

-- Faculty can create announcements
CREATE POLICY "Faculty can create announcements"
  ON public.announcements FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'faculty'::app_role));

-- Faculty can update their own announcements
CREATE POLICY "Faculty can update their own announcements"
  ON public.announcements FOR UPDATE
  USING (auth.uid() = created_by AND has_role(auth.uid(), 'faculty'::app_role));

-- Faculty can delete their own announcements
CREATE POLICY "Faculty can delete their own announcements"
  ON public.announcements FOR DELETE
  USING (auth.uid() = created_by AND has_role(auth.uid(), 'faculty'::app_role));

-- Timestamp trigger
CREATE TRIGGER update_announcements_updated_at
  BEFORE UPDATE ON public.announcements
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
