/* La gestoría inventada: su gente, sus clientes y los avisos de la mañana. */
(() => {
  const PEOPLE = ['Marta', 'Iván', 'Lucía', 'Nora'];
  const clients = () => [
    { id: 'aurora', name: 'Panadería Aurora SL', taxId: 'B00000101', aliases: [], lead: 'Marta', backup: 'Nora' },
    { id: 'quintana', name: 'Talleres Quintana SA', taxId: 'A00000102', aliases: [], lead: 'Iván', backup: 'Nora' },
    { id: 'faro', name: 'Librería El Faro Azul SL', taxId: 'B00000103', aliases: ['Faro Azul Libros'], lead: 'Lucía', backup: 'Nora' },
    { id: 'belmar-sl', name: 'Jardines Belmar SL', taxId: 'B00000104', aliases: [], lead: 'Marta', backup: 'Nora' },
    { id: 'belmar-sa', name: 'Jardines Belmar SA', taxId: 'A00000105', aliases: [], lead: 'Iván', backup: 'Nora' },
    { id: 'miralles', name: 'Óptica Miralles SL', taxId: 'B00000106', aliases: [], lead: '', backup: 'Nora' },
    { id: 'olmo', name: 'Estudio Olmo SL', taxId: 'B00000107', aliases: [], lead: '', backup: '' },
  ];
  // El nombre va escrito como llega, que no siempre es como está en el directorio
  const NOTICES = [
    { id: 1, taxId: 'B00000101', name: 'PANADERIA AURORA SL' },
    { id: 2, taxId: '', name: 'Talleres Quintana, S.A.' },
    { id: 3, taxId: '', name: 'Aurora Obrador' },
    { id: 4, taxId: '', name: 'LIBRERIA EL FARO AZUL' },
    { id: 5, taxId: '', name: 'Jardines Belmar' },
    { id: 6, taxId: 'B00000106', name: 'OPTICA MIRALLES' },
    { id: 7, taxId: '', name: 'Faro Azul Libros' },
    { id: 8, taxId: 'B00000107', name: 'Estudio Olmo SL' },
  ];
  // El que espera: el primero no dice de quién es; el segundo, sí
  const ENTRY = { ref: '4512', at: 0 };
  const PROOF = { ref: '4512', taxId: '', name: 'Panadería Aurora SL' };
  const ARRIVALS = { before: -8, next: 20, late: 60 };

  const Office = { PEOPLE, clients, NOTICES, ENTRY, PROOF, ARRIVALS };
  if (typeof module !== 'undefined') module.exports = Office;
  else window.Office = Office;
})();
