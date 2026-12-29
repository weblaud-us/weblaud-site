/**
 * Cloudinary delivery URLs for uploaded media (team avatars, project covers,
 * service images) were served as-is: 2 MB PNG avatars displayed at ~300 px.
 * Cloudinary resizes and re-encodes on the fly when transformation flags sit
 * right after /image/upload/:
 *   f_auto  — WebP/AVIF for browsers that accept them
 *   q_auto  — perceptual quality instead of lossless
 *   c_limit — scale down to `width`, never up
 *
 * Any other URL (local uploads, S3, already-transformed Cloudinary URLs) is
 * returned unchanged.
 */
const CLOUDINARY_UPLOAD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/;

/** First path segment is a transformation if it isn't a version (v123…) or folder. */
const TRANSFORMATION_SEGMENT = /^[a-z]{1,3}_[^/]*(,[a-z]{1,3}_[^/]*)*$/;

export function optimizeMediaUrl(url: string, width: number): string {
  return transformUpload(url, `c_limit,w_${Math.round(width)}`);
}

// The original studio set is full length. Face detection leaves the wall logo
// above every head. Crop those specific uploads in source pixels, before resizing.
// Coordinates belong to the asset ID, so a replacement gets normal face framing.
const studioPortraits = new Map<string, [left: number, top: number, width: number]>([
  ["3217f87a-9fd4-422d-9711-03d2efdb2606", [412, 291, 296]],
  ["cb7a064a-afc5-45af-bdc1-f5dbe98fa0d8", [406, 338, 292]],
  ["8b00fd6e-c25e-42e1-9e89-a98de40ccd2d", [359, 333, 280]],
  ["c1c9bbe7-bb59-4d42-9b41-13e04da84cc4", [400, 342, 272]],
  ["9d29c289-7cbd-4dea-b212-de2eda71bd10", [421, 374, 268]],
  ["25ac983b-e4b0-4dea-bbec-08dbfaaed1ce", [362, 474, 272]],
  ["0307d26b-6b7b-418a-85a6-063820296250", [441, 353, 248]],
  ["b58add59-5e8a-49ea-8db2-6e6468617dd0", [382, 402, 304]],
]);

function portraitCrop(url: string) {
  const id = /\/team-avatars\/([a-f0-9-]{36})-[^/]+$/.exec(url)?.[1];
  const frame = id && studioPortraits.get(id);
  if (!frame) return;
  const [left, top, width] = frame;
  return `c_crop,g_north_west,x_${left},y_${top},w_${width},h_${width * 1.25}`;
}

/** Portraits are originals. Never apply the face crop to candid story photos. */
export function teamPortraitUrl(url: string, width: number): string {
  const crop = portraitCrop(url);
  if (crop) return transformUpload(url, `c_limit,w_${width}`, crop);
  return transformUpload(url, `c_thumb,g_face,z_0.22,w_${width},h_${Math.round(width * 1.25)}`);
}

export function teamShareImage(avatar: string | undefined, fallback: string) {
  const preview = avatar && transformUpload(avatar, "c_pad,b_blurred,w_1200,h_630", portraitCrop(avatar));
  return preview && preview !== avatar ? preview : fallback;
}

function transformUpload(url: string, transform: string, crop?: string): string {
  const match = url ? CLOUDINARY_UPLOAD.exec(url) : null;
  if (!match) return url;

  const [, prefix, rest] = match;
  if (TRANSFORMATION_SEGMENT.test(rest.split("/")[0])) return url;

  return `${prefix}${crop ? crop + "/" : ""}f_auto,q_auto,${transform}/${rest}`;
}
