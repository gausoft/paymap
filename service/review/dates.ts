/** `Aujourd’hui à 07h11`, `Hier à 07h11` or `28 octobre à 07h11`, in UTC. */
export function moment(iso: string, now: Date): string {
  const date = new Date(iso);
  const hour = `${pad(date.getUTCHours())}h${pad(date.getUTCMinutes())}`;
  const days = Math.round((dayStart(now) - dayStart(date)) / 86_400_000);
  if (days === 0) return `Aujourd’hui à ${hour}`;
  if (days === 1) return `Hier à ${hour}`;

  const year = date.getUTCFullYear() === now.getUTCFullYear() ? {} : { year: 'numeric' as const };
  const day = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC', ...year }).format(date);

  return `${day} à ${hour}`;
}

function dayStart(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}
