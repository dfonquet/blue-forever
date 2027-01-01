const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');

// Ampliar fotos y pasar de una a otra
const visor = document.querySelector('.visor');
const visorFoto = visor.querySelector('img');
const visorTexto = visor.querySelector('figcaption');
const fotos = [...document.querySelectorAll('[data-foto]')];
let actual = 0;

function mostrar(indice) {
  actual = (indice + fotos.length) % fotos.length;
  const boton = fotos[actual];
  visorFoto.src = boton.dataset.foto;
  visorFoto.alt = boton.querySelector('img').alt;
  visorTexto.textContent = boton.parentElement.querySelector('figcaption')?.textContent ?? '';
}

fotos.forEach((boton, indice) => boton.addEventListener('click', () => {
  mostrar(indice);
  visor.showModal();
}));
visor.querySelector('.cerrar').addEventListener('click', () => visor.close());
visor.querySelector('.anterior').addEventListener('click', () => mostrar(actual - 1));
visor.querySelector('.siguiente').addEventListener('click', () => mostrar(actual + 1));
visor.addEventListener('click', (e) => { if (e.target.tagName === 'FIGURE') visor.close(); });
visor.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') mostrar(actual - 1);
  if (e.key === 'ArrowRight') mostrar(actual + 1);
});
let toqueX = null;
visor.addEventListener('touchstart', (e) => { toqueX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
visor.addEventListener('touchend', (e) => {
  if (toqueX === null) return;
  const avance = e.changedTouches[0].clientX - toqueX;
  if (Math.abs(avance) > 50) mostrar(actual + (avance < 0 ? 1 : -1));
}, { passive: true });

// Marcar en la barra la sección que se está viendo
const enlaces = [...document.querySelectorAll('.barra nav a')];
const observador = new IntersectionObserver((entradas) => entradas.forEach(({ target, isIntersecting }) => {
  const enlace = enlaces.find((a) => a.hash === `#${target.id}`);
  if (isIntersecting) enlace.setAttribute('aria-current', 'location');
  else enlace.removeAttribute('aria-current');
}), { rootMargin: '-45% 0px -50% 0px' });
enlaces.forEach((a) => observador.observe(document.querySelector(a.hash)));

// Las fotos del collage se mueven apenas, cada una a su ritmo, al bajar por la página
const piezas = [...document.querySelectorAll('.foto.pieza')];
let pendiente = false;
function moverFotos() {
  pendiente = false;
  piezas.forEach((foto, i) => {
    const marco = foto.parentElement.getBoundingClientRect();
    const centro = marco.top + foto.offsetTop + foto.offsetHeight / 2;
    const lejania = Math.max(-1, Math.min(1, (centro - innerHeight / 2) / innerHeight));
    const deriva = sinMovimiento.matches ? 0 : lejania * [10, -8, 16][i % 3];
    foto.style.setProperty('--deriva', `${deriva.toFixed(1)}px`);
  });
}
addEventListener('scroll', () => {
  if (!pendiente) { pendiente = true; requestAnimationFrame(moverFotos); }
}, { passive: true });

// La red del fondo: nodos que flotan, se enlazan cuando están cerca y reaccionan al cursor
const lienzo = document.querySelector('.fondo canvas');
const pincel = lienzo.getContext('2d');
const ALCANCE = 170;
let nodos = [];
let ancho = 0;
let alto = 0;
let cursor = null;
let cuadro = 0;
let anterior = 0;

function prepararRed() {
  // En celular la barra del navegador cambia el alto: solo se rehace si cambia el ancho
  const mismoAncho = innerWidth === ancho;
  const escala = Math.min(devicePixelRatio || 1, 2);
  ancho = innerWidth;
  alto = innerHeight;
  lienzo.width = ancho * escala;
  lienzo.height = alto * escala;
  pincel.setTransform(escala, 0, 0, escala, 0, 0);
  if (!mismoAncho) {
    const cantidad = Math.min(75, Math.round((ancho * alto) / 17000));
    nodos = Array.from({ length: cantidad }, () => ({
      x: Math.random() * ancho, y: Math.random() * alto,
      vx: (Math.random() - .5) * 14, vy: (Math.random() - .5) * 14,
      r: 1.2 + Math.random() * 1.6
    }));
  }
  dibujarRed();
}

function enlazar(a, b, alcance, fuerza) {
  const distancia = Math.hypot(a.x - b.x, a.y - b.y);
  if (distancia > alcance) return;
  pincel.globalAlpha = (1 - distancia / alcance) * fuerza;
  pincel.beginPath();
  pincel.moveTo(a.x, a.y);
  pincel.lineTo(b.x, b.y);
  pincel.stroke();
}

function dibujarRed() {
  pincel.clearRect(0, 0, ancho, alto);
  pincel.strokeStyle = '#3aa9f3';
  pincel.fillStyle = '#52b8f7';
  nodos.forEach((a, i) => {
    for (let j = i + 1; j < nodos.length; j += 1) enlazar(a, nodos[j], ALCANCE, .26);
    if (cursor) enlazar(a, cursor, ALCANCE * 1.25, .5);
    pincel.globalAlpha = .5;
    pincel.beginPath();
    pincel.arc(a.x, a.y, a.r, 0, Math.PI * 2);
    pincel.fill();
  });
}

function animarRed(ahora) {
  const paso = Math.min((ahora - anterior) / 1000, .05);
  anterior = ahora;
  nodos.forEach((n) => {
    n.x = (n.x + n.vx * paso + ancho) % ancho;
    n.y = (n.y + n.vy * paso + alto) % alto;
  });
  dibujarRed();
  cuadro = requestAnimationFrame(animarRed);
}

function decidirMovimiento() {
  cancelAnimationFrame(cuadro);
  if (!sinMovimiento.matches && !document.hidden) {
    anterior = performance.now();
    cuadro = requestAnimationFrame(animarRed);
  }
  moverFotos();
}

addEventListener('resize', prepararRed);
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') cursor = { x: e.clientX, y: e.clientY }; }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { cursor = null; });
document.addEventListener('visibilitychange', decidirMovimiento);
sinMovimiento.addEventListener('change', decidirMovimiento);
prepararRed();
decidirMovimiento();

// Tiempo desde que Blue se fue, con la fecha de Colombia
const PARTIDA = { anio: 2026, mes: 3, dia: 15 };

function hoyEnColombia(ahora = new Date()) {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bogota', year: 'numeric', month: 'numeric', day: 'numeric'
  }).formatToParts(ahora);
  const valor = (tipo) => Number(partes.find((p) => p.type === tipo).value);
  return { anio: valor('year'), mes: valor('month'), dia: valor('day') };
}

function tiempoDesde(inicio, hoy) {
  let meses = (hoy.anio - inicio.anio) * 12 + hoy.mes - inicio.mes;
  if (hoy.dia < inicio.dia) meses -= 1;
  const corte = Date.UTC(inicio.anio, inicio.mes - 1 + meses, inicio.dia);
  const dias = Math.round((Date.UTC(hoy.anio, hoy.mes - 1, hoy.dia) - corte) / 86400000);
  const anios = Math.floor(meses / 12);
  meses %= 12;

  const partes = [[anios, 'año', 'años'], [meses, 'mes', 'meses'], [dias, 'día', 'días']]
    .filter(([n]) => n > 0)
    .map(([n, uno, varios]) => `${n}\u00a0${n === 1 ? uno : varios}`);
  const ultima = partes.pop();
  return partes.length ? `${partes.join(', ')} y ${ultima}` : ultima;
}

const contador = document.querySelector('#tiempo');
const transcurrido = tiempoDesde(PARTIDA, hoyEnColombia());
if (contador && transcurrido) contador.textContent = `hace ${transcurrido}`;
