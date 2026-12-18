const surface = document.querySelector("canvas"),
  ctx = surface.getContext("2d"),
  header = document.querySelector("header"),
  girl = document.querySelector("#home img");
const mist = document.createElement("canvas"),
  m = mist.getContext("2d");
mist.width = 800;
mist.height = 400;
let seed = 813;
function rnd() {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 4294967296;
}
const field = Array.from({ length: 65536 }, rnd),
  mix = (a, b, k) => a + (b - a) * k;
function haze(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y),
    a = x - i,
    b = y - j,
    u = a * a * (3 - 2 * a),
    v = b * b * (3 - 2 * b);
  const n = (r, s) => field[((i + r) & 255) + 256 * ((j + s) & 255)];
  return mix(mix(n(0, 0), n(1, 0), u), mix(n(0, 1), n(1, 1), u), v);
}
const pixels = m.createImageData(800, 400);
for (let y = 0; y < 400; y++)
  for (let x = 0; x < 800; x++) {
    let f = 0,
      k = 1;
    for (let o = 0; o < 7; o++) {
      f += (haze((x * k) / 140, ((y + x * 0.13) * k) / 44) - 0.5) / k ** 0.76;
      k *= 2;
    }
    const i = (x + y * 800) * 4;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = 255;
    pixels.data[i + 3] = Math.min(195, Math.max(0, (f + 0.16) * 275));
  }
m.putImageData(pixels, 0, 0);
const waves = Array.from({ length: 1300 }, () => [rnd(), rnd(), rnd(), rnd()]);
const layers = [document.createElement("canvas"), document.createElement("canvas")];
let w,
  h,
  line,
  d,
  tone = +dark,
  last = -100,
  prev;
function gradient(c, y, b, ...colors) {
  const g = c.createLinearGradient(0, y, 0, b);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
function dot(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
function glow(c, x, y, r, rgb) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, "rgba(" + rgb + ",.8)");
  g.addColorStop(1, "rgba(" + rgb + ",0)");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
function coast(c) {
  c.fillStyle = gradient(c, 0, line, "#8fc9e5", "#d5eff4", "#fff0ce");
  c.fillRect(0, 0, w, h);
  const x = 0.17 * w,
    y = h * (w < h * 1.3 ? 0.2 : 0.34),
    r = Math.min(w, h) * 0.041;
  glow(c, x, y, 7 * r, "255,239,186");
  dot(c, x, y, r, "#fffce8");
  c.globalAlpha = 0.73;
  c.drawImage(mist, 0, 0, w, line);
  c.globalAlpha = 1;
  c.fillStyle = gradient(c, line, h, "#327fa1", "#13b9c2", "#70dacc", "#d9ead4");
  c.fillRect(0, line, w, h - line);
  // A shallow, broken reef seen through the water.
  const reef = document.createElement("canvas");
  reef.width = 1000;
  reef.height = 200;
  const rc = reef.getContext("2d"),
    im = rc.createImageData(1000, 200);
  for (let j = 0; j < 200; j++)
    for (let i = 0; i < 1000; i++) {
      const v = haze(i / 92, j / 31) + 0.45 * haze(i / 22, j / 12) + 0.2 * haze(i / 5, j / 4) + 0.09 * rnd();
      const idx = (j * 1000 + i) * 4;
      im.data[idx + 1] = 85;
      im.data[idx + 2] = 99;
      im.data[idx + 3] = Math.max(0, v - 0.77) * 165 * Math.sin(j * 0.016);
    }
  rc.putImageData(im, 0, 0);
  c.drawImage(reef, 0, line, w, h - line);
  for (let i = 0; i < 1800; i++) {
    const a = rnd(),
      b = rnd(),
      p = b * b;
    c.fillStyle = a < 0.5 ? "#ffffff50" : "#207e9329";
    c.fillRect(w * rnd(), line + p * (h - line), w * 0.046 * rnd(), 0.3 + p * rnd());
  }
  // Stylised limestone beacon and breakwater.
  c.save();
  c.translate(w * 0.115, line + 3);
  let s = Math.min(w, h) * 0.0015;
  c.scale(s, s);
  c.fillStyle = "#537d89";
  c.beginPath();
  c.moveTo(-200, 1);
  c.lineTo(-200, -10);
  c.lineTo(16, -5);
  c.lineTo(54, 1);
  c.fill();
  for (let i = 0; i < 110; i++) dot(c, -145 + 180 * rnd(), -rnd() * 5, 1 + rnd() * 3, rnd() > 0.4 ? "#729595" : "#98aaa1");
  c.beginPath();
  c.moveTo(-16, -5);
  c.quadraticCurveTo(-5, -47, -6, -91);
  c.lineTo(5, -87);
  c.quadraticCurveTo(4, -41, 17, -5);
  c.closePath();
  c.fillStyle = "#ffefd4";
  c.fill();
  c.clip();
  c.fillStyle = "#b8ad9c";
  c.beginPath();
  c.moveTo(-25, -100);
  c.lineTo(4, -100);
  c.lineTo(-6, 0);
  c.lineTo(-25, 0);
  c.fill();
  for (let i = -16; i < 17; i += 4) for (let j = -90; j < 0; j += 5) dot(c, i + (j % 10 ? 2 : 0), j, 1.34, "#668797aa");
  c.restore();
}
function desert(c) {
  c.fillStyle = gradient(c, 0, line, "#060f2a", "#192653", "#494779", "#ec9775");
  c.fillRect(0, 0, w, h);
  // A diagonal cloud of interstellar dust with a dark central rift.
  const nebula = document.createElement("canvas");
  nebula.width = 840;
  nebula.height = 520;
  const nc = nebula.getContext("2d"),
    im = nc.createImageData(840, 520);
  for (let y = 0; y < 520; y++)
    for (let x = 0; x < 840; x++) {
      const i = (y * 840 + x) * 4,
        q = x / 840 + (y / 520) * 0.92 - 0.88;
      const f = haze(x / 90, y / 90) + 0.52 * haze(x / 32, y / 30) + 0.31 * haze(x / 12, y / 11) + 0.2 * haze(x / 3, y / 4) + rnd() * 0.22;
      const v = q + 0.12 * (f - 1),
        band = Math.exp(-v * v * 40) * (1 - 0.87 * Math.exp(-v * v * 720));
      im.data[i] = 155 + (100 * y) / 520;
      im.data[i + 1] = 162;
      im.data[i + 2] = 247;
      im.data[i + 3] = band * Math.max(0, f - 0.7) * 155;
    }
  nc.putImageData(im, 0, 0);
  c.drawImage(nebula, 0, 0, w, line);
  for (let i = 0; i < 15500; i++) {
    const y = rnd(),
      x = i < 4800 ? rnd() : 0.88 - y * 0.92 + (rnd() + rnd() + rnd() - 1.5) * 0.2;
    c.globalAlpha = (0.1 + rnd() * 0.78) * (1 - y * 0.7);
    c.fillStyle = i % 3 ? "#fff" : "#afd6ff";
    const r = 0.25 + rnd() ** 6 * 1.15;
    c.fillRect(x * w, y * line, r, r);
  }
  c.globalAlpha = 1;
  const mx = w * 0.16,
    my = h * (w < h * 1.25 ? 0.18 : 0.29),
    r = Math.min(w, h) * 0.037;
  glow(c, mx, my, r * 4, "149,169,241");
  c.fillStyle = "#fff4cf";
  c.beginPath();
  c.arc(mx, my, r, 0.12, 4.25);
  c.bezierCurveTo(mx - r * 0.56, my + r * 0.08, mx + r * 0.14, my + r * 0.66, mx + r * 0.99, my + r * 0.12);
  c.fill();
  // Each sand ridge has a lit slip face and a curving shadow.
  const dunes = [
    [0.23, -0.036, 0.026, 0.05, "#be7764", "#69445b"],
    [0.84, -0.024, 0.048, 0.014, "#dc8961", "#633d57"],
    [0.59, 0, 0.08, 0.055, "#ffb071", "#7b4952"],
    [0.12, 0.057, 0.08, 0.14, "#e18b56", "#472e49"],
    [0.91, 0.086, 0.18, 0.04, "#b96248", "#34213e"],
    [0.39, 0.16, 0.06, 0.12, "#8f4641", "#1b1834"],
  ];
  for (const [x, y, left, right, lit, shade] of dunes) {
    c.save();
    c.translate(0, line);
    c.scale(w, (h - line) / 0.24);
    const path = new Path2D();
    path.moveTo(0, left);
    path.bezierCurveTo(x * 0.43, left, x * 0.86, y + 0.002, x, y);
    path.bezierCurveTo(x + 0.16 * (1 - x), y - 0.002, 0.91, right, 1, right);
    path.lineTo(1, 0.4);
    path.lineTo(0, 0.4);
    path.closePath();
    c.clip(path);
    c.fillStyle = gradient(c, y, y + 0.14, lit, shade);
    c.fillRect(0, -0.1, 1, 0.5);
    c.fillStyle = gradient(c, y, y + 0.16, shade, "#171735");
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x - 0.09, y + 0.026, x + 0.12, y + 0.048, x - 0.19, y + 0.14);
    c.lineTo(0, 0.4);
    c.lineTo(0, -0.1);
    c.fill();
    c.restore();
  }
  for (let i = 0; i < 18000; i++) {
    c.fillStyle = i % 2 ? "#ffffff14" : "#28112d19";
    c.fillRect(rnd() * w, line + (rnd() * (1 - line / h) + 0.002) * h, 1, 1);
  }
}
function resize() {
  prev = -1;
  w = innerWidth;
  h = innerHeight;
  d = Math.min(devicePixelRatio, 1.6);
  line = Math.min(h * 0.78, girl.offsetTop + girl.offsetHeight * 0.494);
  seed = 74;
  for (const item of [surface, ...layers]) {
    item.width = w * d;
    item.height = h * d;
    item.getContext("2d").setTransform(d, 0, 0, d, 0, 0);
  }
  coast(layers[0].getContext("2d"));
  desert(layers[1].getContext("2d"));
}
resize();
let timer;
addEventListener("resize", () => {
  clearTimeout(timer);
  timer = setTimeout(resize, 120);
});
function draw(ms) {
  requestAnimationFrame(draw);
  if (ms - last < 33 || (still.matches && prev === scrollY && tone === +dark)) return;
  last = ms;
  prev = scrollY;
  const t = still.matches ? 0 : ms / 1000,
    c = ctx,
    fade = Math.min(1, scrollY / h);
  tone = still.matches ? +dark : mix(tone, +dark, 0.14);
  header.classList.toggle("scrolled", scrollY > 35);
  girl.style.translate = "0 " + (still.matches ? 0 : Math.min(scrollY, h) * 0.13) + "px";
  c.globalAlpha = 1;
  c.drawImage(layers[0], 0, 0, w, h);
  if (tone < 0.998) {
    c.fillStyle = "#fff";
    for (const [x, y, z, a] of waves) {
      const p = y * y,
        xx = x * w + Math.sin(t + z * 20) * 7,
        yy = line + p * (h - line),
        shine = Math.max(0, 1 - Math.abs(xx - w * 0.17) / (w * (0.04 + p * 0.18)));
      c.globalAlpha = (0.25 + shine * 0.75) * (0.54 + 0.46 * Math.sin(t * 2 + z * 57));
      c.fillRect(xx, yy, (0.003 + z * 0.028) * w * (0.3 + p), 0.5 + 1.6 * p);
    }
    c.strokeStyle = "#31556b";
    c.globalAlpha = 0.67;
    c.lineWidth = 1.15;
    for (let i = 0; i < 4; i++) {
      const x = w * (0.76 + i * 0.046) + Math.sin(t * 0.19) * 14,
        y = h * (0.22 + Math.sin(i * 4) * 0.044) + 4 * Math.sin(t * 0.5 + i),
        s = ((i % 3) + 2) * 2.7;
      c.beginPath();
      c.moveTo(x - s, y - s * 0.25);
      c.quadraticCurveTo(x - s * 0.45, y - s * 0.44, x, y);
      c.quadraticCurveTo(x + s * 0.28, y - s * 0.45, x + s, y - s * 0.55);
      c.stroke();
    }
  }
  if (tone > 0.002) {
    c.globalAlpha = tone;
    c.drawImage(layers[1], 0, 0, w, h);
    for (let i = 0; i < 280; i++) {
      const [x, y, z, a] = waves[i];
      c.globalAlpha = tone * (0.55 + 0.44 * Math.sin(t * 1.6 + z * 42));
      dot(c, x * w, y * line * 0.92, a * 1.2, "white");
      if (a > 0.94) {
        c.fillRect(x * w - 4, y * line * 0.92, 8, 0.6);
        c.fillRect(x * w, y * line * 0.92 - 4, 0.6, 8);
      }
    }
    const phase = t % 8;
    if (phase < 1.4 && !still.matches) {
      const x = w * (0.83 - 0.34 * phase),
        y = h * (0.08 + 0.21 * phase);
      c.globalAlpha = tone * Math.sin((Math.PI * phase) / 1.4);
      const streak = c.createLinearGradient(x, y, x + w * 0.12, y - h * 0.074);
      streak.addColorStop(0, "white");
      streak.addColorStop(1, "#ffffff00");
      c.strokeStyle = streak;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + w * 0.12, y - h * 0.074);
      c.stroke();
    }
  }
  c.globalAlpha = fade * 0.84;
  c.fillStyle = dark ? "#0a162f" : "#f9fbf6";
  c.fillRect(0, 0, w, h);
}
requestAnimationFrame(draw);
