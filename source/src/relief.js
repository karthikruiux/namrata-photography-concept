// Gives a flat photo real depth: a small depth map moves near things more than far things.
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D c,d;uniform vec2 o,s,b;uniform float z;
void main(){vec2 u=b+v*s;u=mix(vec2(.5),u,1./z);vec2 q=u;float h=1.,k=0.,ph=1.,pk=0.;
for(int i=0;i<28;i++){q=u+o*(h-.38);k=texture2D(d,q).r;if(k>=h)break;ph=h;pk=k;h-=1./28.;}
float a=k-h,e=ph-pk,m=clamp(a/max(a+e,1e-4),0.,1.);q=u+o*(mix(h,ph,m)-.38);
gl_FragColor=vec4(texture2D(c,clamp(q,.001,.999)).rgb,1.);}`;
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

export function relief(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return null;
  const pr = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(pr, x); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['c', 'd', 'o', 's', 'b', 'z'].map(n => [n, gl.getUniformLocation(pr, n)])); gl.uniform1i(U.c, 0); gl.uniform1i(U.d, 1);
  const tex = [0, 1].map(n => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; });
  let ratio = 1, at = [.5, .5], w = 0, h = 0, turn = 0, last = '', dead = false; const me = { ready: false };
  canvas.addEventListener('webglcontextlost', () => { dead = true; me.ready = false; canvas.style.opacity = 0; });
  // photo, depth map and the same object-position the <img> uses
  me.set = async (src, depth, pos = [.5, .5]) => { const n = ++turn; me.ready = false; const [a, b] = await Promise.all([load(src), load(depth)]); if (n !== turn || dead) return false;
    [a, b].forEach((i, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); }); ratio = a.width / a.height; at = pos; last = ''; return me.ready = true; };
  me.size = (cw, ch) => { cw = Math.round(cw); ch = Math.round(ch); if (cw === w && ch === h || !cw || !ch) return; canvas.width = w = cw; canvas.height = h = ch; gl.viewport(0, 0, w, h); last = ''; };
  me.draw = (x, y, z = 1.05) => { if (!me.ready || !w) return; const key = x.toFixed(4) + y.toFixed(4) + z.toFixed(4); if (key === last) return; last = key;
    const r = w / h, sx = r > ratio ? 1 : r / ratio, sy = r > ratio ? ratio / r : 1; gl.uniform2f(U.s, sx, sy); gl.uniform2f(U.b, (1 - sx) * at[0], (1 - sy) * at[1]); gl.uniform2f(U.o, x, y * ratio); gl.uniform1f(U.z, z); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  me.stop = () => { turn++; me.ready = false; if (!dead) gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  return me;
}
