import { MAX_UPLOAD_BYTES } from '~/frontend/constants';
import type { RedactRect } from '~/frontend/types/timetable';
import {
  IMAGE_BACKGROUND_FILL,
  IMAGE_JPEG_QUALITIES,
  IMAGE_OUTPUT_MAX_SIDE_PX,
  IMAGE_OUTPUT_NAME,
  IMAGE_OUTPUT_TYPE,
  IMAGE_REDACT_FILL,
  IMAGE_SHRINK_FACTOR,
  IMAGE_SHRINK_ROUNDS,
} from '~/frontend/views/timetable/constants';

function toBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, IMAGE_OUTPUT_TYPE, quality);
  });
}

function paintCanvas(canvas: HTMLCanvasElement, bitmap: ImageBitmap, rects: RedactRect[]): void {
  const context = canvas.getContext('2d');
  if (!context) {
    return;
  }
  context.fillStyle = IMAGE_BACKGROUND_FILL;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  context.fillStyle = IMAGE_REDACT_FILL;
  rects.forEach((rect) => {
    context.fillRect(rect.x * canvas.width, rect.y * canvas.height, rect.width * canvas.width, rect.height * canvas.height);
  });
}

// Ve lai anh qua canvas: bo metadata (EXIF/GPS), ap vung che vinh vien vao diem anh, xuat JPEG < 4 MB.
export async function renderRedactedImage(file: File, rects: RedactRect[]): Promise<File | null> {
  const bitmap = await createImageBitmap(file);
  const longestSide = Math.max(bitmap.width, bitmap.height);
  let scale = Math.min(1, IMAGE_OUTPUT_MAX_SIDE_PX / longestSide);
  for (let round = 0; round < IMAGE_SHRINK_ROUNDS; round += 1) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    paintCanvas(canvas, bitmap, rects);
    for (const quality of IMAGE_JPEG_QUALITIES) {
      const blob = await toBlob(canvas, quality);
      if (blob && blob.size <= MAX_UPLOAD_BYTES) {
        bitmap.close();
        return new File([blob], IMAGE_OUTPUT_NAME, { type: IMAGE_OUTPUT_TYPE });
      }
    }
    scale *= IMAGE_SHRINK_FACTOR;
  }
  bitmap.close();
  return null;
}
