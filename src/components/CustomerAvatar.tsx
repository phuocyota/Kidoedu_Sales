const tones = ['blue', 'gold', 'green', 'violet', 'rose'] as const;

export default function CustomerAvatar({ name }: { name: string }) {
  const normalized = name.trim().normalize('NFC');
  const parts = normalized.split(/\s+/);
  const first = Array.from(parts[0])[0] ?? '';
  const last = parts.length > 1 ? Array.from(parts[parts.length - 1])[0] : '';
  const initials = (first + last).toLocaleUpperCase('vi') || '—';
  let hash = 0;
  for (const char of normalized.toLocaleLowerCase('vi')) {
    hash = (Math.imul(hash, 31) + (char.codePointAt(0) ?? 0)) >>> 0;
  }

  return <span className={`customer-avatar avatar-${tones[hash % tones.length]}`} aria-hidden="true">{initials}</span>;
}
