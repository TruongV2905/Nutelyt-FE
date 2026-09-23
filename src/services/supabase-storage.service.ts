import { supabase } from "@/configs/supabaseClient";

interface UploadPublicStorageObjectParams {
  bucket: string;
  path: string;
  file: File;
  options?: {
    upsert?: boolean;
    contentType?: string;
  };
}

interface UploadPublicStorageObjectResult {
  path: string;
  publicUrl: string;
}

export async function uploadPublicStorageObject({
  bucket,
  path,
  file,
  options,
}: UploadPublicStorageObjectParams): Promise<UploadPublicStorageObjectResult> {
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    upsert: options?.upsert ?? false,
    contentType: options?.contentType,
  });

  if (error) {
    throw new Error(`Upload to Supabase Storage failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);

  return { path, publicUrl: data.publicUrl };
}
