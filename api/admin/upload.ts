import { randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { adminJson, assertSameOrigin, verifyAdminSession } from '../_lib/adminAuth.js';

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const ALLOWED_FOLDERS = new Set(['products', 'editorial', 'preloader']);
const BUCKET_NAME = 'wisperia-media';

interface DetectedImageType {
  readonly ext: 'png' | 'jpg' | 'webp' | 'gif';
  readonly mime: 'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif';
}

function detectImageMagic(buf: Uint8Array): DetectedImageType | null {
  if (buf.length < 12) {
    return null;
  }
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  if (
    buf[0] === 0x47 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x38 &&
    (buf[4] === 0x37 || buf[4] === 0x39) &&
    buf[5] === 0x61
  ) {
    return { ext: 'gif', mime: 'image/gif' };
  }
  return null;
}

function getSupabaseHeaders(
  serviceKey: string,
  extra?: Record<string, string>,
): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: serviceKey,
    ...(extra ?? {}),
  };
  if (serviceKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${serviceKey}`;
  }
  return headers;
}

export async function POST(request: Request): Promise<Response> {
  try {
    if (!assertSameOrigin(request)) {
      return adminJson({ error: 'Cross-origin request rejected.' }, 403);
    }

    if (!verifyAdminSession(request)) {
      return adminJson({ error: 'Unauthorized.' }, 401);
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return adminJson({ error: 'Expected multipart/form-data upload.' }, 400);
    }

    const fileEntry = formData.get('file');
    if (!(fileEntry instanceof File)) {
      return adminJson({ error: 'No image file provided.' }, 400);
    }

    if (fileEntry.size === 0 || fileEntry.size > MAX_UPLOAD_BYTES) {
      return adminJson({ error: 'Image must be between 1 byte and 4 MB.' }, 400);
    }

    const rawFolder = formData.get('folder');
    const folder =
      typeof rawFolder === 'string' && ALLOWED_FOLDERS.has(rawFolder)
        ? rawFolder
        : 'products';

    const bytes = new Uint8Array(await fileEntry.arrayBuffer());
    const detected = detectImageMagic(bytes);
    if (!detected) {
      return adminJson(
        { error: 'Only valid PNG, JPG, WebP, or GIF images are allowed.' },
        400,
      );
    }

    const filename = `${Date.now()}-${randomBytes(4).toString('hex')}.${detected.ext}`;
    const objectPath = `${folder}/${filename}`;

    const supaUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '') ?? '';
    const supaKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? '';

    if (supaUrl && supaKey) {
      const uploadResponse = await fetch(
        `${supaUrl}/storage/v1/object/${BUCKET_NAME}/${objectPath}`,
        {
          method: 'POST',
          headers: getSupabaseHeaders(supaKey, {
            'Content-Type': detected.mime,
            'x-upsert': 'true',
          }),
          body: bytes,
        },
      );

      if (!uploadResponse.ok) {
        const errText = await uploadResponse.text().catch(() => '');
        console.error('Supabase Storage upload failed:', uploadResponse.status, errText);
        return adminJson(
          {
            error:
              'Image upload failed. Make sure the "wisperia-media" public bucket exists in Supabase Storage (run supabase/schema.sql).',
          },
          502,
        );
      }

      const publicUrl = `${supaUrl}/storage/v1/object/public/${BUCKET_NAME}/${objectPath}`;
      return adminJson({ url: publicUrl, mime: detected.mime, bytes: bytes.length });
    }

    if (process.env.VERCEL) {
      return adminJson(
        { error: 'Supabase Storage is not configured on this server.' },
        503,
      );
    }

    const localDir = path.resolve(process.cwd(), 'public', 'images', 'uploads', folder);
    await fs.mkdir(localDir, { recursive: true });
    await fs.writeFile(path.join(localDir, filename), bytes);

    return adminJson({
      url: `/images/uploads/${folder}/${filename}`,
      mime: detected.mime,
      bytes: bytes.length,
    });
  } catch (error) {
    console.error('Admin image upload error:', error);
    return adminJson({ error: 'Unable to upload image.' }, 500);
  }
}
