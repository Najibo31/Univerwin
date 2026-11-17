import React, { useEffect, useRef } from "react";

/**
 * Fond du style Patrimoine : dégradé « mesh » animé.
 *
 * Un shader WebGL place une dizaine de points de couleur (velours nuit, or, fil d'or,
 * ocre orangé) qui errent au hasard sur tout l'écran et se fondent les uns dans les
 * autres. Le nombre et la taille des points de chaque couleur règlent sa part de surface.
 * La couleur glisse en continu ; elle ne réagit pas à la souris.
 * Comme les blocs en verre montrent ce qu'il y a derrière eux (et leurs bordures le
 * ravivent), la couleur glisse aussi dans les cartes et sur leurs bords.
 *
 * Couleurs : palette fixe choisie pour le fond (velours nuit, or, fil d'or et une touche
 * d'ocre orangé — voir les constantes du shader), identique quelle que soit la palette
 * d'interface. En clair : le même mesh, très dilué sur un papier lumineux.
 * Rendu à demi-résolution (le dégradé est lisse, ça ne se voit pas), ~30 i/s, en pause
 * quand l'onglet est caché ; image fixe si l'utilisateur demande moins d'animations.
 */

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uLight;
uniform vec3 uC[7];
uniform vec3 uG[3]; // dorés : profond, principal, éclat

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}
// champ de couleur fluide : renvoie la valeur et les deux déformations intermédiaires
float paint(vec2 p, float t, out vec2 q, out vec2 r) {
  q = vec2(fbm(p + vec2(0.0, t * 0.11)), fbm(p + vec2(5.2, 1.3) - t * 0.09));
  r = vec2(fbm(p + 2.6 * q + vec2(1.7, 9.2) + t * 0.15), fbm(p + 2.6 * q + vec2(8.3, 2.8) - t * 0.12));
  return fbm(p + 2.8 * r);
}
// errance pseudo-aléatoire : chemin lisse qui ne se répète jamais, sur tout l'écran
vec2 wander(float t, float seed) {
  return vec2(
    sin(t * 0.131 + seed) * 0.9 + sin(t * 0.057 + seed * 2.3) * 0.7 + sin(t * 0.023 + seed * 4.1) * 0.5,
    cos(t * 0.117 + seed * 1.7) * 0.8 + sin(t * 0.049 + seed * 3.1) * 0.6 + cos(t * 0.019 + seed * 5.3) * 0.5
  );
}
// Palette du fond (choisie) : velours nuit, or, fil d'or, ocre orangé
const vec3 VELOURS = vec3(0.106, 0.122, 0.231);   // #1B1F3B
const vec3 VELOURS_D = vec3(0.075, 0.086, 0.173); // #13162C (profondeur du velours)
const vec3 OR = vec3(0.761, 0.604, 0.271);        // #C29A45
const vec3 FIL_OR = vec3(0.886, 0.761, 0.478);    // #E2C27A
const vec3 OCRE = vec3(0.753, 0.380, 0.180);      // #C0612E

// Dégradé « mesh » : des points de couleur qui errent au hasard sur tout l'écran et se
// fondent les uns dans les autres (moyenne pondérée gaussienne). Le nombre et la taille des
// points de chaque couleur règlent sa part de surface : velours ~65 %, or ~20 %,
// fil d'or ~10 %, ocre orangé ~5 %.
vec2 pt(float t, float seed) {
  return vec2(0.5) + wander(t, seed) * vec2(0.3, 0.32);
}
float wgt(vec2 uv, vec2 c, float r, float aspect) {
  vec2 d = (uv - c) * vec2(aspect, 1.0);
  return exp(-dot(d, d) / (r * r));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  float t = uTime;

  // couleurs UniverWin selon le mode : Velours et fil d'or (sombre), Casbah d'Alger (clair)
  vec3 vel = VELOURS, velD = VELOURS_D;
  vec3 ocre = OCRE;
  vec3 orc = OR;
  vec3 fil = FIL_OR;
  if (uLight > 0.5) {
    // Alger, Casbah : chaux bleutée en fond, bleu des portes, ciel, turquoise et vert des portes
    vel = vec3(0.863, 0.922, 0.965);   // #DCEBF6 chaux bleutée
    velD = vec3(0.749, 0.890, 0.980);  // #BFE3FA ciel
    orc = vec3(0.137, 0.451, 0.769);   // #2373C4 bleu des portes
    fil = vec3(0.498, 0.827, 0.722);   // #7FD3B8 turquoise
    ocre = vec3(0.180, 0.549, 0.455);  // #2E8C74 vert des portes
  }
  if (uLight < 0.5) {
    // en sombre, or et ocre un peu plus profonds pour que le texte reste lisible par-dessus
    ocre *= 0.8; orc *= 0.8; fil *= 0.8;
  }

  // poids de base très faible : là où aucun point n'arrive, c'est le velours
  vec3 acc = vel * 0.02;
  float ws = 0.02;
  float w;
  // velours : 5 points (deux tons pour la profondeur)
  w = wgt(uv, pt(t, 0.0), 0.32, aspect);  acc += vel * w;   ws += w;
  w = wgt(uv, pt(t, 1.9), 0.32, aspect);  acc += velD * w; ws += w;
  w = wgt(uv, pt(t, 4.4), 0.32, aspect);  acc += vel * w;   ws += w;
  w = wgt(uv, pt(t, 6.1), 0.32, aspect);  acc += velD * w; ws += w;
  w = wgt(uv, pt(t, 8.7), 0.32, aspect);  acc += vel * w;   ws += w;
  // or : 3 points
  w = wgt(uv, pt(t, 2.6), 0.24, aspect);  acc += orc * w;       ws += w;
  w = wgt(uv, pt(t, 5.3), 0.24, aspect);  acc += orc * w;       ws += w;
  w = wgt(uv, pt(t, 9.8), 0.24, aspect);  acc += orc * w;       ws += w;
  // fil d'or : 1 point
  w = wgt(uv, pt(t, 3.3), 0.26, aspect);  acc += fil * w;       ws += w;
  // ocre orangé : 1 petit point
  w = wgt(uv, pt(t, 7.2), 0.19, aspect);  acc += ocre * w;      ws += w;

  vec3 col = acc / ws;

  if (uLight > 0.5) {
    // clair : même mesh, très dilué sur un papier lumineux
    col = mix(vec3(0.957, 0.973, 0.984), col, 0.72); // blanc de chaux #F4F8FB : couleurs bien présentes
  } else {
    // sombre : à peine assombri (les couleurs restent bien visibles), légère pénombre vers le bas
    col *= 0.95;
    col *= mix(0.88, 1.0, uv.y);
  }
  gl_FragColor = vec4(col, 1.0);
}
`;

function hexToRgb(v: string, fb: [number, number, number]): [number, number, number] {
  const s = v.trim();
  const m = /^#?([0-9a-f]{6})$/i.exec(s);
  if (!m) return fb;
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function readPaintColors(): Float32Array {
  const cs = getComputedStyle(document.documentElement);
  const g = (name: string, fb: string) => hexToRgb(cs.getPropertyValue(name) || fb, hexToRgb(fb, [0, 0, 0]));
  // velours (profond → clair) → couleurs du logo de la palette → ornement
  const list = [
    g("--p-v3", "#13162C"),
    g("--p-v1", "#2A2F5A"),
    g("--p-v2", "#1B1F3B"),
    g("--p-lg2", "#C29A45"),
    g("--p-lg3", "#E2C27A"),
    g("--p-lg1", "#F6E2A8"),
    g("--p-orn", "#E2C27A"),
  ];
  return new Float32Array(list.flat());
}

function readGoldColors(): Float32Array {
  const cs = getComputedStyle(document.documentElement);
  const g = (name: string, fb: string) => hexToRgb(cs.getPropertyValue(name) || fb, hexToRgb(fb, [0, 0, 0]));
  // doré de la palette : profond (lo3), principal (accent / gold), éclat (lg1)
  return new Float32Array([g("--p-lo3", "#B08A3E"), g("--p-gold", "#C29A45"), g("--p-lg1", "#F6E2A8")].flat());
}

export const PaintBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
    if (!gl) {
      fallbackRef.current?.classList.add("is-visible");
      return;
    }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn("PaintBackground shader:", gl.getShaderInfoLog(sh));
      }
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      fallbackRef.current?.classList.add("is-visible");
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uLight = gl.getUniformLocation(prog, "uLight");
    const uC = gl.getUniformLocation(prog, "uC");
    const uG = gl.getUniformLocation(prog, "uG");

    const SCALE = 0.5; // demi-résolution (le léger flou CSS adoucit le reste)
    let W = 1, H = 1;
    const resize = () => {
      W = Math.max(1, Math.round(window.innerWidth * SCALE));
      H = Math.max(1, Math.round(window.innerHeight * SCALE));
      canvas.width = W;
      canvas.height = H;
      gl.viewport(0, 0, W, H);
      gl.uniform2f(uRes, W, H);
    };
    const applyColors = () => {
      gl.uniform3fv(uC, readPaintColors());
      gl.uniform3fv(uG, readGoldColors());
      gl.uniform1f(uLight, document.documentElement.classList.contains("dark") ? 0 : 1);
    };


    resize();
    applyColors();

    // horloge murale : la peinture continue là où elle en était d'une page à l'autre
    const clock = () => ((Date.now() / 1000) % 20000) * 0.75;
    const draw = () => {
      gl.uniform1f(uTime, clock());
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new MutationObserver(() => {
      applyColors();
      if (reduce) draw();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-pal", "data-style"] });

    const onResize = () => { resize(); draw(); };
    window.addEventListener("resize", onResize);
    draw();
    if (reduce) {
      return () => {
        observer.disconnect();
        window.removeEventListener("resize", onResize);
      };
    }

    let raf = 0, last = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 33) return;
      last = now;
      draw();
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(tick);
    };
    document.addEventListener("visibilitychange", onVisibility);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className="gasra-paint-bg" aria-hidden="true">
      <canvas ref={canvasRef} />
      <div ref={fallbackRef} className="paint-fallback" />
    </div>
  );
};

export default PaintBackground;
