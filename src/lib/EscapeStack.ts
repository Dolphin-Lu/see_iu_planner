interface EscapeEntry {
  token: symbol;
  close: () => void;
}

export class EscapeStack {
  private readonly entries: EscapeEntry[] = [];
  private isListening = false;

  push(token: symbol, close: () => void): void {
    this.entries.push({ token, close });
    this.startListening();
  }

  remove(token: symbol): void {
    const index = this.entries.findIndex((entry) => entry.token === token);
    if (index < 0) return;
    this.entries.splice(index, 1);
  }

  private startListening(): void {
    if (this.isListening) return;
    window.addEventListener('keydown', this.handleKeyDown);
    this.isListening = true;
  }

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    const top = this.entries[this.entries.length - 1];
    if (!top) return;
    top.close();
  };
}

export const escapeStack = new EscapeStack();
