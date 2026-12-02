import { z } from 'zod';
import { requireAdminApi } from '@/lib/auth/require-admin';
import { logActivity } from '@/lib/database/mutations';
import { ApiError, apiFailure, ensureConfigured, json, readJson } from '@/lib/http';
import type { MediaAsset } from '@/types/content';

// The four public Supabase storage buckets dedicated to RADAR media uploads.
// Folder groups are mapped onto the buckets so images/PDFs are distributed
// across IMAGES, IMAGES_extra, IMAGES_extra1 and IMAGES_extra2.
const BUCKETS = ['IMAGES', 'IMAGES_extra', 'IMAGES_extra1', 'IMAGES_extra2'] as const;
type Bucket = typeof BUCKETS[number];
const folderBucket: Record<string, Bucket> = {
  branding: 'IMAGES',
  members: 'IMAGES',
  events: 'IMAGES_extra',
  projects: 'IMAGES_extra',
  research: 'IMAGES_extra1',
  achievements: 'IMAGES_extra1',
  pages: 'IMAGES_extra2',
  general: 'IMAGES_extra2',
};
const folders = Object.keys(folderBucket) as [string, ...string[]];
const allowed: Record<string, { extension: string; maxBytes: number }> = {
  'image/jpeg': { extension: 'jpg', maxBytes: 8 * 1024 * 1024 },
  'image/png': { extension: 'png', maxBytes: 8 * 1024 * 1024 },
  'image/webp': { extension: 'webp', maxBytes: 8 * 1024 * 1024 },
  'image/gif': { extension: 'gif', maxBytes: 8 * 1024 * 1024 },
  'application/pdf': { extension: 'pdf', maxBytes: 15 * 1024 * 1024 },
};
const assetColumns = 'id,file_name,storage_path,public_url,mime_type,file_size,image_width,image_height,alt_text,caption,uploaded_by,created_at';

export async function GET() {
  try {
    ensureConfigured();
    const { supabase } = await requireAdminApi();
    const { data, error } = await supabase.from('media_assets').select(assetColumns).order('created_at', { ascending: false }).limit(500);
    if (error) throw new ApiError(500, 'The media library could not be loaded. Please try again.');
    return json({ assets: (data ?? []) as MediaAsset[] });
  } catch (cause) { return apiFailure(cause); }
}

export async function POST(request: Request) {
  let uploaded: { bucket: Bucket; path: string } | null = null;
  try {
    ensureConfigured();
    const { supabase } = await requireAdminApi();
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File) || file.size === 0) throw new ApiError(400, 'Choose a file to upload.');
    const type = allowed[file.type];
    if (!type) throw new ApiError(400, 'Only JPEG, PNG, WebP, GIF images and PDF documents are accepted.');
    if (file.size > type.maxBytes) throw new ApiError(400, `This file is too large. The limit is ${Math.round(type.maxBytes / (1024 * 1024))} MB.`);
    const folder = z.enum(folders).parse(form.get('folder') ?? 'general');
    const altText = z.string().max(300).parse(form.get('alt_text') ?? '');
    const caption = z.string().max(1000).parse(form.get('caption') ?? '');
    const bucket = folderBucket[folder];
    const path = `${folder}/${crypto.randomUUID()}.${type.extension}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await supabase.storage.from(bucket).upload(path, bytes, { contentType: file.type, upsert: false });
    if (uploadError) throw new ApiError(500, 'The file could not be uploaded. Please try again.');
    uploaded = { bucket, path };
    const publicUrl = supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
    const fileName = file.name.replace(/[^\w.\- ]+/g, '').slice(0, 180) || path;
    const { data, error } = await supabase.from('media_assets').insert({
      file_name: fileName, storage_path: path, public_url: publicUrl, mime_type: file.type,
      file_size: file.size, image_width: null, image_height: null,
      alt_text: altText, caption, uploaded_by: null,
    }).select(assetColumns).single();
    if (error) throw new ApiError(500, 'The upload finished but its details could not be saved. Please try again.');
    await logActivity(supabase, null, 'media.upload', 'media_assets', data.id);
    return json({ asset: data as MediaAsset });
  } catch (cause) {
    if (uploaded && cause instanceof ApiError && cause.status >= 500) {
      // Do not orphan storage objects when the metadata write fails.
      try {
        const { supabase } = await requireAdminApi();
        await supabase.storage.from(uploaded.bucket).remove([uploaded.path]);
      } catch { /* best effort cleanup */ }
    }
    return apiFailure(cause);
  }
}

export async function PATCH(request: Request) {
  try {
    ensureConfigured();
    const { supabase } = await requireAdminApi();
    const body = await readJson(request) as { id?: unknown; alt_text?: unknown; caption?: unknown } | null;
    const id = z.uuid().parse(body?.id);
    const alt_text = z.string().max(300).parse(body?.alt_text ?? '');
    const caption = z.string().max(1000).parse(body?.caption ?? '');
    const { error } = await supabase.from('media_assets').update({ alt_text, caption }).eq('id', id);
    if (error) throw new ApiError(500, 'The media details could not be updated. Please try again.');
    await logActivity(supabase, null, 'media.update', 'media_assets', id);
    return json({ ok: true });
  } catch (cause) { return apiFailure(cause); }
}

export async function DELETE(request: Request) {
  try {
    ensureConfigured();
    const { supabase } = await requireAdminApi();
    const body = await readJson(request) as { id?: unknown } | null;
    const id = z.uuid().parse(body?.id);
    const { data: asset, error } = await supabase.from('media_assets').select('storage_path,public_url').eq('id', id).maybeSingle();
    if (error || !asset) throw new ApiError(404, 'This media item could not be found.');
    // The bucket that owns this object is encoded in the public URL:
    // https://<ref>.supabase.co/storage/v1/object/public/<bucket>/<path>
    const match = /\/storage\/v1\/object\/(?:public\/)?([^/]+)\//.exec(asset.public_url ?? '');
    const bucketRaw = match?.[1] ?? '';
    const bucket = BUCKETS.find(name => name === bucketRaw);
    if (!bucket) throw new ApiError(500, 'This media item does not belong to a managed bucket.');
    const { error: removeError } = await supabase.storage.from(bucket).remove([asset.storage_path]);
    if (removeError) throw new ApiError(500, 'The file could not be removed from storage. Please try again.');
    const { error: deleteError } = await supabase.from('media_assets').delete().eq('id', id);
    if (deleteError) throw new ApiError(500, 'The media details could not be deleted. Please try again.');
    await logActivity(supabase, null, 'media.delete', 'media_assets', id);
    return json({ ok: true });
  } catch (cause) { return apiFailure(cause); }
}
