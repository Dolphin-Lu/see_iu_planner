import { IMAGE_ALLOWED_TYPES } from '~/frontend/views/timetable/constants';

// Chi PNG/JPEG/WebP; SVG, GIF va loai khac bi tu choi.
export function isAllowedImageType(mimeType: string): boolean {
  return IMAGE_ALLOWED_TYPES.includes(mimeType);
}
