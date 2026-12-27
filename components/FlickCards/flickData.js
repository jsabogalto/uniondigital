// ─────────────────────────────────────────────────────────────────────────────
// flickData.js — Videos del carrusel (archivos en /public/videos).
//
// poster      → miniatura (/public/videos/posters). Google la necesita para
//               indexar el video; genérala con el comando de ffmpeg del README.
// uploadDate  → fecha de publicación (ISO). Ajústala si es necesario.
// duration    → opcional, formato ISO 8601 (ej. 'PT45S' = 45 segundos).
// type        → icono del badge: 'Social' | '360' | 'Activation' | 'Design'
// sticker     → sticker con ícono (opcional): { icon, bg }
//               icon: 'repair' | 'recycle' | 'laptop' | 'book' | 'cap' | 'heart'
// ─────────────────────────────────────────────────────────────────────────────

export const FLICK_ITEMS = [
  {
    id: 'restauracion-y-donacion',
    title: 'Así restauramos un computador donado',
    description:
      'Del punto de recolección al aula: así revisamos, reparamos y restauramos cada equipo antes de entregarlo. Lo que no se puede reparar se recicla de forma responsable. Donar computadores en Bogotá con nosotros es fácil: recogemos a domicilio y entregamos tu certificado de donación en 5 a 7 días hábiles.',
    video: '/videos/procesoderestauracionydonacion.mp4',
    poster: '/videos/posters/procesoderestauracionydonacion.jpg',
    uploadDate: '2026-12-16',
    tag: 'proceso',
    type: '360',
    typeLabel: 'restauración',
    theme: 'Green',
    sticker: { icon: 'repair', bg: 'var(--color-lightgreen, #e6fab9)' },
  },
  {
    id: 'colegio-san-mateo',
    title: 'Donación de computadores al Colegio San Mateo',
    description:
      '¿Tu empresa va a renovar sus equipos? Vincúlala con nosotros y dona sus computadores a colegios de Bogotá y Soacha. Recogemos los equipos, los reacondicionamos y los entregamos a instituciones como el Colegio San Mateo. Tu empresa recibe el certificado de donación en 5 a 7 días hábiles.',
    video: '/videos/donacioncomputadorescolegiosanmateo.mp4',
    poster: '/videos/posters/donacioncomputadorescolegiosanmateo.jpg',
    uploadDate: '2026-12-16',
    tag: 'colegios',
    type: 'Social',
    typeLabel: 'empresas',
    theme: 'Blue',
    sticker: { icon: 'recycle', bg: 'var(--color-lightblue, #82a0ff)' },
  },
  {
    id: 'colegio-manuela-beltran',
    title: 'Computadores para el Colegio Manuela Beltrán',
    description:
      'Donar computadores en Bogotá cambia la forma en que aprenden los estudiantes. Así recibió la comunidad del Colegio Manuela Beltrán los equipos que personas y empresas nos confiaron: revisados, reacondicionados y listos para usarse en clase.',
    video: '/videos/donaciondecomputadoresmanuelabeltran.mp4',
    poster: '/videos/posters/donaciondecomputadoresmanuelabeltran.jpg',
    uploadDate: '2026-12-16',
    tag: 'colegios',
    type: 'Social',
    typeLabel: 'donación',
    theme: 'Pink',
    sticker: { icon: 'book', bg: 'var(--color-pink, #f0befa)' },
  },
  {
    id: 'juventud-vulnerable',
    title: 'Tecnología para jóvenes en situación vulnerable',
    description:
      'Cada computador donado abre una puerta. Entregamos equipos a jóvenes en situación de vulnerabilidad para que puedan estudiar, formarse y buscar empleo. Si quieres donar computadores en Bogotá, los recibimos funcionen o no: los que sirven se donan y los demás se reparan o reciclan.',
    video: '/videos/donacionjuventudvulnerable.mp4',
    poster: '/videos/posters/donacionjuventudvulnerable.jpg',
    uploadDate: '2026-12-16',
    tag: 'comunidad',
    type: 'Activation',
    typeLabel: 'impacto',
    theme: 'Orange',
    sticker: { icon: 'cap', bg: 'var(--color-orange, #f5693c)' },
  },
  {
    id: 'donar-computadores-ninos-cali',
    title: 'Donar computadores para los niños de Cali',
    description:
      'Donar computadores para los niños cambia la forma en que aprenden. En Cali entregamos equipos reacondicionados a estudiantes que no tenían con qué hacer sus tareas, y hoy practican habilidades digitales en casa y en el colegio. Tú también puedes donar computadores: los recogemos gratis a domicilio y te entregamos el certificado de donación en 5 a 7 días hábiles.',
    video: '/videos/donacioncomputadorescali.mp4',
    poster: '/videos/posters/donacioncomputadorescali.jpg',
    uploadDate: '2026-12-16',
    tag: 'niños',
    type: 'Social',
    typeLabel: 'donación',
    theme: 'Maroon Red',
    sticker: { icon: 'laptop', bg: 'var(--color-lightgreen, #e6fab9)' },
  },
];