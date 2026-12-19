import type { KeyboardEvent } from 'react';

export class KeyboardShortcuts {
  static onEnter(action: () => void): (event: KeyboardEvent) => void {
    return (event: KeyboardEvent) => {
      if (event.key !== 'Enter') return;
      if (event.repeat) return;
      if (event.nativeEvent.isComposing) return;
      event.preventDefault();
      action();
    };
  }
}
