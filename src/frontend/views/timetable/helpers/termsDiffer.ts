function normalizeTerm(term: string | null): string {
  if (!term) {
    return '';
  }
  const collapsed = term.replace(/\s+/g, ' ');
  return collapsed.trim().toLowerCase();
}

// Chi coi la khac khi CA HAI ban deu co hoc ky va chu viet khac nhau.
export function termsDiffer(first: string | null, second: string | null): boolean {
  const left = normalizeTerm(first);
  const right = normalizeTerm(second);
  if (left === '' || right === '') {
    return false;
  }
  return left !== right;
}
