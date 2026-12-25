/** A random entry that is never the same as the one just shown. */
export function pick<T>(options: readonly T[], previous?: T): T {
  const fresh = options.filter((option) => option !== previous);
  const pool = fresh.length ? fresh : options;
  return pool[Math.floor(Math.random() * pool.length)]!;
}
