/** "always" agrupa también los miles de 4 cifras en es-ES; el tipado de TS aún no lo recoge. */
const ALWAYS = "always" as unknown as boolean;
const eurFmt = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: ALWAYS });
const numFmt = new Intl.NumberFormat("es-ES", { useGrouping: ALWAYS, maximumFractionDigits: 0 });

export const eur = (n: number) => eurFmt.format(n);
export const num = (n: number) => numFmt.format(n);
export const pct = (n: number) => `${String(n).replace(".", ",")} %`;
export function compact(n: number): string {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(".", ",")} M`;
  if (n >= 1e3) return `${Math.round(n / 1e3)} k`;
  return String(n);
}
