import 'server-only';

export interface RefreshRecord {
  studentId: string;
  createdAt: string;
  expiresAt: string;
}

// Chi luu BAM SHA-256 cua refresh token, khong luu token goc.
export interface RefreshTokenRepository {
  save(tokenHash: string, record: RefreshRecord): Promise<void>;
  // Chi tra token CHUA bi dung.
  find(tokenHash: string): Promise<RefreshRecord | null>;
  // Danh dau "da xoay" mot cach nguyen tu. Tra false neu token da bi ai do dung truoc (tranh nhau).
  retire(tokenHash: string, studentId: string): Promise<boolean>;
  remove(tokenHash: string, studentId: string): Promise<void>;
  // Chu so huu cua token da xoay roi (de phat hien dung lai), null neu khong phai.
  findUsedOwner(tokenHash: string): Promise<string | null>;
  removeAllOfUser(studentId: string): Promise<void>;
}
