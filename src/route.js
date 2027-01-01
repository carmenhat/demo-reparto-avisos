/* Las reglas del reparto. Sin pantalla y sin azar: el mismo aviso va siempre al mismo sitio. */
(() => {
  const LEGAL = new Set(['SL', 'SA', 'SLU', 'SLP', 'SC']);

  /** «Talleres Quintana, S.A.» y «TALLERES QUINTANA SA» tienen que ser el mismo nombre. */
  const normalize = (name) => (name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toUpperCase().replace(/\./g, '').replace(/[^A-Z0-9]+/g, ' ').trim();
  const withoutLegal = (name) => normalize(name).split(' ').filter((word) => !LEGAL.has(word)).join(' ');

  /**
   * De quién es el aviso. Prueba de lo más seguro a lo menos seguro y se para en lo primero que encuentra.
   * Con dos candidatos no elige: devuelve los dos y ningún cliente.
   */
  function identify({ taxId, name }, clients) {
    const tries = [
      ['taxId', taxId, (client) => client.taxId === taxId],
      ['name', name, (client) => normalize(client.name) === normalize(name)],
      ['alias', name, (client) => client.aliases.some((alias) => normalize(alias) === normalize(name))],
      ['short', name, (client) => withoutLegal(client.name) === withoutLegal(name)],
    ];
    const steps = [];
    for (const [rule, value, fits] of tries) {
      if (!value) { steps.push({ rule, result: 'missing' }); continue; }
      const found = clients.filter(fits);
      steps.push({ rule, result: ['none', 'found'][found.length] || 'several', found: found.map(({ id }) => id) });
      if (found.length) return { steps, client: found.length === 1 ? found[0] : null, several: found.length > 1 ? found : [] };
    }
    return { steps, client: null, several: [] };
  }

  /** A quién va. Si no está claro, a nadie: «review», con el motivo. */
  function route(notice, clients) {
    const { steps, client, several } = identify(notice, clients);
    const review = (reason) => ({ to: null, reason, steps, client, several });
    if (several.length) return review('several');
    if (!client) return review('unknown');
    if (client.lead) return { to: client.lead, reason: 'lead', steps, client, several };
    if (client.backup) return { to: client.backup, reason: 'backup', steps, client, several };
    return review('nobody');
  }

  const WAIT = 48;
  /**
   * Un aviso que solo trae un número de expediente. Espera a otro que traiga el mismo número y diga de quién es.
   * `others` son los avisos que ya han llegado; las horas se cuentan desde que llegó el primero.
   */
  function settle(entry, others, now, clients) {
    const pair = others.find(({ ref, at }) => ref === entry.ref && at <= Math.min(now, entry.at + WAIT));
    if (pair) return { state: pair.at <= entry.at ? 'atOnce' : 'joined', at: Math.max(pair.at, entry.at), ...route(pair, clients) };
    if (now >= entry.at + WAIT) return { state: 'handed', at: entry.at + WAIT, to: null };
    return { state: 'waiting', left: entry.at + WAIT - now, to: null };
  }

  const Route = { WAIT, normalize, withoutLegal, identify, route, settle };
  if (typeof module !== 'undefined') module.exports = Route;
  else window.Route = Route;
})();
