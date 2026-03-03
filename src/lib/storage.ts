import { supabase } from '@/integrations/supabase/client';

export const uploadFile = async (
  bucket: 'certificates' | 'posters' | 'events',
  file: File,
  path?: string
): Promise<string> => {
  const fileName = path || `${Date.now()}-${file.name}`;
  const filePath = `${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(filePath, file);

  if (uploadError) throw uploadError;

  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(filePath);

  return data.publicUrl;
};

export const uploadMultipleFiles = async (
  bucket: 'certificates' | 'posters' | 'events',
  files: File[]
): Promise<string[]> => {
  const uploadPromises = files.map(file => uploadFile(bucket, file));
  return Promise.all(uploadPromises);
};

export const deleteFile = async (
  bucket: 'certificates' | 'posters' | 'events',
  filePath: string
) => {
  const { error } = await supabase.storage
    .from(bucket)
    .remove([filePath]);

  if (error) throw error;
};
