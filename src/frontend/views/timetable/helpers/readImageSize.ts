export interface ImageSize {
  width: number;
  height: number;
}

// Doc kich thuoc anh bang trinh duyet; anh hong/khong giai ma duoc thi nem loi.
export async function readImageSize(file: File): Promise<ImageSize> {
  const bitmap = await createImageBitmap(file);
  const size = { width: bitmap.width, height: bitmap.height };
  bitmap.close();
  return size;
}
