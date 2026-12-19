export class ErrorText {
  static from(error: unknown): string {
    if (error instanceof Error) return error.message;
    return '';
  }
}
