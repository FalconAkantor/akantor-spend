/* © 2026 Akantor. Todos los derechos reservados. */
(() => {
"use strict";
const $ = id => document.getElementById(id), raiz = document.documentElement;
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = x => x * x * (3 - 2 * x);
const mil = n => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, ".");
const pideQuieto = matchMedia("(prefers-reduced-motion: reduce)");
let quieto = pideQuieto.matches;

/* ---------- piezas repetidas ---------- */
$("ladrillos").innerHTML = Array.from({ length: 30 }, (_, i) => `<i class="${i > 19 ? "b" : ""}" style="--i:${i}"></i>`).join("");
$("onda").innerHTML = [18, 34, 60, 82, 48, 30, 66, 95, 72, 40, 22, 54, 88, 100, 64, 38, 26, 50, 78, 92, 58, 34, 20, 44, 70, 84, 52, 30].map((h, i) => `<i style="--h:${h};--i:${i}"></i>`).join("");
$("orden").innerHTML = [["CUOTA HIPOTECA", "1.248,69", "Hipoteca", "Casa"], ["COMPRA SUPER LA PLAZA", "41,20", "Super La Plaza", "Comida"], ["RECIBO LUZ", "58,06", "Luz", "Casa"], ["BAR EL FARO", "14,60", "Bar El Faro", "Salir"],
  ["CUOTA GIMNASIO NORTE", "29,90", "Gimnasio", "Suscripción"], ["GASOLINERA RUTA 7", "35,00", "Gasolina", "Coche"], ["CINE EN CASA", "9,99", "Cine en casa", "Suscripción"], ["ENTRADAS CONCIERTO", "70,00", "Concierto", "Ocio"]]
  .map(([a, e, b, c], i) => `<div style="--i:${i}"><p class="cru"><span>${a}</span><span>-${e}</span></p><p class="lim"><span>${b} <em>${c}</em></span><b>−${e} €</b></p></div>`).join("");

/* ---------- la escalera del mes ---------- */
const PASOS = [[0, 4138], [.24, 3887], [.24, 2638], [.47, 2638], [.47, 2492], [.7, 2492], [.7, 2192], [1, 2192]];
const y = v => 20 + (4138 - v) / 4138 * 400, trazo = "M" + PASOS.map(([x, v]) => `${x * 1000} ${y(v).toFixed(1)}`).join("L");
document.querySelector("#escal .linea").setAttribute("d", trazo);
document.querySelector("#escal .sombra").setAttribute("d", trazo + "L1000 420L0 420Z");
function saldo(p) { let v = PASOS[0][1]; for (let i = 1; i < PASOS.length; i++) { const [a, m] = PASOS[i - 1], [b, n] = PASOS[i]; if (p >= b) v = n; else { if (p > a) v = m + (n - m) * (p - a) / (b - a); break } } return v }

/* ---------- escenas que avanzan al bajar ---------- */
const escenas = [...document.querySelectorAll(".escena")], vagones = [...document.querySelectorAll(".vagon")];
escenas.forEach(e => e.style.setProperty("--alto", e.dataset.alto));
const AL_AVANZAR = {
  gancho(p) { $("gNum").textContent = mil(300000 + 149528 * lim((p - .39) / .2)) },
  mes(p) { $("mNum").textContent = mil(saldo(p)); $("mDia").textContent = Math.round(1 + 30 * p); },
  como(p) {
    const n = vagones.length, t = Math.min(p * n, n - .001), i = Math.floor(t), x = i + (i < n - 1 ? suave(lim((t - i - .68) / .32)) : 0);
    $("tren").style.transform = `translateX(${-x * 100}vw)`;
    vagones.forEach((v, j) => v.style.setProperty("--k", lim((t - j + .22) / .72).toFixed(4)));
    $("apNum").textContent = mil(3827 - 400 * lim(((t - 2 + .22) / .72 - .3) * 2.4));
  }
};
let pedido = 0;
function avanza() {
  pedido = 0; const alto = innerHeight;
  for (const e of escenas) {
    const r = e.getBoundingClientRect(); if (!quieto && (r.top > alto * 1.2 || r.bottom < -alto * .2)) continue;
    const p = quieto ? 1 : lim(-r.top / Math.max(1, r.height - alto));
    e.style.setProperty("--p", p.toFixed(4)); AL_AVANZAR[e.id]?.(p);
  }
  if (quieto) { vagones.forEach(v => v.style.setProperty("--k", 1)) }
}
const pide = () => { pedido ||= requestAnimationFrame(avanza) };
addEventListener("scroll", pide, { passive: true }); addEventListener("resize", pide);

const vistas = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visto"); vistas.unobserve(e.target) } }), { threshold: .25 });
document.querySelectorAll("h1,.final h2").forEach(h => vistas.observe(h));

/* ---------- figuras macizas que se convierten unas en otras ---------- */
// Cada figura es una lista de piezas [contorno, fondo, color]: g gris, c coral, n carbón, h hueso. Se dibujan de atrás adelante.
const TAU = Math.PI * 2, PTS = 72;
const O = (x, y, a, b = a, n = 36, d = 0, h = TAU) => Array.from({ length: n }, (_, i) => { const t = d + (h - d) * i / (h - d === TAU ? n : n - 1); return [x + a * Math.cos(t), y + b * Math.sin(t)] });
const R = (x, y, w, h, r = 0) => r ? [[x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2], [x + w - r, y + r, 3]].flatMap(([a, b, q]) => O(a, b, r, r, 7, q * TAU / 4, (q + 1) * TAU / 4)) : [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const S = (p, abierta) => { const n = p.length, s = [], c = i => p[abierta ? lim(i, 0, n - 1) : (i + n) % n]; for (let i = 0; i < n - (abierta ? 1 : 0); i++) for (let k = 0, q = Math.max(3, Math.floor(60 / n)); k < q; k++) { const t = k / q, [a, b, d, e] = [c(i - 1), c(i), c(i + 1), c(i + 2)]; s.push([0, 1].map(j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t))) } if (abierta) s.push(p[n - 1]); return s };
const raya = (...p) => [[...p, ...p.slice(1, -1).reverse()], 0, "g"];
const tubo = (p, g) => { const l = [], r = []; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], u = (x, y) => { const m = Math.hypot(y[0] - x[0], y[1] - x[1]) || 1; return [(x[1] - y[1]) / m, (y[0] - x[0]) / m] }, n = i ? u(a, q) : u(q, b), o = i < p.length - 1 ? u(q, b) : n, k = g / 2 / Math.max(.4, (1 + n[0] * o[0] + n[1] * o[1]) / 2) / 2, x = (n[0] + o[0]) * k, y = (n[1] + o[1]) * k; l.push([q[0] + x, q[1] + y]); r.unshift([q[0] - x, q[1] - y]) }); return [...l, ...r] };
const gira = (ps, a, x = 0, y = 0) => ps.map(([p, ...r]) => [p.map(([u, v]) => [x + (u - x) * Math.cos(a) - (v - y) * Math.sin(a), y + (u - x) * Math.sin(a) + (v - y) * Math.cos(a)]), ...r]);
const gota = (x, y, e) => S([[x, y + e * 1.5], [x + e * .45, y + e * .5], [x + e * .75, y - e * .25], [x, y - e], [x - e * .75, y - e * .25], [x - e * .45, y + e * .5]]);
const rueda = (x, y, r, f = 0) => [[O(x, y, r), f, "n"], [O(x, y, r * .5), 0, "h"]];
const FIGURAS = {
  "Tu casa": [[R(-1, -.9, 2, 1.05), 3, "h"], [[[-1.2, .1], [1.2, .1], [0, 1]], 3, "c"], [[[.85, .92], [1.1, .72], [1.1, 1.35], [.85, 1.35]], .5, "n"], [R(-.2, -.9, .4, .66), 0, "n"], ...[-.8, .4].flatMap(x => [[R(x, -.5, .4, .4), 0, "g"], raya([x + .2, -.5], [x + .2, -.1]), raya([x, -.3], [x + .4, -.3])]), [O(0, .45, .15), 0, "h"]],
  "Tu compra": [[R(-.45, .2, .4, .75), 1, "c"], [O(.3, .62, .26), 0, "g"], [R(.5, .2, .3, .62), 1, "n"], [[[-.8, .5], [-.6, -.25], [.8, -.25], [1.02, .5]], 1.4, "h"], ...[-.35, 0, .35, .7].map(x => raya([x * 1.18, .5], [x, -.25])), raya([-.7, .12], [.9, .12]), [tubo([[-1.3, .82], [-.92, .82], [-.55, -.5], [.85, -.5]], .09), 0, "n"], ...rueda(-.35, -.76, .17), ...rueda(.65, -.76, .17)],
  "Tu comida": [[R(-.95, -.85, 1.9, .36, .16), 1.2, "c"], [R(-1.02, -.5, 2.04, .28, .13), 1.2, "n"], [[[-1, -.2], [-.65, -.45], [-.3, -.2], [.1, -.2], [.45, -.5], [.8, -.2], [1, -.2], [1, -.12], [-1, -.12]], .8, "h"], [S(Array.from({ length: 12 }, (_, i) => [-1.05 + i * .19, i % 2 ? -.12 : .02]).concat([[1.05, .14], [-1.05, .14]])), 1, "g"], [[...O(0, .1, 1, .78, 30, 0, Math.PI), [-.95, .04], [.95, .04]], 1.2, "c"], ...[[-.5, .45], [-.15, .66], [.2, .45], [.5, .55], [-.2, .3]].map(([x, y]) => [O(x, y, .08, .045, 16), 0, "h"])],
  "Tus vacaciones": [[O(-.95, .75, .32), 0, "c"], [[...O(.1, -.75, 1.05, .42, 30, 0, Math.PI)], .8, "h"], [tubo(S([[.1, -.4], [.2, 0], [.18, .35], [.05, .7]], true), .15), .4, "n"], ...[[1.05, .75, .55], [.95, .2, .5], [.45, 1.25, .4], [-.55, 1.15, .5], [-.8, .35, .6]].map(([x, y, c]) => [S([[.05, .72], [(x + .05) / 2 + (y > .7 ? 0 : .1), (y + .7) / 2 + c * .45], [x, y], [(x + .05) / 2, (y + .7) / 2 + .06]]), .3, "g"]), [O(-.02, .62, .1, .1, 18), 0, "c"], [O(.2, .6, .1, .1, 18), 0, "c"], ...[-.75, -.92].map((y, j) => [[...S(Array.from({ length: 11 }, (_, i) => [-1.5 + i * .32, y + (i % 2 ? .05 : -.05)]), true).slice(0, 50), [1.7, y - .22], [-1.5, y - .22]], 0, j ? "g" : "n"])],
  "Tu viaje": gira([[[[-.1, .3], [.1, .3], [1.25, -.32], [1.25, -.52], [.1, -.22], [-.1, -.22], [-1.25, -.52], [-1.25, -.32]], .5, "c"], [[[-.08, -.78], [.08, -.78], [.52, -1.06], [.52, -1.2], [-.52, -1.2], [-.52, -1.06]], .4, "c"], [S([[0, 1.3], [.15, 1.02], [.18, .4], [.17, -.5], [.05, -1.25], [-.05, -1.25], [-.17, -.5], [-.18, .4], [-.15, 1.02]]), .8, "h"], [[[-.11, .98], [.11, .98], [.08, 1.12], [-.08, 1.12]], 0, "n"], ...[.6, .35, .1, -.15, -.4].map(y => [O(0, y, .055, .055, 14), 0, "n"]), ...[-.62, .62].map(x => [R(x - .08, -.12, .16, .34, .07), .3, "n"])], -.95),
  "Tu maleta": [[tubo([[-.3, .5], [-.3, 1.15], [.3, 1.15], [.3, .5]], .1), 0, "n"], [R(-.72, -.85, 1.44, 1.45, .18), 1.8, "c"], ...[-.4, 0, .4].map(x => raya([x, -.75], [x, .5])), [R(-.3, -.1, .6, .28, .06), 0, "h"], [R(-.6, -1.02, .22, .18, .05), 0, "n"], [R(.38, -1.02, .22, .18, .05), 0, "n"]],
  "Tu coche": [[[[-.72, .05], [-.38, .58], [.4, .58], [.85, .05]], 1.8, "h"], [S([[-1.3, -.4], [-1.32, -.05], [-1, .1], [0, .1], [.85, .1], [1.3, -.08], [1.36, -.4], [0, -.45]]), 1.8, "c"], [[[-.54, .13], [-.3, .48], [-.03, .48], [-.03, .13]], 0, "n"], [[[.06, .13], [.06, .48], [.35, .48], [.64, .13]], 0, "n"], raya([.02, .1], [.02, -.38]), [R(.1, -.06, .18, .05), 0, "n"], [O(1.2, -.13, .1, .07, 18), 0, "h"], ...rueda(-.75, -.45, .29), ...rueda(.8, -.45, .29)],
  "Tu café": [[O(0, -.8, 1.15, .17), .3, "h"], [O(.68, .02, .42, .4), .6, "c"], [O(.68, .02, .22, .21), 0, "g"], [[[-.75, .5], [.75, .5], [.68, -.35], [.42, -.76], [-.42, -.76], [-.68, -.35]], 0, "c"], [O(0, .5, .75, .15), 0, "n"], ...[-.35, 0, .35].map(x => raya(...S([[x, .75], [x + .1, .92], [x - .1, 1.1], [x, 1.3]], true)))],
  "Tu luz": [...Array.from({ length: 7 }, (_, i) => { const a = -.25 + i * (Math.PI + .5) / 6; return [tubo([[1.02 * Math.cos(a), .3 + 1.02 * Math.sin(a)], [1.32 * Math.cos(a), .3 + 1.32 * Math.sin(a)]], .07), 0, "c"] }), [S([[0, 1.08], [.55, .85], [.76, .32], [.56, -.15], [.32, -.55], [-.32, -.55], [-.56, -.15], [-.76, .32], [-.55, .85]]), .6, "h"], raya([-.16, -.55], [-.26, .2], [-.09, .05], [0, .25], [.09, .05], [.26, .2], [.16, -.55]), ...[-.72, -.88].map(y => [R(-.32, y, .64, .15, .06), .5, "n"]), [R(-.17, -1, .34, .12, .05), .3, "n"]],
  "Tu agua": [[R(-1.2, .2, .22, .75), .6, "n"], [tubo([[-1, .58], [.45, .58], [.62, .42], [.62, .05]], .36), .9, "h"], [R(-.35, .76, .18, .26), .3, "n"], [R(-.65, 1, .78, .16, .07), .5, "c"], [gota(.62, -.5, .32), .4, "c"]],
  "Tu móvil": [[R(-.56, -1.1, 1.12, 2.2, .18), .9, "n"], [R(-.47, -.94, .94, 1.86, .08), 0, "h"], [R(-.37, .28, .74, .5, .05), 0, "c"], ...[0, 1, 2].flatMap(i => [0, 1].map(j => [R(-.37 + i * .27, -.1 - j * .3, .2, .2, .04), 0, i === j ? "c" : "g"])), [R(-.37, -.8, .74, .2, .08), 0, "n"], [R(-.14, .97, .28, .06, .03), 0, "g"]],
  "Tu cine": [...[[-.5, .55], [.5, .55], [-.2, .62], [.22, .66], [0, .85], [-.4, .82], [.42, .85]].map(([x, y]) => [S(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU + x * 3, r = i % 2 ? .28 : .19; return [x + r * Math.cos(a), y + r * Math.sin(a)] })), 0, "h"]), [[[-.78, .45], [.78, .45], [.55, -1], [-.55, -1]], 1, "h"], ...[-2, 0, 2].map(i => [[[i * .312 - .156, .45], [i * .312 + .156, .45], [i * .22 + .11, -1], [i * .22 - .11, -1]], 0, "c"])],
  "Tu gimnasio": [[R(-1.35, -.09, 2.7, .18, .06), .4, "h"], ...[[-1.12, .42, "n"], [-.86, .68, "c"], [.62, .68, "c"], [.88, .42, "n"]].map(([x, h, c]) => [R(x, -h, .24, h * 2, .08), 1.8, c])],
  "Tus juegos": [[S([[-.85, .5], [0, .42], [.85, .5], [1.2, .05], [1.3, -.6], [1, -.75], [.6, -.28], [0, -.25], [-.6, -.28], [-1, -.75], [-1.3, -.6], [-1.2, .05]]), .9, "h"], [[[-.8, .32], [-.66, .32], [-.66, .2], [-.54, .2], [-.54, .06], [-.66, .06], [-.66, -.06], [-.8, -.06], [-.8, .06], [-.92, .06], [-.92, .2], [-.8, .2]], 0, "n"], ...[[.73, .28], [.73, -.02], [.58, .13], [.88, .13]].map(([x, y]) => [O(x, y, .075, .075, 18), 0, "c"]), ...[-.3, .3].map(x => [O(x, -.05, .16), .15, "n"]), [R(-.14, .2, .28, .09, .04), 0, "c"]],
  "Tu ropa": [[[[-.35, .85], [-.18, .66], [0, .6], [.18, .66], [.35, .85], [.75, .7], [1.25, .15], [.9, -.15], [.62, .12], [.62, -.95], [-.62, -.95], [-.62, .12], [-.9, -.15], [-1.25, .15], [-.75, .7]], .5, "c"], raya([.62, .12], [.6, .45]), raya([-.62, .12], [-.6, .45]), raya(...S([[-.45, .81], [-.22, .56], [0, .5], [.22, .56], [.45, .81]], true)), [[[0, .2], [.28, -.4], [.12, -.4], [0, -.12], [-.12, -.4], [-.28, -.4]], 0, "h"]],
  "Tus zapatillas": [[[[-1.2, .62], [-.95, .55], [-.5, .68], [-.05, .15], [.65, -.12], [1.15, -.25], [1.28, -.5], [-1.2, -.5]], .8, "c"], [[[-1.2, .62], [-.95, .55], [-.85, -.5], [-1.2, -.5]], 0, "n"], ...[0, 1, 2].map(i => [tubo([[-.42 + i * .2, .48 - i * .2], [-.62 + i * .2, .26 - i * .2]], .08), 0, "h"]), [S([[-.55, -.3], [0, -.35], [.6, -.18], [0, -.2]]), 0, "h"], [R(-1.27, -.72, 2.62, .26, .12), .8, "h"]],
  "Tu regalo": [[R(-.85, -.95, 1.7, 1.2), 1.5, "h"], [R(-.17, -.95, .34, 1.2), 0, "c"], [R(-1, .2, 2, .35), 1.7, "h"], [R(-.17, .2, .34, .35), 0, "c"], [S([[.05, .58], [.35, .95], [.72, 1], [.65, .66]]), .4, "c"], [S([[-.05, .58], [-.35, .95], [-.72, 1], [-.65, .66]]), .4, "c"], [O(0, .64, .13), .3, "n"]],
  "Tu gato": [[[[-.85, .25], [-.8, 1.05], [-.2, .68]], .5, "n"], [[[.2, .68], [.8, 1.05], [.85, .25]], .5, "n"], [O(0, 0, .98, .8), .5, "h"], ...[-.4, .4].flatMap(x => [[O(x, .12, .17, .21), 0, "n"], [O(x + .05, .2, .05, .06, 14), 0, "h"]]), [[[-.1, -.16], [.1, -.16], [0, -.28]], 0, "c"], raya(...S([[-.22, -.36], [-.1, -.43], [0, -.28], [.1, -.43], [.22, -.36]], true)), ...[-1, 1].flatMap(l => [-.12, -.28].map(y => raya([l * .55, y - .04], [l * 1.25, y * 1.6 + .1])))],
  "Tu farmacia": [[tubo([[-.35, .5], [-.35, .85], [.35, .85], [.35, .5]], .13), 0, "n"], [R(-1.05, -.85, 2.1, 1.42, .16), 1.3, "h"], [[[-.17, .37], [.17, .37], [.17, .03], [.51, .03], [.51, -.31], [.17, -.31], [.17, -.65], [-.17, -.65], [-.17, -.31], [-.51, -.31], [-.51, .03], [-.17, .03]], .25, "c"]],
  "Tu tren": [[tubo([[-.5, -.8], [-.95, -1.2]], .08), 0, "n"], [tubo([[.5, -.8], [.95, -1.2]], .08), 0, "n"], raya([-.75, -1.02], [.75, -1.02]), [R(-.75, -.8, 1.5, 1.85, .32), 2.4, "c"], [R(-.57, .05, 1.14, .62, .12), 0, "n"], raya([0, .05], [0, .67]), [R(-.3, .77, .6, .15, .05), 0, "h"], ...[-.48, .48].map(x => [O(x, -.35, .14), 0, "h"]), [R(-.6, -.75, 1.2, .16, .05), 0, "n"]],
  "Tu bici": [...[-.8, .8].flatMap(x => [[O(x, -.35, .56), 0, "n"], [O(x, -.35, .46), 0, "g"], ...[0, 1, 2, 3].map(i => raya([x + .46 * Math.cos(i * TAU / 8), -.35 + .46 * Math.sin(i * TAU / 8)], [x - .46 * Math.cos(i * TAU / 8), -.35 - .46 * Math.sin(i * TAU / 8)]))]), ...[[[-.8, -.35], [-.32, .35]], [[-.8, -.35], [-.08, -.38]], [[-.08, -.38], [-.38, .52]], [[-.08, -.38], [.55, .35]], [[-.32, .35], [.55, .35]], [[.8, -.35], [.48, .66]]].map(p => [tubo(p, .1), 0, "c"]), [R(-.62, .5, .46, .12, .05), 0, "n"], [tubo([[.26, .74], [.48, .66], [.72, .74]], .09), 0, "n"], [O(-.08, -.38, .14), 0, "h"]],
  "Tu cumple": [...[-.42, 0, .42].flatMap(x => [[R(x - .05, .3, .1, .45), 0, "h"], [gota(x, .88, .1), 0, "c"]]), [R(-.72, -.18, 1.44, .52, .08), 1, "h"], [R(-1.05, -.85, 2.1, .7, .08), 1, "c"], [[[-1.05, -.15], [1.05, -.15], [1.05, -.35], ...S(Array.from({ length: 9 }, (_, i) => [1.05 - i * .2625, i % 2 ? -.52 : -.35]), true), [-1.05, -.35]], 0, "h"], [O(0, -1, 1.35, .13), 0, "n"]],
  "Tu pizza": [[[[-.92, .55], [.92, .55], [0, -1.1]], .8, "h"], [R(-1.08, .45, 2.16, .34, .16), .8, "c"], ...[[-.4, .15, .19], [.36, .2, .17], [.02, -.32, .18]].map(([x, y, r]) => [O(x, y, r), 0, "c"]), ...[[0, .22], [-.18, -.12], [.27, -.12], [0, -.68]].map(([x, y]) => [O(x, y, .06, .06, 14), 0, "n"])],
  "Tus copas": [[tubo([[.1, .1], [.72, 1.25]], .06), 0, "n"], [[[-.9, .72], [.9, .72], [.06, -.18], [-.06, -.18]], .5, "h"], [[[-.66, .47], [.66, .47], [.06, -.18], [-.06, -.18]], 0, "c"], [O(-.85, .72, .27), .2, "c"], [O(-.85, .72, .18), 0, "h"], [R(-.045, -.85, .09, .68), .2, "n"], [O(0, -.9, .55, .1), .2, "n"]],
  "Tu gasolina": [[tubo([[.4, -.4], [.85, -.4], [.95, -.25], [.95, .42], [.72, .78]], .09), 0, "n"], [[[.62, .7], [.8, .9], [1.05, .62], [.95, .4]], .3, "c"], [R(-.8, -.85, 1.2, 1.9, .1), 1.2, "c"], [R(-.62, .3, .84, .56, .06), 0, "h"], [gota(-.2, -.35, .24), 0, "n"], [R(-1, -1.05, 1.6, .22), 1.3, "n"]],
  "Tu música": [[tubo(O(0, .05, .95, .95, 30, 0, Math.PI), .17), .6, "n"], ...[-1, 1].flatMap(l => [[R(l * .92 - .24, -.75, .48, .88, .18), .8, "c"], [R(l * .92 - .11, -.55, .22, .48, .08), 0, "h"]])],
  "Tus seguros": [[tubo([[0, 0], [0, -.85], [.1, -1.02], [.28, -1.02], [.36, -.85]], .09), 0, "n"], [[...O(0, 0, 1.25, .95, 30, 0, Math.PI), ...[-1, -.6, -.2, .2, .6, 1].slice(0, 5).flatMap(x => [[x * 1.25 + .12, .13], [x * 1.25 + .25, .17], [x * 1.25 + .38, .13], [x * 1.25 + .5, 0]])], .6, "c"], raya([0, .95], [-.75, 0]), raya([0, .95], [-.25, 0]), raya([0, .95], [.25, 0]), raya([0, .95], [.75, 0]), [R(-.05, .92, .1, .2, .03), 0, "n"]],
  "Tu nómina": [...[-.62, -.38, -.14].map(y => [R(-1.25, y, 2.5, .95, .06), .5, "h"]), [R(-1.1, -.01, 2.2, .69, .04), 0, "g"], [O(0, .335, .29), 0, "c"], [tubo(O(.03, .335, .14, .15, 18, .8, TAU - .8), .045), 0, "n"], ...[.3, .37].map(y => [tubo([[-.18, y], [.05, y]], .035), 0, "n"]), ...[-.85, .85].map(x => [O(x, .335, .09, .09, 18), 0, "h"])],
  "Tu renta": [[R(-.75, -1.05, 1.5, 2.1, .06), .8, "h"], [R(-.58, .6, .75, .24), 0, "c"], ...[.35, .15, -.05, -.25].map(y => raya([-.58, y], [.58, y])), [O(.4, -.62, .36), .3, "c"], [tubo([[.22, -.62], [.36, -.77], [.6, -.46]], .09), 0, "h"]],
  "Tu mes": [[R(-1.1, -.95, 2.2, 1.75, .1), .9, "h"], [R(-1.1, .4, 2.2, .42, .1), 0, "c"], ...[-.6, .6].map(x => [R(x - .06, .62, .12, .42, .05), 0, "n"]), ...[0, 1, 2].flatMap(j => [0, 1, 2, 3, 4].map(i => [R(-.93 + i * .39, .04 - j * .4, .28, .26, .03), 0, j === 2 && i === 4 ? "c" : j * 5 + i < 8 ? "n" : "g"]))],
  "Tu ahorro": [[O(-.05, 1.02, .24), .3, "h"], ...[-.62, .42].map(x => [R(x, -.95, .28, .5, .06), .5, "n"]), [S([[-1.02, .1], [-1.25, .3], [-1.3, .05], [-1.15, .12]]), 0, "n"], [[[.35, .5], [.75, .92], [.82, .35]], .3, "n"], [S([[-1.02, 0], [-.7, .5], [0, .66], [.65, .48], [.95, .05], [.65, -.5], [0, -.66], [-.7, -.52]]), .7, "c"], [R(.78, -.28, .4, .42, .12), .4, "h"], ...[.9, 1.04].map(x => [O(x, -.07, .035, .07, 12), 0, "n"]), [O(.6, .2, .07, .07, 16), 0, "n"], [R(-.28, .5, .46, .07, .03), 0, "n"]],
  "Tu hipoteca": gira([[R(-.3, -.12, 1.65, .24), .7, "h"], [R(.75, -.45, .18, .36), .7, "h"], [R(1.08, -.55, .2, .46), .7, "h"], [O(-.75, 0, .6), .8, "c"], [O(-.88, 0, .22), 0, "g"]], .35),
  "Tu Bicho": [[R(-1.25, -.75, 2.5, 1.5, .74), .9, "n"], ...[-.38, .38].map(x => [R(x - .12, -.3, .24, .66, .11), 0, "c"])]
};
// Prepara: mismo tamaño, centradas y todas con el mismo número de puntos, conservando las esquinas.
const FONDO = [.21, .13], COLOR = { g: [185, 185, 185], c: [255, 88, 65], n: [32, 32, 32], h: [239, 236, 229] };
const FIGS = Object.entries(FIGURAS).map(([nombre, piezas]) => {
  const xs = [], ys = []; piezas.forEach(([p, f]) => p.forEach(([x, y]) => { xs.push(x, x + f * FONDO[0]); ys.push(y, y + f * FONDO[1]) }));
  const a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), e = Math.min(3 / (b - a), 2.1 / (d - c));
  return [nombre, piezas.map(([p, f, col]) => {
    let q = p.map(([x, y]) => [(x - (a + b) / 2) * e, (y - (c + d) / 2) * e, 1]);
    if (q.reduce((s, u, i) => { const v = q[(i + 1) % q.length]; return s + u[0] * v[1] - v[0] * u[1] }, 0) < 0) q.reverse();
    const ini = q.reduce((m, u, i) => u[0] + u[1] < q[m][0] + q[m][1] ? i : m, 0); q = [...q.slice(ini), ...q.slice(0, ini)];
    if (q.length > 24) q.forEach(u => u[2] = 0);
    if (q.length > PTS) q = Array.from({ length: PTS }, (_, i) => q[Math.floor(i * q.length / PTS)]);
    while (q.length < PTS) { let m = 0, l = -1; q.forEach((u, i) => { const v = q[(i + 1) % q.length], k = Math.hypot(u[0] - v[0], u[1] - v[1]); if (k > l + 1e-9) { l = k; m = i } }); const u = q[m], v = q[(m + 1) % q.length]; q.splice(m + 1, 0, [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, 0]) }
    return { p: q, f: f * e, c: COLOR[col], o: q.reduce((s, u) => [s[0] + u[0] / q.length, s[1] + u[1] / q.length], [0, 0]) };
  })];
});
const nace = z => ({ p: z.p.map(() => [z.o[0], z.o[1], 0]), f: 0, c: z.c });
const lienzo = $("alambre"), cx = lienzo.getContext("2d"), CICLO = 3000, CAMBIO = 1200;
let visible = true, cuadro = 0, reloj = 0, antes = 0, figVista = -1, pintado = "";
const lista = document.querySelectorAll(".lista li");
function pinta(t) {
  const w = lienzo.clientWidth, h = lienzo.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || !h) return;
  const c = Math.floor(t / CICLO), i = c % FIGS.length, j = (i + 1) % FIGS.length, m = lim((t % CICLO - (CICLO - CAMBIO)) / CAMBIO), v = m > .5 ? j : i, l = Math.floor(t / 1100) % lista.length;
  if (v !== figVista) { figVista = v; $("figN").textContent = String(v + 1).padStart(2, "0"); $("figT").textContent = FIGS[v][0] }
  lista.forEach((x, k) => x.classList.toggle("on", k === l));
  const clave = [i, m, w, h, d].join(); if (clave === pintado) return; pintado = clave;
  if (lienzo.width !== Math.round(w * d) || lienzo.height !== Math.round(h * d)) { lienzo.width = Math.round(w * d); lienzo.height = Math.round(h * d) }
  cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, w, h); cx.strokeStyle = "#202020"; cx.lineJoin = "round";
  const A = FIGS[i][1], B = FIGS[j][1], n = m ? Math.max(A.length, B.length) : A.length, e = Math.min(w * .285, h * .37), fino = w < 700 ? .6 : .8, grueso = w < 700 ? 1.6 : 2.2;
  for (let z = 0; z < n; z++) {
    const a = A[z] || nace(B[z]), b = B[z] || nace(A[z]), k = m ? suave(lim(m * 1.5 - z / n * .5)) : 0, mez = (x, y) => x + (y - x) * k;
    if (k === 0 && !A[z] || k === 1 && !B[z]) continue;
    const p = a.p.map((u, q) => [w / 2 + mez(u[0], b.p[q][0]) * e, h / 2 - mez(u[1], b.p[q][1]) * e]), f = mez(a.f, b.f), fx = f * FONDO[0] * e, fy = -f * FONDO[1] * e;
    cx.fillStyle = `rgb(${a.c.map((x, q) => Math.round(mez(x, b.c[q])))})`;
    if (f > .01) {
      cx.beginPath(); p.forEach((u, q) => { const s = p[(q + 1) % PTS], o = [u, s, [s[0] + fx, s[1] + fy], [u[0] + fx, u[1] + fy]]; if ((s[0] - u[0]) * fy - (s[1] - u[1]) * fx < 0) o.reverse(); o.forEach((r, y) => y ? cx.lineTo(...r) : cx.moveTo(...r)); cx.closePath() });
      const relleno = cx.fillStyle; cx.fillStyle = "#b9b9b9"; cx.fill(); cx.fillStyle = relleno;
      cx.lineWidth = fino; cx.globalAlpha = .55; cx.beginPath(); p.forEach(u => { cx.moveTo(...u); cx.lineTo(u[0] + fx, u[1] + fy) }); cx.stroke(); cx.globalAlpha = 1;
      cx.lineWidth = grueso * .7; cx.beginPath(); p.forEach((u, q) => { if ((k < .5 ? a : b).p[q][2]) { cx.moveTo(...u); cx.lineTo(u[0] + fx, u[1] + fy) } }); p.forEach((u, q) => cx[q ? "lineTo" : "moveTo"](u[0] + fx, u[1] + fy)); cx.closePath(); cx.stroke();
    }
    cx.beginPath(); p.forEach((u, q) => cx[q ? "lineTo" : "moveTo"](...u)); cx.closePath(); cx.fill(); cx.lineWidth = grueso; cx.stroke();
  }
}
function bucle(t) { cuadro = 0; if (quieto || !visible || document.hidden) return; reloj += lim(t - antes, 0, 60); antes = t; pinta(reloj); cuadro = requestAnimationFrame(bucle) }
function arranca() { if (!cuadro && !quieto && visible) { antes = performance.now(); cuadro = requestAnimationFrame(bucle) } }
new IntersectionObserver(([e]) => { visible = e.isIntersecting; arranca() }).observe(lienzo);
document.addEventListener("visibilitychange", arranca);
new ResizeObserver(() => { if (quieto) pinta(reloj) }).observe(lienzo);

/* ---------- apuntes que corren en la columna ---------- */
const QUE = ["LUZ", "SUPER", "CINE", "GASOLINA", "NOMINA", "FIBRA", "FARMACIA", "BAR", "GIMNASIO", "AGUA", "REGALO", "TREN"];
const fila = () => { const q = QUE[Math.random() * QUE.length | 0], v = q === "NOMINA" ? "+2.248,38" : "-" + (4 + Math.random() * 90).toFixed(2).replace(".", ","); return q.padEnd(11) + v.padStart(10) };
const filas = Array.from({ length: 5 }, fila); const apuntes = $("apuntes"); apuntes.textContent = filas.join("\n");
setInterval(() => { if (quieto || !visible || document.hidden) return; filas.shift(); filas.push(fila()); apuntes.textContent = filas.join("\n") }, 700);

/* ---------- quieto o en marcha ---------- */
function ponQuieto(q) { quieto = q; raiz.classList.toggle("quieto", q); $("parar").textContent = q ? "Activar movimiento" : "Parar movimiento"; if (q) reloj = Math.floor((reloj + CAMBIO / 2) / CICLO) * CICLO; avanza(); q ? pinta(reloj) : arranca() }
$("parar").onclick = () => ponQuieto(!quieto); pideQuieto.addEventListener("change", e => ponQuieto(e.matches));

/* ---------- Bicho ---------- */
const bi = $("bi"), globo = $("globo");
addEventListener("pointermove", e => {
  if (quieto) return;
  const r = bi.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return;
  const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 260);
  bi.style.setProperty("--ox", dx / l * 6 * k + "px"); bi.style.setProperty("--oy", dy / l * 5 * k + "px");
}, { passive: true });
const DICE = {
  mes: ["Vas bien.", "Acabas diciembre con 2.192\u00a0€. Y ya he contado la hipoteca, los recibos y los regalos.", "feliz"],
  lisboa: ["¡Vete!", "Aparto los 400\u00a0€ y acabas el mes con 1.792\u00a0€. Tu colchón de 1.728\u00a0€ ni se entera.", "feliz"],
  movil: ["¡Ni hablar!", "Con Lisboa ya apartado, te quedarías en 1.342\u00a0€. Te comes el colchón.", "no"],
  hipo: ["En 2052.", "Si sigues el plan, 4 años y 1 mes antes. Y te ahorras 32.287\u00a0€ en intereses.", "feliz"],
  secreto: ["Secreto.", "Te cuento todo lo que hago. Cómo lo hago, no.", "no"]
};
const botones = document.querySelectorAll(".bPreg button");
botones.forEach(b => b.onclick = () => {
  const [t, s, c] = DICE[b.dataset.q]; botones.forEach(x => x.setAttribute("aria-pressed", x === b));
  $("gloT").textContent = t; $("gloS").textContent = s; bi.dataset.c = ""; globo.classList.remove("salta"); void globo.offsetWidth; globo.classList.add("salta"); bi.dataset.c = c;
  if (innerWidth <= 900) globo.scrollIntoView({ block: "center", behavior: quieto ? "auto" : "smooth" });
});

/* ---------- calculadora ---------- */
function prestamo(capital, interes, anos, extra, durante) {
  const r = interes / 1200, n = anos * 12, cuota = Math.round(capital * r / (1 - (1 + r) ** -n) * 100) / 100, saldos = [capital];
  let c = capital, meses = 0, intereses = 0;
  while (c > .005 && meses < n) {
    if (extra && meses && meses % 6 === 0 && meses <= durante * 12) { c = Math.max(0, c - extra / 2); if (!c) break }
    meses++; const z = Math.round(c * r * 100) / 100; intereses += z; c = meses === n ? 0 : Math.max(0, c + z - cuota); saldos.push(c);
  }
  return { cuota, meses, intereses, saldos };
}
const plural = (n, u, v) => `${n} ${n === 1 ? u : v}`;
const tiempo = m => { const a = Math.floor(m / 12), r = m % 12; return [a && plural(a, "año", "años"), r && plural(r, "mes", "meses")].filter(Boolean).join(" y ") };
const campos = ["iC", "iN", "iI", "iE", "iA"].map($);
function calcula() {
  const [C, n, I, E, A] = campos.map(c => +c.value), sin = prestamo(C, I, n, 0, 0), con = prestamo(C, I, n, E, A), menos = sin.meses - con.meses;
  campos.forEach(c => c.style.setProperty("--v", (c.value - c.min) / (c.max - c.min) * 100 + "%"));
  const txt = [mil(C) + "\u00a0€", plural(n, "año", "años"), I.toFixed(1).replace(".", ",") + "\u00a0%", mil(E) + "\u00a0€", plural(A, "año", "años")];
  ["oC", "oN", "oI", "oE", "oA"].forEach((o, i) => { $(o).textContent = txt[i]; campos[i].setAttribute("aria-valuetext", txt[i]) });
  const pts = s => s.saldos.filter((_, i) => i % 3 === 0 || i === s.saldos.length - 1).map((v, i, l) => [(i === l.length - 1 ? s.saldos.length - 1 : i * 3) / sin.meses * 1000, 415 - v / C * 405].map(x => x.toFixed(1)).join(","));
  const a = pts(sin), b = pts(con), g = $("cSvg"); g.querySelector(".sin").setAttribute("points", a.join(" ")); g.querySelector(".con").setAttribute("points", b.join(" ")); g.querySelector(".aho").setAttribute("points", [...a, ...b.slice().reverse()].join(" "));
  $("eSin").textContent = plural(n, "año", "años"); $("eCon").style.left = con.meses / sin.meses * 100 + "%"; $("eCon").textContent = menos ? tiempo(con.meses) : ""; $("eSin").style.opacity = menos && menos / sin.meses * g.clientWidth < 80 ? 0 : 1;
  $("rI").textContent = mil(sin.intereses) + "\u00a0€"; $("rA").textContent = mil(sin.intereses - con.intereses) + "\u00a0€"; $("rT").textContent = menos ? tiempo(menos) + " antes" : "cuando dice el banco";
}
campos.forEach(c => c.addEventListener("input", calcula)); calcula();

/* ---------- vídeo y compartir ---------- */
const peli = $("peli"), formato = matchMedia("(max-width:700px) and (orientation:portrait)");
function ponVideo() { if (!peli.paused || peli.currentTime) return; const f = formato.matches ? "movil" : "pc"; peli.poster = `video/portada-${f}.jpg`; peli.src = `video/akantor-spend-${f}.mp4` }
ponVideo(); formato.addEventListener("change", ponVideo);
$("compartir").onclick = async () => {
  const url = location.href.split("#")[0];
  try { if (navigator.share) await navigator.share({ title: document.title, url }); else { await navigator.clipboard.writeText(url); $("compT").textContent = "Enlace copiado"; setTimeout(() => $("compT").textContent = "Compartir", 2500) } }
  catch (e) { if (e.name !== "AbortError") $("compT").textContent = "Copia la dirección de arriba" }
};

ponQuieto(quieto);
})();
