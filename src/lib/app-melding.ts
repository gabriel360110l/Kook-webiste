/** Kijkt een e-mailadres na voor "Laat het me weten". Geeft het nette adres terug, of null als het niet klopt. */
export function netEmail(invoer: unknown): string | null {
  const email = String(invoer ?? "").trim().toLowerCase();
  return email.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(email) ? email : null;
}
