export function safeDate(input: string | null | undefined): Date | null {
  const d = input ? new Date(input) : null;
  return d && !isNaN(d.getTime()) ? d : null;
}
