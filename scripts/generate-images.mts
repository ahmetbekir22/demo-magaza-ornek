/**
 * Ürün görsellerini üretir: node scripts/generate-images.mts
 * Her ürün bir kez çizilir, renkler katalogdaki hex değerinden türetilir.
 * Çıktı public/products altına yazılır ve depoya eklenir.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";

// Katalog "@/..." yolunu kullanıyor; Node bu kısaltmayı kendisi bilmez.
registerHooks({
  resolve: (specifier, context, next) =>
    specifier.startsWith("@/")
      ? next(
          new URL(`../src/${specifier.slice(2)}.ts`, import.meta.url).href,
          context,
        )
      : next(specifier, context),
});
const { products } = await import("@/data/products");

const W = 600;
const H = 800;

/** amount < 0 karartır, > 0 açar. */
function shade(hex: string, amount: number): string {
  const target = amount < 0 ? 0 : 255;
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16);
    return Math.round(value + (target - value) * Math.abs(amount));
  });
  return `#${channels.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

type Tone = {
  base: string;
  dark: string;
  deep: string;
  light: string;
  line: string;
};
type Art = (tone: Tone) => string;
/** Sırasıyla: önden, ikinci açı, yakın plan (önden çizimin büyütülmüşü), ortamda. */
type Drawing = {
  front: Art;
  second: Art;
  closeUp: { x: number; y: number; zoom: number };
  scene: Art;
};

const at = (x: number, y: number, scale: number, art: string, rotate = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${scale})">${art}</g>`;
/** Çizimi (300,400) merkezine göre yerleştirir. */
const place = (x: number, y: number, scale: number, art: string, rotate = 0) =>
  at(x, y, scale, `<g transform="translate(-300 -400)">${art}</g>`, rotate);
const shadow = (cx: number, cy: number, rx: number, ry = 14) =>
  `<g filter="url(#soft)"><ellipse cx="${cx}" cy="${cy + 2}" rx="${rx * 1.05}" ry="${ry * 1.3}" fill="#1b2230" opacity=".22"/><ellipse cx="${cx}" cy="${cy - 2}" rx="${rx * 0.86}" ry="${ry * 0.6}" fill="#1b2230" opacity=".35"/></g>`;

// --- Giysiler ---

type Garment = { sleeves: "long" | "short"; detail: Art; neck: Art };

function garment({ sleeves, detail, neck }: Garment): Art {
  return (t) => {
    const body =
      "M222 205 C250 226 350 226 378 205 L440 236 C446 330 442 520 448 628 C400 644 200 644 152 628 C158 520 154 330 160 236 Z";
    const sleeve =
      sleeves === "long"
        ? "M160 236 C126 262 112 330 98 430 C90 490 84 540 82 590 L134 600 C142 540 152 470 163 400 Z"
        : "M160 236 C126 256 98 306 78 362 L146 392 C152 378 158 362 162 346 Z";
    const cuff =
      sleeves === "long"
        ? `<path d="M84 566 L82 590 L134 600 L137 575 Z" fill="${t.dark}"/>`
        : `<path d="M83 350 L78 362 L146 392 L151 380 Z" fill="${t.dark}"/>`;
    const side = `<path d="${sleeve}" fill="url(#cloth)" stroke="${t.line}" stroke-width="2"/>${cuff}`;
    return `<g><ellipse cx="300" cy="626" rx="150" ry="20" fill="#1b2230" opacity=".28" filter="url(#soft)"/>${side}<g transform="translate(600 0) scale(-1 1)">${side}</g>
      <path d="${body}" fill="url(#cloth)" stroke="${t.line}" stroke-width="2"/>
      <g filter="url(#fold)" fill="none" stroke-linecap="round"><path d="M178 320 C192 420 176 520 190 620 M422 320 C410 420 428 520 408 620 M240 440 C248 520 232 580 242 630 M352 460 C344 530 362 580 352 632" stroke="${t.deep}" stroke-width="13" opacity=".5"/><path d="M206 330 C214 420 204 520 214 618 M396 350 C388 440 398 530 384 620 M272 450 C278 520 266 590 274 628" stroke="${t.light}" stroke-width="12" opacity=".75"/></g>
      <path d="${body}" fill="url(#weave)"/>${detail(t)}${neck(t)}</g>`;
  };
}

const hanger = `<path d="M300 176 C300 150 322 150 322 132 C322 112 292 110 290 130" fill="none" stroke="#6a7285" stroke-width="6" stroke-linecap="round"/><path d="M190 226 L300 176 L410 226" fill="none" stroke="#b08a5b" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`;

const rail = (art: string) =>
  `<rect x="0" y="136" width="600" height="9" fill="#6a7285"/>
   <g opacity=".5">${place(545, 445, 0.92, hanger + art)}</g>${place(265, 440, 1, hanger + art)}
   <rect x="0" y="742" width="600" height="58" fill="#c9d1de"/>`;

const button = (y: number, t: Tone) =>
  `<circle cx="300" cy="${y}" r="5.5" fill="${t.light}" stroke="${t.deep}" stroke-width="1.5"/>`;

const shirtCollar: Art = (t) =>
  `<path d="M232 206 C260 190 340 190 368 206 L300 246 Z" fill="${t.deep}"/>
   <path d="M230 202 C222 214 220 226 222 240 L268 272 L300 240 C268 232 244 220 230 202 Z" fill="${t.light}" stroke="${t.line}" stroke-width="2"/>
   <path d="M370 202 C378 214 380 226 378 240 L332 272 L300 240 C332 232 356 220 370 202 Z" fill="${t.light}" stroke="${t.line}" stroke-width="2"/>`;
const shirtFront = garment({
  sleeves: "long",
  neck: shirtCollar,
  detail: (t) =>
    `<path d="M288 240 L288 639 M312 240 L312 639" stroke="${t.line}" stroke-width="1.5" opacity=".7"/>
     ${[284, 344, 404, 464, 524, 584].map((y) => button(y, t)).join("")}
     <path d="M342 326 H410 V392 L376 406 L342 392 Z" fill="${t.base}" stroke="${t.line}" stroke-width="2"/><path d="M342 340 H410" stroke="${t.line}" stroke-width="1.5" opacity=".7"/>`,
});
const shirtBack = garment({
  sleeves: "long",
  neck: (t) =>
    `<path d="M226 206 C250 188 350 188 374 206 C352 226 248 226 226 206 Z" fill="${t.light}" stroke="${t.line}" stroke-width="2"/>`,
  detail: (t) =>
    `<path d="M160 282 C240 296 360 296 440 282" fill="none" stroke="${t.line}" stroke-width="2"/><path d="M292 292 L292 636 M308 292 L308 636" stroke="${t.dark}" stroke-width="2.5" opacity=".7"/>`,
});

const crewNeck =
  (depth: number): Art =>
  (t) =>
    `<path d="M224 206 C250 ${190} 350 ${190} 376 206 C352 ${depth} 248 ${depth} 224 206 Z" fill="${t.deep}"/>
   <path d="M222 205 C246 ${depth + 14} 354 ${depth + 14} 378 205 L364 199 C346 ${depth - 8} 254 ${depth - 8} 236 199 Z" fill="${t.light}" stroke="${t.line}" stroke-width="2"/>`;
const hem: Art = (t) =>
  `<path d="M153 612 C200 628 400 628 447 612" fill="none" stroke="${t.line}" stroke-width="1.5" stroke-dasharray="5 4" opacity=".8"/>`;
const teeFront = garment({
  sleeves: "short",
  detail: hem,
  neck: crewNeck(256),
});
const teeBack = garment({ sleeves: "short", detail: hem, neck: crewNeck(218) });

const ribs = (
  x1: number,
  x2: number,
  y1: number,
  y2: number,
  t: Tone,
  step = 11,
) =>
  Array.from(
    { length: Math.floor((x2 - x1) / step) },
    (_, i) => x1 + step * (i + 0.5),
  )
    .map((x) => `M${x} ${y1} V${y2}`)
    .join(" ")
    .replace(
      /^(.*)$/,
      `<path d="$1" stroke="${t.deep}" stroke-width="2.5" opacity=".55"/>`,
    );
const cable = (x: number, t: Tone) =>
  Array.from({ length: 11 }, (_, i) => 262 + i * 30)
    .map(
      (y) =>
        `<path d="M${x - 12} ${y} C${x - 12} ${y + 15} ${x + 12} ${y + 15} ${x + 12} ${y + 30} M${x + 12} ${y} C${x + 12} ${y + 15} ${x - 12} ${y + 15} ${x - 12} ${y + 30}" fill="none" stroke="${t.deep}" stroke-width="3.5" opacity=".6"/>`,
    )
    .join("");
const turtleneck: Art = (t) =>
  `<path d="M236 214 C232 190 238 166 244 150 C270 140 330 140 356 150 C362 166 368 190 364 214 C340 232 260 232 236 214 Z" fill="${t.light}" stroke="${t.line}" stroke-width="2"/>${ribs(246, 356, 156, 218, t, 10)}`;
const sweaterHem: Art = (t) =>
  `<path d="M152 592 C200 606 400 606 448 592 L448 628 C400 644 200 644 152 628 Z" fill="${t.dark}"/>${ribs(158, 444, 604, 632, t)}`;
const sweaterFront = garment({
  sleeves: "long",
  neck: turtleneck,
  detail: (t) => cable(236, t) + cable(300, t) + cable(364, t) + sweaterHem(t),
});
const sweaterBack = garment({
  sleeves: "long",
  neck: turtleneck,
  detail: sweaterHem,
});

// --- Çantalar ---

const packBody =
  "M168 300 C168 206 222 178 300 178 C378 178 432 206 432 300 L440 588 C440 624 424 636 392 636 H208 C176 636 160 624 160 588 Z";
const backpackFront: Art = (t) =>
  `<path d="M262 184 C262 134 338 134 338 184" fill="none" stroke="${t.deep}" stroke-width="15"/>
   <path d="M160 440 C128 446 126 590 162 600 Z M440 440 C472 446 474 590 438 600 Z" fill="${t.dark}" stroke="${t.line}" stroke-width="2"/>
   <path d="${packBody}" fill="url(#cloth)" stroke="${t.line}" stroke-width="2"/><path d="${packBody}" fill="url(#weave)"/>
   <path d="M192 372 C186 252 226 216 300 216 C374 216 414 252 408 372" fill="none" stroke="${t.deep}" stroke-width="7"/>
   <path d="M192 372 C186 252 226 216 300 216 C374 216 414 252 408 372" fill="none" stroke="#c9ced8" stroke-width="2" stroke-dasharray="4 4"/>
   <rect x="196" y="420" width="208" height="176" rx="20" fill="${t.base}" stroke="${t.line}" stroke-width="2.5"/>
   <path d="M204 458 H396" stroke="${t.deep}" stroke-width="8"/><path d="M204 458 H396" stroke="#c9ced8" stroke-width="2" stroke-dasharray="4 4"/>
   <path d="M376 456 V486" stroke="#c8935a" stroke-width="8" stroke-linecap="round"/>
   <rect x="262" y="318" width="76" height="46" rx="5" fill="#c8935a"/><path d="M276 341 H324" stroke="#7d5427" stroke-width="3"/>`;
const backpackBack: Art = (t) =>
  `<path d="M262 184 C262 134 338 134 338 184" fill="none" stroke="${t.deep}" stroke-width="15"/>
   <path d="${packBody}" fill="url(#cloth)" stroke="${t.line}" stroke-width="2"/><path d="${packBody}" fill="url(#weave)"/>
   <rect x="204" y="232" width="192" height="352" rx="26" fill="${t.dark}" opacity=".6"/>
   ${[0, 1].map((i) => `<g transform="${i ? "translate(600 0) scale(-1 1)" : ""}"><path d="M262 214 C206 262 200 400 214 498" fill="none" stroke="${t.line}" stroke-width="42" stroke-linecap="round"/><path d="M262 214 C206 262 200 400 214 498" fill="none" stroke="${t.light}" stroke-width="37" stroke-linecap="round"/><path d="M214 504 L188 606" stroke="${t.deep}" stroke-width="12"/><rect x="198" y="494" width="32" height="20" rx="4" fill="#3b4252"/></g>`).join("")}`;

const strapArc: Art = (t) =>
  `<path d="M176 414 C176 120 424 120 424 414" fill="none" stroke="${t.line}" stroke-width="16"/><path d="M176 414 C176 120 424 120 424 414" fill="none" stroke="${t.dark}" stroke-width="12"/>
   <circle cx="176" cy="414" r="13" fill="none" stroke="#c9a24d" stroke-width="6"/><circle cx="424" cy="414" r="13" fill="none" stroke="#c9a24d" stroke-width="6"/>`;
const purseBody =
  "M154 424 H446 L460 574 C462 606 446 620 418 620 H182 C154 620 138 606 140 574 Z";
const purseFront: Art = (t) =>
  `${strapArc(t)}<path d="${purseBody}" fill="url(#cloth)" stroke="${t.line}" stroke-width="2"/>
   <path d="M150 422 H450 L454 480 C440 540 360 552 300 552 C240 552 160 540 146 480 Z" fill="${t.light}" stroke="${t.line}" stroke-width="2"/>
   <path d="M156 432 H444 L446 478 C432 530 356 542 300 542 C244 542 168 530 154 478 Z" fill="none" stroke="${t.deep}" stroke-width="2" stroke-dasharray="7 5" opacity=".6"/>
   <rect x="278" y="524" width="44" height="40" rx="9" fill="#d9b45f" stroke="#a8812f" stroke-width="2"/><circle cx="300" cy="544" r="7" fill="#a8812f"/>`;
const purseBack: Art = (t) =>
  `${strapArc(t)}<path d="${purseBody}" fill="url(#cloth)" stroke="${t.line}" stroke-width="2"/>
   <path d="M190 486 H410" stroke="${t.deep}" stroke-width="7" stroke-linecap="round"/><path d="M190 486 H410" stroke="#d9b45f" stroke-width="2"/>
   <path d="M162 436 H438 M160 604 H440" stroke="${t.deep}" stroke-width="2" stroke-dasharray="7 5" opacity=".6"/>`;

// --- Ayakkabı ---

const shoe: Art = (t) =>
  `<path d="M104 494 C100 440 108 396 124 372 C150 384 184 384 214 362 L236 350 C262 400 318 436 392 448 C452 456 496 470 500 506 L500 520 H106 Z" fill="url(#cloth)" stroke="${t.line}" stroke-width="1.5"/>
   <path d="M124 372 C150 384 184 384 214 362 L226 356 C216 340 200 336 188 346 C168 356 144 354 130 346 C122 352 122 362 124 372 Z" fill="${t.deep}"/>
   <path d="M106 470 C104 430 112 398 124 374 C140 380 152 382 164 381 C152 414 152 450 160 520 H106 Z" fill="${t.dark}"/>
   <path d="M392 448 C452 456 496 470 500 506 L500 520 H376 C372 490 376 466 392 448 Z" fill="${t.light}" stroke="${t.line}" stroke-width="2"/>
   <path d="M196 510 C214 452 250 426 296 422 M226 512 C240 470 268 446 316 434" fill="none" stroke="#1f4fd8" stroke-width="9" stroke-linecap="round"/>
   ${[0, 1, 2, 3, 4].map((i) => `<path d="M${238 + i * 27} ${372 + i * 16} L${222 + i * 28} ${402 + i * 12}" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M${238 + i * 27} ${372 + i * 16} L${222 + i * 28} ${402 + i * 12}" stroke="#8a93a5" stroke-width="1.5"/>`).join("")}
   <path d="M98 508 H504 C518 528 508 554 484 556 H122 C98 556 90 530 98 508 Z" fill="#fdfdfb" stroke="#9aa3b5" stroke-width="2"/><path d="M96 540 H508" stroke="#c4cad6" stroke-width="3"/>`;
const mirror = (art: string) =>
  `<g transform="translate(600 0) scale(-1 1)">${art}</g>`;

// --- Ev ---

const mug: Art = (t) =>
  `<path d="M412 356 C500 340 506 500 402 500" fill="none" stroke="${t.line}" stroke-width="37"/><path d="M412 356 C500 340 506 500 402 500" fill="none" stroke="${t.dark}" stroke-width="32"/>
   <path d="M176 306 H424 L412 528 C408 556 386 564 360 564 H240 C214 564 192 556 188 528 Z" fill="url(#cloth)" stroke="${t.line}" stroke-width="2"/>
   <path d="M187 500 L188 528 C192 556 214 564 240 564 H360 C386 564 408 556 412 528 L413 500 C360 518 330 494 290 506 C250 516 220 494 187 500 Z" fill="#b98e68"/>
   <ellipse cx="300" cy="306" rx="124" ry="25" fill="${t.light}" stroke="${t.line}" stroke-width="2"/><ellipse cx="300" cy="308" rx="110" ry="18" fill="${t.deep}"/>
   ${[
     [222, 372],
     [262, 430],
     [334, 386],
     [372, 452],
     [306, 470],
     [238, 470],
     [380, 366],
   ]
     .map(
       ([x, y]) =>
         `<circle cx="${x}" cy="${y}" r="3" fill="${t.deep}" opacity=".6"/>`,
     )
     .join("")}`;
const mugTop: Art = (t) =>
  `<path d="M400 372 L500 330" stroke="${t.line}" stroke-width="41" stroke-linecap="round"/><path d="M400 372 L500 330" stroke="${t.dark}" stroke-width="36" stroke-linecap="round"/>
   <circle cx="290" cy="410" r="150" fill="url(#cloth)" stroke="${t.line}" stroke-width="2"/><circle cx="290" cy="410" r="130" fill="${t.dark}"/><circle cx="290" cy="410" r="118" fill="#6b4226"/>
   <path d="M196 380 C216 320 270 304 320 316" fill="none" stroke="#a97a52" stroke-width="9" stroke-linecap="round"/>`;

const flaskBody: Art = (t) =>
  `<path d="M212 300 C212 280 226 270 240 264 H360 C374 270 388 280 388 300 V620 C388 640 376 648 358 648 H242 C224 648 212 640 212 620 Z" fill="url(#cloth)" stroke="${t.line}" stroke-width="2"/>
   <path d="M236 304 V612" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".28"/>
   <path d="M212 612 H388 V620 C388 640 376 648 358 648 H242 C224 648 212 640 212 620 Z" fill="#b9c0cc"/>
   <path d="M282 440 H318 M274 452 H326" stroke="${t.light}" stroke-width="5" stroke-linecap="round"/>`;
const flaskLid = `<path d="M240 166 C240 154 250 148 262 148 H338 C350 148 360 154 360 166 V252 H240 Z" fill="#c3c9d4" stroke="#7d8698" stroke-width="2"/><path d="M258 162 V244" stroke="#fff" stroke-width="9" opacity=".6"/><path d="M240 226 H360" stroke="#7d8698" stroke-width="2"/>`;
const flask: Art = (t) =>
  `${flaskBody(t)}<rect x="236" y="250" width="128" height="16" fill="#8d96a8"/>${flaskLid}`;
const flaskOpen: Art = (t) =>
  `${place(250, 400, 1, `${flaskBody(t)}<rect x="248" y="214" width="104" height="52" fill="#a7afbd" stroke="#7d8698" stroke-width="2"/><ellipse cx="300" cy="214" rx="52" ry="10" fill="#4a5264"/>`)}
   ${place(456, 788, 0.95, flaskLid)}`;

// --- Ortam parçaları ---

const plant = (x: number, y: number, scale: number) =>
  at(
    x,
    y,
    scale,
    `<path d="M0 0 C-10 -70 -60 -100 -84 -104 C-80 -60 -44 -20 0 0 M0 0 C6 -90 -14 -150 -6 -190 C34 -150 30 -70 0 0 M0 0 C10 -60 60 -104 92 -100 C84 -50 46 -14 0 0" fill="#5f8a6d"/><path d="M-44 0 H44 L34 74 H-34 Z" fill="#c67a52"/>`,
  );
const table = `<rect x="0" y="600" width="600" height="200" fill="#d3b48c"/><path d="M0 600 H600" stroke="#b08a5b" stroke-width="4"/><path d="M0 668 H600 M0 736 H600" stroke="#c0a078" stroke-width="2"/>`;
const steam = `<path d="M270 262 C250 230 290 210 270 172 M322 262 C302 230 342 210 322 172" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".9"/>`;

const drawings: Record<string, Drawing> = {
  "keten-gomlek": {
    front: shirtFront,
    second: shirtBack,
    closeUp: { x: 325, y: 300, zoom: 2.5 },
    scene: (t) => rail(shirtFront(t)),
  },
  "pamuklu-tisort": {
    front: teeFront,
    second: teeBack,
    closeUp: { x: 290, y: 290, zoom: 2.4 },
    scene: (t) => rail(teeFront(t)),
  },
  "triko-kazak": {
    front: sweaterFront,
    second: sweaterBack,
    closeUp: { x: 300, y: 270, zoom: 2.4 },
    scene: (t) => rail(sweaterFront(t)),
  },
  "kanvas-sirt-cantasi": {
    front: (t) => shadow(300, 638, 160) + backpackFront(t),
    second: (t) => shadow(300, 638, 160) + backpackBack(t),
    closeUp: { x: 330, y: 430, zoom: 2.3 },
    scene: (t) =>
      `${table}${plant(500, 536, 0.95)}${shadow(250, 656, 170)}${place(250, 420, 1, backpackFront(t))}`,
  },
  "omuz-cantasi": {
    front: (t) => shadow(300, 622, 165) + purseFront(t),
    second: (t) => shadow(300, 622, 165) + purseBack(t),
    closeUp: { x: 300, y: 500, zoom: 2.3 },
    scene: (t) =>
      `<rect x="0" y="176" width="600" height="46" fill="#b08a5b"/><rect x="0" y="742" width="600" height="58" fill="#c9d1de"/><path d="M300 200 V240 C300 262 330 262 332 244" fill="none" stroke="#3b4252" stroke-width="11" stroke-linecap="round"/><circle cx="110" cy="199" r="10" fill="#3b4252"/><circle cx="490" cy="199" r="10" fill="#3b4252"/>${place(303, 444, 1, purseFront(t))}`,
  },
  "gunluk-sneaker": {
    front: (t) => shadow(300, 558, 210) + shoe(t),
    second: (t) =>
      shadow(330, 474, 190) +
      place(320, 330, 0.88, mirror(shoe(t))) +
      shadow(280, 640, 205) +
      place(280, 490, 0.96, mirror(shoe(t))),
    closeUp: { x: 270, y: 430, zoom: 2.2 },
    scene: (t) =>
      `<rect x="0" y="664" width="600" height="136" fill="#c9d1de"/>${plant(496, 490, 0.8)}<rect x="60" y="548" width="480" height="170" fill="#d3b48c"/><path d="M60 604 H540 M60 660 H540" stroke="#b08a5b" stroke-width="3"/>${place(286, 392, 1, shoe(t))}`,
  },
  "seramik-kupa": {
    front: (t) => shadow(300, 564, 130) + mug(t),
    second: mugTop,
    closeUp: { x: 330, y: 380, zoom: 2.2 },
    scene: (t) =>
      `${table}<g transform="rotate(-3 300 640)"><rect x="96" y="622" width="380" height="30" rx="4" fill="#33507f"/><rect x="104" y="627" width="372" height="20" fill="#f3efe4"/></g>${plant(506, 526, 0.95)}${place(270, 460, 0.95, mug(t))}${place(262, 416, 1, steam)}`,
  },
  "celik-termos": {
    front: (t) => shadow(300, 648, 105) + flask(t),
    second: (t) =>
      shadow(250, 648, 105) + shadow(456, 650, 70, 9) + flaskOpen(t),
    closeUp: { x: 300, y: 270, zoom: 2.3 },
    scene: (t) =>
      `${table}${plant(480, 540, 1.05)}${shadow(236, 668, 110)}${place(236, 420, 1, flask(t))}`,
  },
};

function toTone(hex: string): Tone {
  return {
    base: hex,
    dark: shade(hex, -0.14),
    deep: shade(hex, -0.38),
    light: shade(hex, 0.13),
    line: shade(hex, -0.24),
  };
}

function toSvg(art: string, tone: Tone, background: [string, string]): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${background[0]}"/><stop offset="1" stop-color="${background[1]}"/></linearGradient>
<linearGradient id="cloth" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tone.light}"/><stop offset=".5" stop-color="${tone.base}"/><stop offset="1" stop-color="${tone.dark}"/></linearGradient>
<pattern id="weave" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 1.2 H5 M1.2 0 V5" stroke="${tone.deep}" stroke-width=".8" opacity=".22"/></pattern>
<filter id="soft" x="-20%" y="-150%" width="140%" height="400%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="fold"><feGaussianBlur stdDeviation="6"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
${art}
</svg>`.replace(/\n\s*/g, "");
}

const STUDIO: [string, string] = ["#f8f8f9", "#ebecef"];
const ROOM: [string, string] = ["#f1eeea", "#e4dfd8"];

let count = 0;
for (const product of products) {
  const drawing = drawings[product.slug];
  if (!drawing) throw new Error(`Çizimi olmayan ürün: ${product.slug}`);
  const directory = new URL(
    `../public/products/${product.slug}/`,
    import.meta.url,
  );
  mkdirSync(directory, { recursive: true });

  for (const color of product.colors) {
    const tone = toTone(color.hex);
    const { x, y, zoom } = drawing.closeUp;
    const front = drawing.front(tone);
    const views = [
      toSvg(place(300, 392, 1.22, front), tone, STUDIO),
      toSvg(place(300, 392, 1.22, drawing.second(tone)), tone, STUDIO),
      toSvg(at(W / 2 - x * zoom, H / 2 - y * zoom, zoom, front), tone, STUDIO),
      toSvg(drawing.scene(tone), tone, ROOM),
    ];
    views.forEach((svg, index) => {
      writeFileSync(new URL(`${color.slug}-${index + 1}.svg`, directory), svg);
      count += 1;
    });
  }
}
console.log(`${count} görsel yazıldı.`);
