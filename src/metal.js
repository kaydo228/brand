const vertex = 'attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}';
const fragment = /* glsl */ `
precision highp float;
uniform vec2 size;
uniform vec2 aim;
uniform float time;
mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
float body(vec3 p) {
  p.xy=rot(-.49+.08*sin(time*.45))*p.xy;
  p.yz=rot(.29+aim.y*.1)*p.yz;
  p.xz=rot(aim.x*.14)*p.xz;
  p.x/=1.08; p.y*=1.08;
  float a=atan(p.y,p.x);
  float w=time*.76;
  float bend=.095*sin(3.*a+w)+.05*cos(2.*a-w*.75);
  float breadth=.18+.035*cos(3.*a-w)+.030*sin(2.*a+.4);
  float ridge=.019*cos(19.*a+7.*p.z+w*.7) + .008*sin(26.*p.z+12.*a-w);
  vec2 q=vec2(length(p.xy)-.84-bend,p.z+.087*cos(3.*a-w*.92));
  return (length(q*vec2(.88,1.26))-breadth+ridge)*.76;
}
vec3 environment(vec3 r) {
  vec3 c=vec3(.06,.069,.083);
  float slant=r.y*.74 + r.x*.66;
  c+=vec3(.9,.91,.94)*.85*exp(-pow((slant-.32)*4.5,2.));
  c+=vec3(.72,.79,.92)*.50*exp(-pow((slant+.42)*13.,2.));
  c+=vec3(1.,.80,.64)*.36*exp(-pow((r.x+.34*r.z+.58)*8.,2.));
  c*=.84+.16*sin(14.*r.z+5.*r.x);
  return c;
}
void main() {
  vec2 uv=(gl_FragCoord.xy-.5*size)/max(size.y,1.);
  vec3 bg=vec3(.095,.104,.123)*(1.2-.60*length(uv*vec2(1.2,1.2)));
  float band=.011*sin(uv.y*8.-uv.x*5.);
  bg+=vec3(band);
  float grit=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
  bg+=grit*.035;
  vec3 origin=vec3(uv*2.83,2.85);
  vec3 ray=normalize(vec3(uv*.20,-1.));
  float d=0.; float hit=0.;
  for(int i=0;i<53;i++){
    float s=body(origin+ray*d);
    if(s<.004){hit=1.;break;}
    if(d>5.8)break;
    d+=s;
  }
  vec3 color=bg;
  float opacity=0.;
  if(hit>.5){
    opacity=1.;
    vec3 p=origin+ray*d;
    vec2 h=vec2(.002,0.);
    vec3 n=normalize(vec3(body(p+h.xyy)-body(p-h.xyy),body(p+h.yxy)-body(p-h.yxy),body(p+h.yyx)-body(p-h.yyx)));
    vec3 r=reflect(ray,n);
    float edge=pow(1.-clamp(dot(n,-ray),0.,1.),2.);
    float strip=exp(-pow((r.y+r.x*.28+.64)*32.,2.));
    color=environment(r)*(.84+.33*edge)+strip*vec3(.44,.49,.59);
    color+=.055*max(dot(n,normalize(vec3(-.6,.7,.1))),0.);
    color+=grit*.038;
  }
  gl_FragColor=vec4(clamp(color,0.,1.),opacity);
}
`;
export function ChromeStudy(panel) {
  const canvas = panel?.querySelector('canvas');
  let gl;
  try { gl = canvas?.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true, powerPreference: 'low-power' }); } catch { return null; }
  if (!gl) return null;
  const program = gl.createProgram();
  const shaders = [];
  function compile(kind, code) {
    const shader = gl.createShader(kind);
    shaders.push(shader);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return false;
    gl.attachShader(program, shader);
    return true;
  }
  if (!compile(gl.VERTEX_SHADER, vertex) || !compile(gl.FRAGMENT_SHADER, fragment)) {
    shaders.forEach((s) => gl.deleteShader(s)); gl.deleteProgram(program); return null;
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    shaders.forEach((s) => gl.deleteShader(s)); gl.deleteProgram(program); return null;
  }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  gl.useProgram(program);
  const a = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const size = gl.getUniformLocation(program, 'size');
  const time = gl.getUniformLocation(program, 'time');
  const aim = gl.getUniformLocation(program, 'aim');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let id = 0, last = 0, elapsed = 0, visible = true;
  let animateUntil = performance.now() + 4200;
  let moving = !media.matches;
  let x = 0, y = 0, tx = 0, ty = 0;
  function paint() {
    gl.uniform2f(size, canvas.width, canvas.height);
    gl.uniform1f(time, elapsed);
    gl.uniform2f(aim, x, y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function resize() {
    const box = panel.getBoundingClientRect();
    const scale = Math.min(1.15, 520 / Math.max(1, box.width));
    canvas.width = Math.max(1, Math.round(box.width * scale));
    canvas.height = Math.max(1, Math.round(box.height * scale));
    gl.viewport(0, 0, canvas.width, canvas.height); paint();
  }
  const active = (now) => moving && visible && !document.hidden && now < animateUntil;
  function tick(now) {
    if (!active(now)) { id = 0; last = 0; return; }
    if (!last || now - last >= 39) {
      elapsed += last ? Math.min((now - last) / 1000, .08) : 0;
      last = now;
      x += (tx - x) * .095; y += (ty - y) * .095; paint();
    }
    id = requestAnimationFrame(tick);
  }
  function sync() {
    const running = active(performance.now());
    if (running && !id) id = requestAnimationFrame(tick);
    else if (!running && id) { cancelAnimationFrame(id); id = 0; last = 0; }
  }
  const pointer = (e) => {
    if (!moving) return;
    const r = panel.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width * 2 - 1;
    ty = (e.clientY - r.top) / r.height * 2 - 1;
    animateUntil = Math.max(animateUntil, performance.now() + 700); sync();
  };
  const reset = () => { tx = 0; ty = 0; animateUntil = Math.max(animateUntil, performance.now() + 700); sync(); };
  const onPreference = (e) => { moving = !e.matches; if (moving) animateUntil = performance.now() + 900; sync(); };
  media.addEventListener('change', onPreference);
  const watch = new ResizeObserver(resize); watch.observe(panel); resize();
  const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  intersection.observe(panel);
  panel.addEventListener('pointermove', pointer); panel.addEventListener('pointerleave', reset);
  document.addEventListener('visibilitychange', sync);
  sync();
  return {
    destroy() {
      cancelAnimationFrame(id); watch.disconnect(); intersection.disconnect();
      panel.removeEventListener('pointermove', pointer); panel.removeEventListener('pointerleave', reset);
      document.removeEventListener('visibilitychange', sync);
      media.removeEventListener('change', onPreference);
      gl.deleteBuffer(buffer); shaders.forEach((s) => gl.deleteShader(s)); gl.deleteProgram(program);
    },
  };
}
