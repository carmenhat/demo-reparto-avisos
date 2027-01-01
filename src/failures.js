/* Dos fallos que me han pasado. Cada uno con la regla de antes y la de ahora; los asuntos son inventados. */
(() => {
  /** El asunto tenía que acabar justo ahí. Quien lo envía le añadió un número, y dejó de reconocerse. */
  const before = /^Factura mensual\s*$/i;
  const now = /^Factura mensual(\s.*)?$/i;
  const subject = (text) => ({ before: before.test(text.trim()), now: now.test(text.trim()) });

  /** El mismo documento, enviado varias veces. Cada correo trae su propio identificador. */
  const batch = (copies, invoice = '2026/118') => Array.from({ length: copies }, (_, i) => ({ mailId: `correo-${i + 1}`, invoice }));
  const unique = (mails, key) => {
    const seen = new Set();
    return mails.filter((mail) => {
      const value = mail[key];
      if (!value) return true; // sin ese dato no se puede comparar: mejor repartirlo de más que perderlo
      if (seen.has(value)) return false;
      seen.add(value);
      return true;
    });
  };
  const repeated = (copies) => {
    const mails = batch(copies);
    return { arrived: mails.length, before: unique(mails, 'mailId').length, now: unique(mails, 'invoice').length };
  };

  const Failures = { subject, batch, unique, repeated };
  if (typeof module !== 'undefined') module.exports = Failures;
  else window.Failures = Failures;
})();
