// Lay file anh dau tien tu clipboard/keo tha; khong co thi tra null (de dan chu nhu binh thuong).
export function pickImageFile(files: FileList | null): File | null {
  if (!files) {
    return null;
  }
  const list = Array.from(files);
  const found = list.find((file) => file.type.startsWith('image/'));
  return found ?? null;
}
