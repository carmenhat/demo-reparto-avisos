const { test } = require('node:test');
const assert = require('node:assert/strict');
const { normalize, route, settle, WAIT } = require('../src/route.js');
const Office = require('../src/office.js');
const Failures = require('../src/failures.js');
const Texts = require('../src/texts.js');

const clients = Office.clients();
const edit = (id, change) => clients.map((c) => (c.id === id ? { ...c, ...change } : c));
const to = (notice, list = clients) => { const { to: who, reason } = route(notice, list); return [who, reason]; };
const { ENTRY, PROOF } = Office;

test('tildes, puntos, comas y mayúsculas no cambian un nombre', () => {
  assert.equal(normalize('Talleres Quintana, S.A.'), normalize('TALLERES QUINTANA SA'));
  assert.equal(normalize('Óptica Miralles'), 'OPTICA MIRALLES');
});
test('el número fiscal manda sobre el nombre', () => {
  assert.deepEqual(to({ taxId: 'B00000101', name: 'Talleres Quintana SA' }), ['Marta', 'lead']);
});
test('un nombre que encaja con dos clientes no se reparte', () => {
  const result = route({ taxId: '', name: 'Jardines Belmar' }, clients);
  assert.equal(result.to, null);
  assert.equal(result.several.length, 2);
});
test('el nombre completo sí los distingue', () => {
  assert.deepEqual(to({ taxId: '', name: 'Jardines Belmar, S.A.' }), ['Iván', 'lead']);
});
test('apuntar otro nombre hace que el aviso llegue solo', () => {
  const notice = { taxId: '', name: 'Aurora Obrador' };
  assert.deepEqual(to(notice), [null, 'unknown']);
  assert.deepEqual(to(notice, edit('aurora', { aliases: ['aurora obrador'] })), ['Marta', 'lead']);
});
test('sin quien lo lleve, a quien coordina; sin nadie, a mano', () => {
  const notice = { taxId: 'B00000101', name: '' };
  assert.deepEqual(to(notice, edit('aurora', { lead: '' })), ['Nora', 'backup']);
  assert.deepEqual(to(notice, edit('aurora', { lead: '', backup: '' })), [null, 'nobody']);
});
test('un aviso vacío no encaja con nadie', () => {
  assert.deepEqual(to({ taxId: '', name: '' }), [null, 'unknown']);
});
test('el que espera: en el acto, al llegar la pareja o a mano', () => {
  const at = (arrival, now) => settle(ENTRY, [{ ...PROOF, at: arrival }], now, clients);
  assert.deepEqual([at(-8, 0).state, at(-8, 0).to], ['atOnce', 'Marta']);
  assert.equal(at(20, 19).state, 'waiting');
  assert.deepEqual([at(20, 20).state, at(20, 20).to, at(20, 70).at], ['joined', 'Marta', 20]);
  assert.deepEqual([at(60, 70).state, at(60, 70).to, at(60, 70).at], ['handed', null, WAIT]);
});
test('otro expediente no vale como pareja', () => {
  assert.equal(settle(ENTRY, [{ ...PROOF, ref: '9999', at: 1 }], 10, clients).state, 'waiting');
});
test('asunto con número: antes no, ahora sí; otro asunto, nunca', () => {
  assert.deepEqual(Failures.subject('Factura mensual 5983'), { before: false, now: true });
  assert.deepEqual(Failures.subject('Factura mensual'), { before: true, now: true });
  assert.deepEqual(Failures.subject('Factura mensualidad'), { before: false, now: false });
});
test('lote repetido: antes salían todos, ahora uno; sin número de factura no se pierde ninguno', () => {
  assert.deepEqual(Failures.repeated(4), { arrived: 4, before: 4, now: 1 });
  assert.equal(Failures.unique(Failures.batch(3, ''), 'invoice').length, 3);
});
test('los dos idiomas tienen los mismos textos', () => {
  const shape = (x) => (x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shape(v)])) : typeof x);
  assert.deepEqual(shape(Texts.en), shape(Texts.es));
});
