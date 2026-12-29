import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/* Las piezas nacen oprimidas sobre su sombra y saltan al entrar en pantalla.
   Nunca se ocultan: el texto se lee aunque falle el JS. Lo usan Efectos y la lectura del blog */
export function saltar(elementos, tamano = () => 6) {
  const piezas = [...elementos].filter((el) => el.getBoundingClientRect().top > window.innerHeight);
  if (!piezas.length) return;
  const sombra = new Map(piezas.map((el) => [el, tamano(el)]));
  piezas.forEach((el) => gsap.set(el, { x: sombra.get(el), y: sombra.get(el), boxShadow: "0px 0px 0px 0px #000" }));
  ScrollTrigger.batch(piezas, {
    start: "top 80%",
    once: true,
    onEnter: (lote) =>
      lote.forEach((el, i) => gsap.to(el, { x: 0, y: 0, boxShadow: `${sombra.get(el)}px ${sombra.get(el)}px 0px 0px #000`, duration: 0.45, ease: "back.out(3)", delay: i * 0.08, clearProps: "transform,boxShadow" })),
  });
}
