import 'server-only';

export type AllowedMimeType = 'application/pdf' | 'image/png' | 'image/jpeg' | 'image/webp';

const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46];
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_MAGIC = [0xff, 0xd8, 0xff];
const RIFF_MAGIC = [0x52, 0x49, 0x46, 0x46];
const WEBP_MAGIC = [0x57, 0x45, 0x42, 0x50];
const WEBP_TAG_OFFSET = 8;

// Doan loai file tu byte dau, khong tin Content-Type hay duoi file.
export class FileSignatureDetector {
  detect(bytes: Uint8Array): AllowedMimeType | null {
    if (this.startsWith(bytes, PDF_MAGIC, 0)) {
      return 'application/pdf';
    }
    if (this.startsWith(bytes, PNG_MAGIC, 0)) {
      return 'image/png';
    }
    if (this.startsWith(bytes, JPEG_MAGIC, 0)) {
      return 'image/jpeg';
    }
    if (this.isWebp(bytes)) {
      return 'image/webp';
    }
    return null;
  }

  private isWebp(bytes: Uint8Array): boolean {
    const hasRiff = this.startsWith(bytes, RIFF_MAGIC, 0);
    const hasWebp = this.startsWith(bytes, WEBP_MAGIC, WEBP_TAG_OFFSET);
    return hasRiff && hasWebp;
  }

  private startsWith(bytes: Uint8Array, magic: number[], offset: number): boolean {
    if (bytes.length < offset + magic.length) {
      return false;
    }
    for (let index = 0; index < magic.length; index += 1) {
      if (bytes[offset + index] !== magic[index]) {
        return false;
      }
    }
    return true;
  }
}
