/** The moment so many milliseconds earlier, written as the database writes it. */
export function before(now: Date, milliseconds: number): string {
  return new Date(now.getTime() - milliseconds).toISOString();
}
