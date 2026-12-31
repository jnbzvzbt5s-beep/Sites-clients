/* La scène 3D : une pizza en relief éclairée en direct, ses couches, ses ingrédients un par un, et son carton.
   WebGL2, sans bibliothèque. Repères : x à droite, y vers le fond, z vers le haut ; 1 = le rayon de la pizza. */
function creerScene(cv) {
  const gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const COMMUN = `#version 300 es
precision highp float; precision highp int;
uniform mat3 uM; uniform vec2 uS, uO; uniform vec3 uL; uniform float uFeu; uniform vec3 uFond;
const float D = 7.;
vec4 proj(vec3 q) { vec3 v = uM * q; float w = D - v.z; return vec4(v.xy * D * uS + uO * w, (w * 21. - 40.) / 19., w); }
vec4 lin(vec4 t) { return vec4(pow(t.rgb / max(t.a, .004), vec3(2.2)), t.a); }
vec3 sortie(vec3 c) { c *= 1.13; c /= 1. + max(c - .72, 0.) * .75; c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); float g = dot(c, vec3(.333)); return clamp(g + (c - g) * 1.09, 0., 1.); }
`;
  const VP = COMMUN + `
in vec4 aP; uniform sampler2D uR; uniform vec2 uA; uniform vec4 uT; uniform float uSpin, uH; out vec2 vUv; out float vMur, vHaut; out vec3 vN;
float hauteur(vec2 u) { return textureLod(uR, .5 + clamp(u, .003, .997) * .5, 0.).r * .206; }
void main() {
  float a = mix(uA.x, uA.y, aP.y), s = sin(uSpin), c = cos(uSpin); vec2 p = aP.x * vec2(cos(a), sin(a)); vUv = .5 + .485 * p;
  float h = hauteur(vUv) * uH * (1. - aP.z); vec3 q = vec3(p.x, -p.y, h) * uT.w; q.xy = mat2(c, s, -s, c) * q.xy; q += uT.xyz;
  float sens = aP.y < .5 ? 1. : -1.; vec3 n = vec3(sin(a), cos(a), 0.) * sens; n.xy = mat2(c, s, -s, c) * n.xy; vN = uM * n; vMur = aP.w; vHaut = 1. - aP.z; gl_Position = proj(q);
}`;
  const FP = COMMUN + `
in vec2 vUv; in float vMur, vHaut; in vec3 vN; uniform sampler2D uC, uR; uniform float uSpin, uAl, uH, uCru; uniform vec3 uLl; out vec4 o;
vec2 q4(vec2 u, vec2 k) { return k * .5 + clamp(u, .003, .997) * .5; }
void main() {
  if (vMur > .5) {
    float k = clamp(dot(normalize(vN), uL) * .5 + .62, 0., 1.2); vec3 mie = mix(vec3(.88, .66, .36), vec3(.60, .20, .06), smoothstep(.72, .98, vHaut)); mie = mix(vec3(.52, .30, .12), mie, smoothstep(.0, .2, vHaut)); if (texture(uC, vUv).a < .5) discard; o = vec4(sortie(mie * k), 1.) * uAl; return; }
  vec4 t = lin(texture(uC, vUv)); if (t.a < .02) discard; t.rgb = mix(t.rgb, vec3(.80, .66, .44) * (.86 + .3 * dot(t.rgb, vec3(.33))), uCru);
  vec2 g = vec2(texture(uR, q4(vUv, vec2(0., 0.))).r, texture(uR, q4(vUv, vec2(1., 0.))).r) * 2. - 1.; float gloss = texture(uR, q4(vUv, vec2(0., 1.))).r, h = texture(uR, q4(vUv, vec2(1., 1.))).r * .206;
  vec3 n = vec3(g.x, -g.y, sqrt(max(1. - dot(g, g), .02))); float s = sin(uSpin), c = cos(uSpin); n.xy = mat2(c, s, -s, c) * n.xy; n = normalize(uM * n);
  float occ = 0.; vec2 pas = vec2(uLl.x, -uLl.y); float inc = uLl.z / max(length(pas), .05); pas = normalize(pas + 1e-5);
  for (int i = 1; i < 9; i++) { float d = float(i) * .0085; occ = max(occ, texture(uR, q4(vUv + pas * d * .485, vec2(1., 1.))).r * .206 - h - d * inc * .95); }
  float sh = smoothstep(.0, .022, occ), dif = max(dot(n, uL), 0.); vec3 hv = normalize(uL + vec3(0., 0., 1.)); float sp = max(dot(n, hv), 0.);
  vec3 r = reflect(vec3(0., 0., -1.), n); float fen = smoothstep(.12, .3, r.y) * smoothstep(.85, .55, r.y) * smoothstep(.62, .3, abs(r.x + .18));
  vec3 cle = mix(vec3(1.05, 1., .93), vec3(1.25, .62, .24), uFeu), amb = mix(vec3(.34) + uFond * .05, vec3(.30, .10, .04), uFeu);
  vec3 col = t.rgb * (amb + cle * 1.02 * dif * (1. - .62 * sh)) + (pow(sp, 46.) * .5 + pow(sp, 160.) * .7) * gloss * (1. - sh) * .62 * cle + fen * gloss * .085 * (1. - sh) * cle;
  col += t.rgb * vec3(1.6, .5, .12) * uFeu * (.12 + .5 * pow(1. - max(n.z, 0.), 2.));
  o = vec4(sortie(col), 1.) * smoothstep(.25, .75, t.a) * uAl;
}`;
  /* ingrédients : un petit carré bombé par morceau */
  const VI = COMMUN + `
in vec2 aQ; in vec3 iC; in vec4 iR; in vec4 iD; uniform float uOmbre, uSol; out vec2 vUv, vA; out float vAl, vLum, vFl;
vec3 tourne(vec3 v, vec4 q) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  vec3 p = vec3(aQ * 1.62, 0.); p.z = .22 * (p.x * p.x * .6 - p.y * p.y * .25) * step(iD.w, 90.); vec3 n = tourne(vec3(0., 0., 1.), iR); vec3 q = tourne(p * iD.x, iR) + iC; vAl = iD.z; vFl = iD.w;
  if (uOmbre > .5) { float z = max(iC.z - uSol, 0.); q.z = uSol + .004; q.xy += vec2(.55, -.6) * z * .8; vAl *= .42 * exp(-z * 2.6); vFl = 1.6 + z * 5.; }
  vec3 nv = uM * n; vLum = .60 + .52 * abs(dot(nv, uL)) + (nv.z < 0. ? -.16 : 0.); float c = iD.y; vA = aQ; vUv = (vec2(mod(c, COLS), floor(c / COLS)) + .5 + vec2(aQ.x, -aQ.y) * .47) / vec2(COLS, LIGS); gl_Position = proj(q);
}`.replace(/COLS/g, POSES.cols + '.').replace(/LIGS/g, POSES.lig + '.');
  const FI = COMMUN + `
in vec2 vUv, vA; in float vAl, vLum, vFl; uniform sampler2D uC; uniform float uOmbre; out vec4 o;
void main() { vec4 t = lin(texture(uC, vUv, vFl)); if (uOmbre > .5) { float a = t.a * vAl; o = vec4(vec3(.10, .03, .0) * a, a); return; }
  vec3 cle = mix(vec3(1.), vec3(1.2, .6, .3), uFeu); float a = smoothstep(.12, .7 + vFl * .1, t.a) * vAl; o = vec4(sortie(t.rgb * vLum * cle), 1.) * a; }`;
  /* carton, ombre au sol, braises */
  const VB = COMMUN + `
in vec3 aB; in vec3 aN; in vec2 aU; uniform vec4 uT; uniform float uCh, uSpin; uniform int uQuoi; out vec2 vUv; out vec3 vN, vP;
void main() { vec3 q = aB, n = aN; if (uCh > -9.) { float s = sin(uCh), c = cos(uCh); vec2 k = vec2(q.y - 1.1, q.z); q.yz = vec2(1.1 + k.x * c + k.y * s, .27 - k.x * s + k.y * c); n = vec3(n.x, n.y * c + n.z * s, -n.y * s + n.z * c); }
  float a = sin(uSpin), b = cos(uSpin); q.xy = mat2(b, a, -a, b) * q.xy; n.xy = mat2(b, a, -a, b) * n.xy; vP = q; q = q * uT.w + uT.xyz; vN = uM * n; vUv = aU; gl_Position = proj(q); }`;
  const FB = COMMUN + `
in vec2 vUv; in vec3 vN, vP; uniform sampler2D uC; uniform float uAl; uniform int uQuoi; out vec4 o;
void main() {
  if (uQuoi == 1) { float d = length(vUv * 2. - 1.), a = smoothstep(1., .42, d); a = a * a * .55 * uAl; o = vec4(vec3(.09, .02, .0) * a, a); return; }
  bool dehors = gl_FrontFacing; vec3 n = normalize(dehors ? vN : -vN); float k = .55 + .5 * max(dot(n, uL), 0.); vec2 e = min(vUv, 1. - vUv); float bord = smoothstep(.0, .16, min(e.x, e.y));
  vec3 c = dehors ? (uQuoi == 2 ? lin(texture(uC, vUv)).rgb : vec3(.93, .92, .90)) : vec3(.62, .40, .19) * (.62 + .38 * bord); if (!dehors) c *= .96 + .04 * sin(vUv.x * 260.);
  o = vec4(sortie(c * k * 1.02), 1.) * uAl; }`;
  const VE = COMMUN + `in vec3 aE; uniform float uT0, uPx; out float vA; void main() { float t = fract(aE.z + uT0 * (.10 + .12 * aE.y)); vec2 p = vec2(aE.x * 2. - 1. + .10 * sin(t * 9. + aE.y * 20.), -1.1 + 2.3 * t); gl_Position = vec4(p, 0., 1.); gl_PointSize = uPx * (1.4 + 4.5 * aE.y * aE.y); vA = uFeu * smoothstep(0., .12, t) * smoothstep(1., .45, t); }`;
  const FE = COMMUN + `in float vA; out vec4 o; void main() { float d = length(gl_PointCoord * 2. - 1.), a = exp(-d * d * 4.5) * vA; o = vec4(vec3(1., .46, .12) * a, a * .35); }`;
  const prog = (v, f, at) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; p.u = n => u[n] ??= gl.getUniformLocation(p, n); return p; };
  let PP, PI, PB, PE; try { PP = prog(VP, FP, ['aP']); PI = prog(VI, FI, ['aQ', 'iC', 'iR', 'iD']); PB = prog(VB, FB, ['aB', 'aN', 'aU']); PE = prog(VE, FE, ['aE']); } catch (e) { console.warn(e.message); return null; }
  const tampon = (d, t = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
  /* un huitième de pizza */
  const NR = 64, NA = 24, v = [], ix = []; for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) v.push(i / NR, j / NA, 0, 0);
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } const nHaut = ix.length;
  for (const u of [0, 1]) { const d = v.length / 4; for (let i = 0; i <= NR; i++) v.push(i / NR, u, 0, 1, i / NR, u, 1, 1); for (let i = 0; i < NR; i++) { const a = d + i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  const vaoP = gl.createVertexArray(); gl.bindVertexArray(vaoP); tampon(new Float32Array(v)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); tampon(new Uint16Array(ix), gl.ELEMENT_ARRAY_BUFFER);
  /* morceaux */
  const G = 6, g = [], gi = []; for (let i = 0; i <= G; i++) for (let j = 0; j <= G; j++) g.push(j / G * 2 - 1, i / G * 2 - 1); for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) { const a = i * (G + 1) + j; gi.push(a, a + 1, a + G + 1, a + 1, a + G + 2, a + G + 1); }
  const vaoI = gl.createVertexArray(), MAXI = 400, inst = new Float32Array(MAXI * 11), bufI = gl.createBuffer(); gl.bindVertexArray(vaoI); tampon(new Float32Array(g)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); tampon(new Uint16Array(gi), gl.ELEMENT_ARRAY_BUFFER);
  gl.bindBuffer(gl.ARRAY_BUFFER, bufI); gl.bufferData(gl.ARRAY_BUFFER, inst.byteLength, gl.DYNAMIC_DRAW); [[1, 3, 0], [2, 4, 12], [3, 4, 28]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, o); gl.vertexAttribDivisor(i, 1); });
  /* carton : quatre points dans le sens direct vu de dehors */
  const B = [], face = (...p) => { const [a, b, c, d] = p, n = (() => { const u = a.map((_, i) => b[i] - a[i]), w = a.map((_, i) => d[i] - a[i]), x = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...x); return x.map(q => q / l); })(), P = q => [...p[q], ...n, ...[[0, 1], [1, 1], [1, 0], [0, 0]][q]]; [0, 1, 2, 0, 2, 3].forEach(q => B.push(...P(q))); }, e = 1.1, z = .27;
  face([-e, e, 0], [e, e, 0], [e, -e, 0], [-e, -e, 0]); face([-e, -e, 0], [e, -e, 0], [e, -e, z], [-e, -e, z]); face([e, -e, 0], [e, e, 0], [e, e, z], [e, -e, z]); face([e, e, 0], [-e, e, 0], [-e, e, z], [e, e, z]); face([-e, e, 0], [-e, -e, 0], [-e, -e, z], [-e, e, z]);
  const f0 = B.length / 8; face([-e, -e, 0], [e, -e, 0], [e, e, 0], [-e, e, 0]); const f1 = B.length / 8; face([-e, -e, -.2], [e, -e, -.2], [e, -e, 0], [-e, -e, 0]); face([e, -e, -.2], [e, e, -.06], [e, e, 0], [e, -e, 0]); face([-e, e, -.06], [-e, -e, -.2], [-e, -e, 0], [-e, e, 0]);
  const f2 = B.length / 8; const q = 1.42; face([-q, -q, 0], [q, -q, 0], [q, q, 0], [-q, q, 0]); const f3 = B.length / 8;
  const vaoB = gl.createVertexArray(); gl.bindVertexArray(vaoB); tampon(new Float32Array(B)); [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); });
  const nE = 110, vaoE = gl.createVertexArray(); gl.bindVertexArray(vaoE); tampon(new Float32Array(Array.from({ length: nE * 3 }, Math.random))); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);

  /* textures */
  const ani = gl.getExtension('EXT_texture_filter_anisotropic');
  const image = async u => { const im = new Image(); im.decoding = 'async'; im.src = u; await im.decode(); return im; };
  const poser = (im, gris) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !gris); gris ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, im) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); if (!gris) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gris ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); if (ani && !gris) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; };
  const charge = async (u, gris) => { const im = await image(u); try { return poser(im, gris); } catch { const b = URL.createObjectURL(await (await fetch(u)).blob()); try { return poser(await image(b), gris); } finally { URL.revokeObjectURL(b); } } };
  const cache = new Map();
  const S = { prete: false, perdue: false,
    matiere(id) { let m = cache.get(id); if (m) { cache.delete(id); cache.set(id, m); return m; } m = { ok: false }; m.p = Promise.all([charge(IMG('relief/' + id + '-c')), charge(IMG('relief/' + id + '-r'), true)]).then(([c, r]) => { Object.assign(m, { c, r, ok: true }); S.sale = true; }); m.p.catch(() => cache.delete(id)); cache.set(id, m);
      if (cache.size > 14) for (const [k, x] of cache) if (k[0] !== '_' && x.ok && k !== id) { gl.deleteTexture(x.c); gl.deleteTexture(x.r); cache.delete(k); break; } return m; },
    async divers() { [S.ing, S.couv] = await Promise.all([charge(IMG('relief/ingredients')), charge(IMG('relief/couvercle'))]); S.sale = true; } };
  cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); S.perdue = true; S.surPerte?.(); });

  /* ---------- dessin ---------- */
  let W = 1, H = 1, dpr = 1; S.taille = (w, h) => { dpr = Math.min(devicePixelRatio || 1, 2); W = w; H = h; const a = Math.round(w * dpr), b = Math.round(h * dpr); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; } S.sale = true; };
  const LV = [-.50, .58, .64], norme = a => { const l = Math.hypot(...a); return a.map(x => x / l); }; let vue, lum = norme(LV), feu = 0, fond = [0, 0, 0];
  /* caméra : centre et rayon en pixels, inclinaison et roulis en radians */
  S.vue = (cx, cy, r, inc, rou = 0) => { const c = Math.cos(inc), s = Math.sin(inc), a = Math.cos(rou), b = Math.sin(rou); vue = { M: [a, -s * b, -c * b, 0, c, -s, b, s * a, c * a], S: [2 * r / W, 2 * r / H], O: [2 * cx / W - 1, 1 - 2 * cy / H], cx, cy, r }; };
  S.ecran = (x, y, h) => { const M = vue.M, X = M[0] * x + M[3] * y + M[6] * h, Y = M[1] * x + M[4] * y + M[7] * h, Z = M[2] * x + M[5] * y + M[8] * h, w = 7 - Z; return [vue.cx + X * 7 * vue.r / w, vue.cy - Y * 7 * vue.r / w]; };
  S.lumiere = (dx, dy, f, bg) => { lum = norme([LV[0] + dx, LV[1] + dy, LV[2]]); feu = f; if (f) lum = norme([lum[0] * (1 - f) + .1 * f, lum[1] * (1 - f) + .8 * f, lum[2] * (1 - f) + .5 * f]); fond = bg; };
  const commun = p => { gl.useProgram(p); gl.uniformMatrix3fv(p.u('uM'), false, vue.M); gl.uniform2fv(p.u('uS'), vue.S); gl.uniform2fv(p.u('uO'), vue.O); gl.uniform3fv(p.u('uL'), lum); gl.uniform1f(p.u('uFeu'), feu); gl.uniform3fv(p.u('uFond'), fond); };
  const tex = (p, n, i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.u(n), i); };
  S.debut = () => { gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(true); };
  S.profondeur = () => gl.clear(gl.DEPTH_BUFFER_BIT);
  /* parts : k => [dx, dy, dz, échelle] ou null si la part est partie */
  S.pizza = (m, { spin = 0, alpha = 1, parts, z = 0, relief = 1, e = 1, cru = 0 } = {}) => {
    if (!m?.ok) return; commun(PP); gl.bindVertexArray(vaoP); tex(PP, 'uC', 0, m.c); tex(PP, 'uR', 1, m.r); gl.uniform1f(PP.u('uSpin'), spin); gl.uniform1f(PP.u('uAl'), alpha); gl.uniform1f(PP.u('uH'), relief); gl.uniform1f(PP.u('uCru'), cru);
    const M = vue.M, L = [M[0] * lum[0] + M[1] * lum[1] + M[2] * lum[2], M[3] * lum[0] + M[4] * lum[1] + M[5] * lum[2], M[6] * lum[0] + M[7] * lum[1] + M[8] * lum[2]], s = Math.sin(spin), c = Math.cos(spin); gl.uniform3f(PP.u('uLl'), c * L[0] + s * L[1], -s * L[0] + c * L[1], L[2]);
    for (let k = 0; k < 8; k++) { const q = parts ? parts(k) : [0, 0, 0, 1]; if (!q) continue; const a = k * Math.PI / 4 - Math.PI / 2; gl.uniform2f(PP.u('uA'), a - (parts ? 0 : .002), a + Math.PI / 4 + (parts ? 0 : .002)); gl.uniform4f(PP.u('uT'), q[0], q[1], q[2] + z, q[3] * e); gl.drawElements(gl.TRIANGLES, parts ? ix.length : nHaut, gl.UNSIGNED_SHORT, 0); }
  };
  S.ombre = (x, y, h, ech, al) => { commun(PB); gl.bindVertexArray(vaoB); gl.uniform1i(PB.u('uQuoi'), 1); gl.uniform1f(PB.u('uCh'), -10); gl.uniform1f(PB.u('uSpin'), 0); gl.uniform4f(PB.u('uT'), x, y, h, ech); gl.uniform1f(PB.u('uAl'), al); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, f2, f3 - f2); gl.depthMask(true); };
  S.carton = (z, ouvert, al = 1, spin = 0, partie = 0) => { commun(PB); gl.bindVertexArray(vaoB); gl.uniform4f(PB.u('uT'), 0, 0, z, 1); gl.uniform1f(PB.u('uAl'), al); gl.uniform1f(PB.u('uSpin'), spin); tex(PB, 'uC', 0, S.couv); if (partie !== 2) { gl.uniform1f(PB.u('uCh'), -10); gl.uniform1i(PB.u('uQuoi'), 0); gl.drawArrays(gl.TRIANGLES, 0, f0); } if (partie !== 1) { gl.uniform1f(PB.u('uCh'), ouvert); gl.uniform1i(PB.u('uQuoi'), 2); gl.drawArrays(gl.TRIANGLES, f0, f1 - f0); gl.uniform1i(PB.u('uQuoi'), 0); gl.drawArrays(gl.TRIANGLES, f1, f2 - f1); } };
  S.braises = t => { if (feu < .01) return; commun(PE); gl.bindVertexArray(vaoE); gl.uniform1f(PE.u('uT0'), t); gl.uniform1f(PE.u('uPx'), 2.2 * dpr); gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.POINTS, 0, nE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); };
  /* L : [x, y, z, qx, qy, qz, qw, taille, case, opacité, flou] ; du fond vers l'avant */
  S.morceaux = (L, sol = null, prof = true) => {
    if (!S.ing || !L.length) return; const M = vue.M, d = a => M[2] * a[0] + M[5] * a[1] + M[8] * a[2]; L.sort((a, b) => d(a) - d(b)); if (L.length > MAXI) L.length = MAXI; L.forEach((a, i) => inst.set(a, i * 11));
    commun(PI); gl.bindVertexArray(vaoI); gl.bindBuffer(gl.ARRAY_BUFFER, bufI); gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst.subarray(0, L.length * 11)); tex(PI, 'uC', 0, S.ing); gl.depthMask(false); if (!prof) gl.disable(gl.DEPTH_TEST);
    if (sol !== null) { gl.uniform1f(PI.u('uOmbre'), 1); gl.uniform1f(PI.u('uSol'), sol); gl.drawElementsInstanced(gl.TRIANGLES, gi.length, gl.UNSIGNED_SHORT, 0, L.length); } gl.uniform1f(PI.u('uOmbre'), 0); gl.drawElementsInstanced(gl.TRIANGLES, gi.length, gl.UNSIGNED_SHORT, 0, L.length); gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
  };
  return S;
}
/* quaternions : lacet autour de z, puis bascule autour d'un axe horizontal */
const quat = (lacet, axe, angle) => { const c = Math.cos(lacet / 2), s = Math.sin(lacet / 2), k = Math.cos(angle / 2), l = Math.sin(angle / 2), x = Math.cos(axe) * l, y = Math.sin(axe) * l; return [x * c + y * s, y * c - x * s, k * s, k * c]; };
