// المشي بالمول: صور كروية من محطات بنص الصالة، تنعرض على هندسة الصالة الحقيقية.
// هيچ الكاميرا تمشي بين محطتين وما تقفز، والواجهات فتحات شفافة ينرسم وراها داخل كل محل بعمقه واسمه.

/** أبعاد الصالة بالمتر، نفس المشهد اللي ترندرت منه */
export const NODES = 8;
export const PER = 10;
const FIRST = 3.9;
const PITCH = 5;
const NODE0 = 6.1;
const EYE = 1.7;
export const SLOTS = PER * 4;
/** أشكال الداخل المختلفة: عشرين محل عرض والشكل العام */
const ROOMS = 22;

/** الواجهات مرقّمة: الأرضي يسار 0-9 ويمين 10-19، والعلوي يسار 20-29 ويمين 30-39 */
export interface Slot {
  label: string;
  /** صورة الداخل */
  look: string;
  /** قطعتين من بضاعته توگف ورا الزجاج */
  goods: Ware[];
}
export interface Ware {
  src: string;
  /** ارتفاعها بالمتر. الصغيرة والمجهولة توگف على قاعدة */
  h: number | null;
  /** صورة من كاميرا المحل بخلفيتها، تنعرض لوحة */
  photo: boolean;
}
export const slotSide = (i: number): 1 | -1 => (Math.floor(i / PER) % 2 ? 1 : -1);
const slotUp = (i: number): boolean => i >= PER * 2;
const slotY = (i: number): number => FIRST + 2.2 + (i % PER) * PITCH;
export const slotNode = (i: number): number => Math.min(NODES - 1, i % PER);
const nodeY = (q: number): number => NODE0 + PITCH * q;

const VERT = `#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p*2.-1.;gl_Position=vec4(uv,0.,1.);}`;

const FRAG = `#version 300 es
precision highp float;precision highp sampler2DArray;
in vec2 uv;out vec4 o;
uniform vec3 P;uniform mat3 M;uniform vec2 F;uniform float C;
uniform sampler2D A,B;uniform vec3 PA,PB;uniform float K;
uniform sampler2DArray W,S,D;uniform float L[${SLOTS}],G[${SLOTS}];uniform float HOT,LIT,PX,GO;
const float PI=3.14159265;
// أول شي يصدمه النظر: أرضية، جدار، ممر فوگ، لو القبو
float side(vec3 p,vec3 d){
  float s=d.x<0.?-1.:1.;float a=(s*7.4-p.x)/d.x,z=p.z+a*d.z;
  if(z<=5.)return a;
  if(z<12.3){
    float top=z<8.65?8.65:z<9.1?-1.:12.3;if(top<0.)return a;
    float b=(s*10.-p.x)/d.x;return p.z+b*d.z<top?b:(top-p.z)/d.z;
  }
  return 1e5;
}
float hit(vec3 p,vec3 d){
  float t=1e5;
  if(abs(d.x)>1e-5)t=side(p,d);
  if(t>9e4&&d.z>0.){float a=d.x*d.x+d.z*d.z,h=p.z-12.6,b=p.x*d.x+h*d.z,c=p.x*p.x+h*h-51.;t=(-b+sqrt(max(0.,b*b-a*c)))/a;}
  if(d.z<0.)t=min(t,-p.z/d.z);
  if(abs(d.y)>1e-5)t=min(t,((d.y>0.?57.4:3.4)-p.y)/d.y);
  return t;
}
vec4 pano(sampler2D T,vec3 at,vec3 x){vec3 r=normalize(x-at);return textureLod(T,vec2(atan(r.x,r.y)/(2.*PI)+.5,.5-asin(clamp(r.z,-1.,1.))/PI),0.);}
float bar(float x,float a,float b){float e=fwidth(x)*.75+1e-5;return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));}
// داخل المحل: غرفة بعمق 6 متر، وصورتها تنعرض على جدرانها
vec3 room(float layer,vec2 w,vec3 d,float far,int n){
  vec3 t3=vec3((sign(d.x)*2.1-w.x)/d.x,6.2/max(d.y,1e-4),((d.z>0.?3.9:0.)-w.y)/d.z);
  float t=min(min(abs(t3.x),t3.y),abs(t3.z));vec3 x=vec3(w.x,0.,w.y)+d*t;
  float f=7./(7.+x.y);vec2 q=vec2(x.x*f/4.2+.5,1.-(1.7+(x.z-1.7)*f)/3.9);
  vec3 c=texture(W,vec3(clamp(q,.004,.996),layer)).rgb;
  if(G[n]<.5)return c;
  // البضاعة ورا الزجاج: كل قطعة تلتفت على الزبون، وظلها تحتها
  vec2 eye=vec2(w.x,0.)-d.xy*far;
  for(int k=0;k<2;k++){
    vec2 at=vec2(k==0?-1.42:1.42,1.);
    if(x.z<.01){vec2 e=(x.xy-at)*vec2(1.7,2.6);c*=1.-.62*exp(-dot(e,e));}
    vec2 m=normalize(at-eye);float g=dot(at-vec2(w.x,0.),m)/dot(d.xy,m);vec3 y=vec3(w.x,0.,w.y)+d*g;
    vec2 v=vec2(dot(y.xy-at,vec2(m.y,-m.x))/1.3+.5,1.-y.z/1.3);
    if(g>0.&&v.x>0.&&v.x<1.&&v.y>0.&&v.y<1.){
      vec4 b=textureLod(D,vec3((v.x+float(k))*.5,v.y,float(n)),clamp(log2((far+g)*PX),0.,4.));
      c=c*(1.-b.a)+b.rgb*vec3(1.,.955,.88);
    }
  }
  return c;
}
vec3 fronts(vec3 p,vec3 d){
  if(abs(d.x)<1e-4)return vec3(0.);
  float s=d.x<0.?-1.:1.,z0=0.,g=3.85,H=4.55,a=(s*7.4-p.x)/d.x,up=0.;vec3 h=p+a*d;
  if(h.z>4.77){a=(s*10.-p.x)/d.x;h=p+a*d;z0=5.;g=2.95;H=3.65;up=20.;}
  float y=h.y-${FIRST},i=clamp(floor(y/5.),0.,9.),f=y-i*5.,u=(s>0.?4.4-f:f)/4.4,z=h.z-z0;
  int n=int(up+(s>0.?10.:0.)+i);float hot=float(n)==HOT?LIT:0.;
  if(z>g+.04){
    float m=texture(S,vec3(clamp(u,0.,1.),clamp((H-z)/(H-g-.08),0.,1.),float(n))).r;
    return mix(mix(vec3(.035),vec3(1.),m),mix(vec3(1.,.94,0.),vec3(.03),m),hot);
  }
  vec2 w=vec2((u-.5)*4.2,clamp(z/g,0.,1.)*3.95);
  vec3 r=vec3(-s*d.y*.9545,abs(d.x)*.9545,d.z*3.95/g);
  vec3 c=L[n]<0.?vec3(.55,.43,.30):room(L[n],w,r,a,n);
  c*=1.+.10*hot;
  // انعكاس الصالة على الزجاج
  vec3 rd=vec3(-d.x,d.y,d.z);float fr=pow(1.-min(1.,abs(d.x)/length(d)),4.);
  if(up<1.){vec4 e=pano(A,PA,h+rd*hit(h-vec3(s*.01,0.,0.),rd));c=mix(c,e.rgb,(.03+.55*fr)*e.a);}
  float k=max(max(max(bar(abs(w.x),2.015,9.),bar(w.y,-1.,.09)),max(bar(w.y,3.85,9.),bar(w.y,2.86,2.96))),max(bar(w.x,-1.05,-.965),bar(w.x,1.0075,1.0925)*step(w.y,2.9)));
  return mix(c,vec3(.045),k);
}
// النخل والمصاطب يم الأعمدة: كل عمود زوجي نخلة بحوضها، والفردي مصطبة
float thing(vec3 p,vec3 d,float s,float e){
  float t=1e5;vec3 m=1./(d+vec3(1e-6));
  for(int i=0;i<7;i++){
    bool palm=(i&1)==0;vec3 at=vec3(s*(palm?5.75:5.65),8.6+5.*float(i),0.),h=palm?vec3(.62,.62,.5):vec3(.3,1.,.46);
    vec3 a=(at-vec3(h.xy+e,.01)-p)*m,b=(at+vec3(h.xy+e,h.z+e*.5)-p)*m,lo=min(a,b),hi=max(a,b);
    float n=max(max(lo.x,lo.y),lo.z);if(n<min(min(hi.x,hi.y),hi.z)&&n>1e-3)t=min(t,n);
    if(palm){
      vec2 q=p.xy-at.xy;float r=.3+e,A=dot(d.xy,d.xy),H=dot(q,d.xy),D=H*H-A*(dot(q,q)-r*r);
      if(D>0.){float k=(-H-sqrt(D))/A,z=p.z+k*d.z;if(k>1e-3&&z>.4&&z<6.3)t=min(t,k);}
    }
  }
  return t;
}
void main(){
  vec3 d=M*vec3(uv.x*F.x,1.,(uv.y-C)*F.y);float t=hit(P,d),k=K;
  vec3 f=fronts(P,d);
  if(GO>0.){
    // وهو يمشي: القطعة اللي گدام تنرسم بمكانها، واللي وراها تنوخذ من الصورة اللي تشوفها
    float s=d.x<0.?-1.:1.;t=min(t,thing(P,d,s,0.));vec3 x=P+d*t;
    if(K>0.&&abs(x.x)>2.){
      bool a=thing(PA,x-PA,s,.07)<.97,b=thing(PB,x-PB,s,.07)<.97;
      if(a&&!b)k=1.;if(b&&!a)k=0.;
    }
  }
  vec3 x=P+d*t;vec4 a=pano(A,PA,x);vec3 c=a.rgb+f*(1.-a.a);
  if(k>0.){vec4 b=pano(B,PB,x);c=mix(c,b.rgb+f*(1.-b.a),k);}
  o=vec4(c,1.);
}`;

type V3 = [number, number, number];
export interface Hit {
  slot: number | null;
  /** المحطة اللي على الأرضية، إذا الضغطة على الممشى */
  node: number | null;
}
/** نفس حساب الرسم، بس لنقطة وحدة: شنو تحت الإصبع */
function cast(p: V3, d: V3): Hit {
  const none: Hit = { slot: null, node: null };
  const s = d[0] < 0 ? -1 : 1;
  const a = Math.abs(d[0]) < 1e-5 ? 1e5 : (s * 7.4 - p[0]) / d[0];
  if (d[2] < 0) {
    const t = -p[2] / d[2];
    if (t < a) {
      const y = p[1] + t * d[1];
      return y < 3.4 || y > 57.4
        ? none
        : {
            slot: null,
            node: Math.max(0, Math.min(NODES - 1, Math.round((y - NODE0) / PITCH))),
          };
    }
  }
  if (a > 9e4) return none;
  let up = 0;
  let y = p[1] + a * d[1];
  let z = p[2] + a * d[2];
  if (z > 5) {
    const b = (s * 10 - p[0]) / d[0];
    y = p[1] + b * d[1];
    z = p[2] + b * d[2] - 5;
    if (z > 3.65) return none;
    up = PER * 2;
  } else if (z > 4.55) return none;
  const i = Math.floor((y - FIRST) / PITCH);
  if (i < 0 || i >= PER || y - FIRST - i * PITCH > 4.4) return none;
  return { slot: up + (s > 0 ? PER : 0) + i, node: null };
}

const wrap = (a: number): number => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

export interface WalkEvents {
  /** تقدّم أول تحميل من 0 إلى 1 */
  load: (p: number) => void;
  ready: () => void;
  fail: () => void;
  /** وين واگف ووين يباوع، بس إذا تغيّرت المحطة أو الواجهة اللي گدامه */
  at: (node: number, facing: number | null, back: boolean) => void;
  hover: (slot: number | null) => void;
  pick: (hit: Hit) => void;
  busy: (on: boolean) => void;
}

export class Walker {
  private gl: WebGL2RenderingContext;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private panos = new Map<number, { t: WebGLTexture; at: number }>();
  private wait = new Map<number, Promise<void>>();
  private rooms: WebGLTexture;
  private signs: WebGLTexture;
  private wares: WebGLTexture;
  private cell: number;
  /** شنو معروض بكل واجهة، حتى ما ينرسم مرتين */
  private shown = new Map<number, string>();
  private wareJob = 0;
  private layers = new Map<string, number>();
  private slots: (Slot | null)[] = Array.from({ length: SLOTS }, () => null);
  private q = 0;
  private qT = 0;
  private v = 0;
  private yaw = 0;
  private yawT = 0;
  private pitch = 0.05;
  private pitchT = 0.05;
  private stiff = 5;
  /** اللوحة تغطي تحت الشاشة، فالنظر يتوسّط الجزء المكشوف */
  private c = 0;
  private cT = 0;
  /** دقة الرسم وقت الحركة: تنزل إذا الجهاز ثگيل، وترجع كاملة لما يوگف */
  private scale = 1;
  private slow = 0;
  private full = true;
  /** الدخول للمحل: 0 بالممشى، 1 گدام الزجاج */
  private e = 0;
  private eT = 0;
  private eSlot = 0;
  private hot = -1;
  private lit = 0;
  private raf = 0;
  private last = 0;
  private dead = false;
  private up = false;
  private stuck = false;
  private seen = '';
  private abort = new AbortController();
  private small: boolean;
  private rw: number;
  private rh: number;
  private jump: boolean;

  constructor(
    private cv: HTMLCanvasElement,
    private path: string,
    private on: WalkEvents,
    o: { small: boolean; still: boolean; node: number },
  ) {
    const gl = cv.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('webgl2');
    this.gl = gl;
    this.small = o.small || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 5120;
    this.jump = o.still;
    this.q = this.qT = o.node;
    [this.rw, this.rh] = this.small ? [640, 594] : [896, 832];
    const sh = (t: number, s: string): WebGLShader => {
      const x = gl.createShader(t)!;
      gl.shaderSource(x, s);
      gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x) ?? 'shader');
      return x;
    };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link');
    gl.useProgram(p);
    for (const n of ['P', 'M', 'F', 'C', 'A', 'B', 'PA', 'PB', 'K', 'W', 'S', 'D', 'L', 'G', 'HOT', 'LIT', 'PX', 'GO']) this.u[n] = gl.getUniformLocation(p, n);
    gl.uniform1i(this.u.A!, 0);
    gl.uniform1i(this.u.B!, 1);
    gl.uniform1i(this.u.W!, 2);
    gl.uniform1i(this.u.S!, 3);
    gl.uniform1i(this.u.D!, 5);
    this.cell = this.small ? 192 : 256;
    gl.uniform1fv(this.u.L!, new Float32Array(SLOTS).fill(-1));
    gl.bindVertexArray(gl.createVertexArray());
    this.rooms = this.array(2, gl.RGB8, this.rw, this.rh, ROOMS);
    this.signs = this.array(3, gl.R8, 1024, 128, SLOTS);
    this.wares = this.array(5, gl.RGBA8, this.cell * 2, this.cell, SLOTS);
    cv.addEventListener('webglcontextlost', this.lost);
    this.events();
    this.size(1);
    this.open().catch(() => this.dead || this.on.fail());
  }

  private lost = (e: Event): void => {
    e.preventDefault();
    if (!this.dead) this.on.fail();
  };
  private array(unit: number, fmt: number, w: number, h: number, n: number): WebGLTexture {
    const gl = this.gl;
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(Math.max(w, h))) + 1, fmt, w, h, n);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const x = gl.getExtension('EXT_texture_filter_anisotropic');
    if (x) gl.texParameterf(gl.TEXTURE_2D_ARRAY, x.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return t;
  }

  /* ——— التحميل ——— */
  private async open(): Promise<void> {
    await this.pano(this.q, (p) => this.on.load(p));
    if (this.dead) return;
    this.up = true;
    this.wake();
    this.on.ready();
    this.ahead();
  }
  /** المحطات القريبة تنزل قبل ما يوصلها */
  private ahead(): void {
    const n = Math.round(this.qT);
    for (const k of this.small ? [n + 1, n - 1] : [n + 1, n - 1, n + 2]) if (k >= 0 && k < NODES) void this.pano(k).catch(console.warn);
  }
  private pano(n: number, step?: (p: number) => void): Promise<void> {
    if (this.panos.has(n)) return Promise.resolve();
    const had = this.wait.get(n);
    if (had) return had;
    const job = this.fetchPano(n, step).finally(() => this.wait.delete(n));
    this.wait.set(n, job);
    return job;
  }
  private async fetchPano(n: number, step?: (p: number) => void): Promise<void> {
    const r = await fetch(`${this.path}/${this.small ? 't' : 'w'}${n}.webp`, {
      signal: this.abort.signal,
    });
    if (!r.ok || !r.body) throw new Error(`pano ${r.status}`);
    let blob: Blob;
    if (step) {
      const all = Number(r.headers.get('content-length')) || 7e5;
      const rd = r.body.getReader();
      const parts: BlobPart[] = [];
      let got = 0;
      for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        parts.push(value as BlobPart);
        got += value.length;
        step(Math.min(1, got / all));
      }
      blob = new Blob(parts, { type: 'image/webp' });
    } else blob = await r.blob();
    const im = await createImageBitmap(blob, {
      premultiplyAlpha: 'premultiply',
      colorSpaceConversion: 'none',
    });
    if (this.dead) return im.close();
    const gl = this.gl;
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im);
    im.close();
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.panos.set(n, { t, at: performance.now() });
    /* الذاكرة: نبقي القريبات بس */
    const keep = this.small ? 3 : 5;
    while (this.panos.size > keep) {
      const far = [...this.panos.keys()].sort((a, b) => Math.abs(b - this.q) + Math.abs(b - this.qT) - Math.abs(a - this.q) - Math.abs(a - this.qT))[0]!;
      gl.deleteTexture(this.panos.get(far)!.t);
      this.panos.delete(far);
    }
    this.wake();
  }

  /** المحلات على الواجهات. ينادى كل ما يتغيّر الكتالوج */
  setSlots(l: (Slot | null)[], font: string): void {
    const gl = this.gl;
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 128;
    const x = c.getContext('2d', { willReadFrequently: true })!;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.direction = 'rtl';
    gl.activeTexture(gl.TEXTURE3);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    l.forEach((s, i) => {
      if (s?.label === this.slots[i]?.label && this.slots[i]) return;
      x.fillStyle = '#000';
      x.fillRect(0, 0, 1024, 128);
      if (s) {
        x.fillStyle = '#fff';
        let z = 86;
        do x.font = `800 ${z}px ${font}`;
        while (x.measureText(s.label).width > 940 && (z -= 4) > 40);
        x.fillText(s.label, 512, 68);
      }
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 1024, 128, 1, gl.RED, gl.UNSIGNED_BYTE, c);
    });
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    this.slots = l;
    void this.loadRooms();
    void this.loadWares(++this.wareJob);
    this.wake();
  }
  /** قطعتين من بضاعة كل محل ورا زجاجه، والأقرب للزبون أول */
  private async loadWares(job: number): Promise<void> {
    const gl = this.gl;
    const n = this.cell;
    const m = n / 1.3;
    const key = (s: Slot | null): string => s?.goods.map((g) => g.src).join() ?? '';
    const flags = (): void => gl.uniform1fv(this.u.G!, new Float32Array(this.slots.map((s, i) => (key(s) && this.shown.get(i) === key(s) ? 1 : 0))));
    const near = (i: number): number => Math.abs((i % PER) - this.q) + (slotUp(i) ? 3 : 0);
    const need = this.slots
      .map((s, i) => ({ s, i }))
      .filter(({ s, i }) => key(s) && this.shown.get(i) !== key(s))
      .sort((a, b) => near(a.i) - near(b.i));
    flags();
    let k = 0;
    await Promise.all(
      [0, 1, 2].map(async () => {
        for (let t = need.shift(); t && !this.dead && job === this.wareJob; t = need.shift()) {
          const { s, i } = t;
          const pics = await Promise.all(
            s!.goods.slice(0, 2).map(async (g) => {
              const im = new Image();
              if (g.photo) im.crossOrigin = 'anonymous';
              im.src = g.src;
              return im.decode().then(
                () => im,
                () => null,
              );
            }),
          );
          if (this.dead || job !== this.wareJob) return;
          const c = document.createElement('canvas');
          c.width = n * 2;
          c.height = n;
          const x = c.getContext('2d')!;
          pics.forEach((im, j) => {
            if (!im) return;
            const g = s!.goods[j]!;
            const small = !g.h || g.h < 0.45;
            const base = small ? 0.46 : 0.015;
            const tall = small ? (g.photo ? 0.74 : 0.56) : Math.min(1.26, g.h!);
            const wide = small ? 0.86 : 1.2;
            const z = Math.min((tall * m) / im.naturalHeight, (wide * m) / im.naturalWidth);
            const [w, h] = [im.naturalWidth * z, im.naturalHeight * z];
            const mid = n * (j + 0.5);
            if (small) {
              x.fillStyle = '#121211';
              x.fillRect(mid - 0.33 * m, n - 0.47 * m, 0.66 * m, 0.47 * m);
              x.fillStyle = '#2c2b29';
              x.fillRect(mid - 0.33 * m, n - 0.47 * m, 0.66 * m, 0.025 * m);
            }
            if (g.photo) {
              x.fillStyle = '#f4f3ef';
              x.fillRect(mid - w / 2 - 4, n - base * m - h - 8, w + 8, h + 8);
            }
            x.drawImage(im, mid - w / 2, n - base * m - h - (g.photo ? 4 : 0), w, h);
          });
          gl.activeTexture(gl.TEXTURE5);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
          gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, n * 2, n, 1, gl.RGBA, gl.UNSIGNED_BYTE, c);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          this.shown.set(i, key(s));
          k += 1;
          if (k % 6 === 0 || !need.length) {
            gl.activeTexture(gl.TEXTURE5);
            gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
            flags();
            this.wake();
          }
        }
      }),
    );
  }
  private async loadRooms(): Promise<void> {
    /* الأقرب للزبون أول */
    const need = [
      ...new Set(
        this.slots
          .map((s, i) => ({ s, i }))
          .filter((x) => x.s)
          .sort((a, b) => Math.abs((a.i % PER) - this.q) - Math.abs((b.i % PER) - this.q))
          .map((x) => x.s!.look),
      ),
    ].filter((k) => !this.layers.has(k));
    const c = document.createElement('canvas');
    c.width = this.rw;
    c.height = this.rh;
    const x = c.getContext('2d')!;
    let n = 0;
    await Promise.all(
      [0, 1, 2, 3].map(async () => {
        for (let k = need.shift(); k && !this.dead; k = need.shift()) {
          const im = new Image();
          im.src = `${this.path}/${this.small ? 'is' : 'in'}-${k}.webp`;
          try {
            await im.decode();
          } catch {
            continue;
          }
          if (this.dead || this.layers.has(k) || this.layers.size >= ROOMS) continue;
          const at = this.layers.size;
          x.drawImage(im, 0, 0, this.rw, this.rh);
          const gl = this.gl;
          gl.activeTexture(gl.TEXTURE2);
          gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, at, this.rw, this.rh, 1, gl.RGB, gl.UNSIGNED_BYTE, c);
          this.layers.set(k, at);
          n += 1;
          if (n % 4 === 0 || need.length === 0) this.showRooms();
        }
      }),
    );
    if (!this.dead) this.showRooms();
  }
  private showRooms(): void {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE2);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.uniform1fv(this.u.L!, new Float32Array(this.slots.map((s) => (s ? (this.layers.get(s.look) ?? -1) : -1))));
    this.wake();
  }

  /* ——— الحركة ——— */
  get node(): number {
    return Math.round(this.qT);
  }
  goto(n: number): void {
    this.qT = clamp(Math.round(n), 0, NODES - 1);
    this.eT = 0;
    this.aim = null;
    if (this.jump && this.panos.has(this.qT)) this.q = this.qT;
    this.ahead();
    this.wake();
  }
  turn(rad: number): void {
    this.stiff = 5;
    this.aim = null;
    this.yawT += rad;
    this.pitchT = 0.04;
    this.wake();
  }
  /** يباوع لگدام بالممشى أو لورا */
  look(yaw: number): void {
    this.stiff = 4;
    this.aim = null;
    this.yawT = this.yaw + wrap(yaw - this.yaw);
    this.pitchT = 0.05;
    this.wake();
  }
  /** ارتفاع اللوحة اللي تغطي تحت الصالة، بالبكسل */
  inset(px: number): void {
    this.cT = clamp(px / Math.max(1, this.cv.clientHeight), 0, 0.7);
    if (this.jump || !this.up) this.c = this.cT;
    this.wake();
  }
  /** يوصل گدام المحل ويباوع عليه */
  face(i: number): void {
    this.goto(slotNode(i));
    const dx = slotSide(i) * (slotUp(i) ? 10 : 7.4);
    const dy = slotY(i) - nodeY(slotNode(i));
    this.look(Math.atan2(dx, dy));
    this.pitchT = Math.atan2(slotUp(i) ? 5 : 0.75, Math.hypot(dx, dy));
    this.aim = i;
  }
  /** واگف گدامه ويباوع عليه؟ */
  facing(i: number): boolean {
    /* ضغطة ثانية على نفس المحل وهو بعده رايح عليه: يعني يريد يدخل */
    if (this.aim === i) return true;
    return this.node === slotNode(i) && cast(this.eye(), this.dir(0, this.c)).slot === i;
  }
  setHot(i: number | null): void {
    if (i === null) {
      if (this.lit > 0) this.wake();
      this.want = 0;
      return;
    }
    if (this.hot !== i) this.lit = 0;
    this.hot = i;
    this.want = 1;
    this.wake();
  }
  private want = 0;
  /** المحل اللي رايح عليه: وهو يلتفت ما تطلع بطاقات اللي بالطريق */
  private aim: number | null = null;
  /** وجهه للباب، فاليمين صار يسار */
  private back = false;
  /** يقرب للزجاج. يرجع لما يوصل */
  enter(i: number): Promise<void> {
    this.face(i);
    this.eSlot = i;
    this.eT = 1;
    this.wake();
    return new Promise((r) => {
      const t0 = performance.now();
      const h = setInterval(() => {
        if (this.dead || this.e > 0.93 || performance.now() - t0 > 2600) {
          clearInterval(h);
          r();
        }
      }, 40);
    });
  }

  private wake(): void {
    if (this.raf || this.dead || !this.up) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }
  private frame = (now: number): void => {
    this.raf = 0;
    if (this.dead) return;
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    const ease = (k: number): number => (this.jump ? 1 : 1 - Math.exp(-dt * k));
    /* المشي: سرعة تزيد وتنقص بهداوة، ويوگف عند المحطة إذا صورتها بعدها ما وصلت */
    const want = clamp((this.qT - this.q) * 2.6, -1.5, 1.5);
    this.v += (want - this.v) * ease(5);
    let q = this.jump && this.panos.has(this.qT) ? this.qT : this.q + this.v * dt;
    const from = this.v > 0 ? Math.floor(this.q + 1e-4) : Math.ceil(this.q - 1e-4);
    const next = from + Math.sign(this.v);
    let stuck = false;
    if (this.qT !== this.q && Math.abs(this.qT - this.q) > 0.02 && next >= 0 && next < NODES && !this.panos.has(next)) {
      /* النت انقطع: يجرّب مرة ثانية بعد شوية */
      void this.pano(next).catch(() => setTimeout(() => this.wake(), 1500));
      q = from;
      this.v = 0;
      stuck = true;
    }
    if (Math.abs(this.qT - q) < 0.002 && Math.abs(this.v) < 0.02) {
      q = this.qT;
      this.v = 0;
    }
    this.q = clamp(q, 0, NODES - 1);
    if (stuck !== this.stuck) this.on.busy((this.stuck = stuck));
    this.yaw += (this.yawT - this.yaw) * ease(this.stiff);
    this.pitch += (this.pitchT - this.pitch) * ease(this.stiff);
    /* ما يقرب للزجاج إلا بعد ما يوصل ويلتفت */
    const close = Math.abs(this.qT - this.q) < 0.08 && Math.abs(this.yawT - this.yaw) < 0.25;
    this.e += ((close || !this.eT ? this.eT : 0) - this.e) * ease(3.4);
    this.lit += (this.want - this.lit) * ease(10);
    this.c += (this.cT - this.c) * ease(5);
    const moving =
      Math.abs(this.qT - this.q) > 0 ||
      Math.abs(this.yawT - this.yaw) > 2e-4 ||
      Math.abs(this.pitchT - this.pitch) > 2e-4 ||
      Math.abs(this.eT - this.e) > 2e-3 ||
      Math.abs(this.cT - this.c) > 1e-3 ||
      Math.abs(this.want - this.lit) > 0.01;
    /* ثلاث لقطات ثگيلة ورا بعض: ننزّل الدقة درجة بوقت الحركة بس */
    this.slow = dt > 0.034 ? this.slow + 1 : Math.max(0, this.slow - 0.25);
    if (this.slow > 3 && this.scale > 0.45) {
      this.scale *= 0.72;
      this.slow = 0;
      this.full = true;
    }
    if (moving && !stuck) {
      if (this.full && this.scale < 1) this.size(this.scale);
      this.full = false;
      this.draw();
      this.raf = requestAnimationFrame(this.frame);
    } else {
      if (!this.full && this.scale < 1) this.size(1);
      this.full = true;
      this.draw();
    }
    this.tell();
  };
  private tell(): void {
    const n = Math.round(this.q);
    /* العمود بين محلين ما يضيّع البطاقة: ياخذ الأقرب */
    const e = this.eye();
    const slot = [0, 0.14, -0.14].map((x) => cast(e, this.dir(x, this.c)).slot).find((s) => s !== null) ?? null;
    const there = this.aim === null || slot === this.aim;
    const f = there && slot !== null && Math.abs(Math.sin(this.yaw)) > 0.55 ? slot : null;
    this.back = Math.cos(this.yaw) < (this.back ? 0.2 : -0.2);
    const k = `${n}|${f}|${this.back}`;
    if (k === this.seen) return;
    this.seen = k;
    this.on.at(n, f, this.back);
  }
  private fov(): [number, number] {
    const a = this.cv.width / this.cv.height;
    /* الموبايل الواقف يشوف أعلى، والشاشة العريضة ما تنشد من الجوانب */
    const v = Math.tan(((a < 1 ? 84 : a > 1.9 ? 50 : 56) * Math.PI) / 360) * (1 - 0.24 * this.e);
    return [v * a, v];
  }
  private eye(): V3 {
    const y = nodeY(this.q);
    const s = this.eSlot;
    const reach = slotUp(s) ? 2.6 : 4.9;
    return [slotSide(s) * reach * this.e, y + (slotY(s) - y) * this.e, EYE + (slotUp(s) ? 0.5 : 0) * this.e];
  }
  private basis(): [V3, V3, V3] {
    const [cy, sy, cp, sp] = [Math.cos(this.yaw), Math.sin(this.yaw), Math.cos(this.pitch), Math.sin(this.pitch)];
    return [
      [cy, -sy, 0],
      [sy * cp, cy * cp, sp],
      [-sy * sp, -cy * sp, cp],
    ];
  }
  private dir(x: number, y: number): V3 {
    const [r, f, u] = this.basis();
    const [fx, fy] = this.fov();
    return [0, 1, 2].map((i) => r[i]! * x * fx + f[i]! + u[i]! * (y - this.c) * fy) as V3;
  }
  private draw(): void {
    const gl = this.gl;
    const a = Math.floor(this.q);
    const near = [...this.panos.keys()].sort((m, n) => Math.abs(m - this.q) - Math.abs(n - this.q))[0];
    if (near === undefined) return;
    const A = this.panos.get(a) ? a : near;
    const B = this.panos.has(a + 1) && A === a ? a + 1 : A;
    const k = B === A ? 0 : this.q - a;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.panos.get(A)!.t);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.panos.get(B)!.t);
    const [r, f, u] = this.basis();
    gl.uniformMatrix3fv(this.u.M!, false, [...r, ...f, ...u]);
    gl.uniform3fv(this.u.P!, this.eye());
    gl.uniform2fv(this.u.F!, this.fov());
    gl.uniform1f(this.u.C!, this.c);
    gl.uniform1f(this.u.PX!, ((2 * this.fov()[1]) / this.cv.height / 1.3) * this.cell);
    gl.uniform3f(this.u.PA!, 0, nodeY(A), EYE);
    gl.uniform3f(this.u.PB!, 0, nodeY(B), EYE);
    gl.uniform1f(this.u.K!, k * k * (3 - 2 * k));
    gl.uniform1f(this.u.GO!, k > 0 || this.e > 0.002 ? 1 : 0);
    gl.uniform1f(this.u.HOT!, this.hot);
    gl.uniform1f(this.u.LIT!, this.lit);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ——— اللمس والماوس ——— */
  private size(k: number): void {
    const r = this.cv.getBoundingClientRect();
    const d = Math.min(devicePixelRatio || 1, this.small ? 2 : 1.75) * k;
    this.cv.width = Math.max(1, Math.round(r.width * d));
    this.cv.height = Math.max(1, Math.round(r.height * d));
    this.gl.viewport(0, 0, this.cv.width, this.cv.height);
  }
  private ro = new ResizeObserver(() => {
    this.size(this.full ? 1 : this.scale);
    if (this.up) this.draw();
    this.wake();
  });
  private at(e: PointerEvent): Hit {
    const r = this.cv.getBoundingClientRect();
    return cast(this.eye(), this.dir(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2));
  }
  private events(): void {
    const cv = this.cv;
    const sig = { signal: this.abort.signal };
    this.ro.observe(cv);
    let id = -1;
    let [x0, y0, px, py, vx, tm, far] = [0, 0, 0, 0, 0, 0, 0];
    cv.addEventListener(
      'pointerdown',
      (e) => {
        if (id !== -1 || e.button) return;
        id = e.pointerId;
        cv.setPointerCapture(id);
        [x0, y0, px, py, vx, tm, far] = [e.clientX, e.clientY, e.clientX, e.clientY, 0, e.timeStamp, 0];
      },
      sig,
    );
    cv.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerId !== id) {
          if (e.pointerType === 'mouse' && this.up) this.on.hover(this.at(e).slot);
          return;
        }
        const h = cv.getBoundingClientRect().height;
        /* النقطة تبقى تحت الإصبع */
        const rad = (2 * Math.atan(this.fov()[1])) / h;
        const dx = (e.clientX - px) * rad;
        const dt = Math.max(1, e.timeStamp - tm);
        far = Math.max(far, Math.hypot(e.clientX - x0, e.clientY - y0));
        vx = vx * 0.6 + (dx / dt) * 0.4;
        [px, tm] = [e.clientX, e.timeStamp];
        if (far < 7) {
          py = e.clientY;
          return;
        }
        this.stiff = 22;
        this.aim = null;
        this.yawT -= dx;
        this.pitchT = clamp(this.pitchT + (e.clientY - py) * rad, -0.55, 0.85);
        py = e.clientY;
        this.eT = 0;
        this.wake();
      },
      sig,
    );
    const end = (e: PointerEvent): void => {
      if (e.pointerId !== id) return;
      id = -1;
      if (e.type === 'pointercancel') return;
      if (far < 7) {
        this.on.pick(this.at(e));
        return;
      }
      if (e.timeStamp - tm < 60) {
        this.stiff = 5;
        this.yawT -= clamp(vx * 260, -0.9, 0.9);
        this.wake();
      }
    };
    cv.addEventListener('pointerup', end, sig);
    cv.addEventListener('pointercancel', end, sig);
    cv.addEventListener('pointerleave', () => this.on.hover(null), sig);
    let sum = 0;
    let rest = 0;
    cv.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        /* العجلة تمشّي: لگدام باتجاه النظر */
        sum += e.deltaY * (e.deltaMode ? 30 : 1);
        clearTimeout(rest);
        rest = window.setTimeout(() => (sum = 0), 240);
        if (Math.abs(sum) < 90) return;
        this.goto(this.node + (sum > 0 ? 1 : -1) * (Math.cos(this.yaw) >= -0.2 ? 1 : -1));
        sum = 0;
      },
      { passive: false, signal: this.abort.signal },
    );
  }
  /** خطوة لگدام أو لورا حسب وين يباوع، ونظره يتعدّل على الممشى */
  step(d: 1 | -1): void {
    const n = this.node + d * (this.back ? -1 : 1);
    this.look(this.back ? Math.PI : 0);
    this.goto(n);
  }
  dispose(): void {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.abort.abort();
    this.ro.disconnect();
    this.cv.removeEventListener('webglcontextlost', this.lost);
    for (const p of this.panos.values()) this.gl.deleteTexture(p.t);
    this.gl.deleteTexture(this.rooms);
    this.gl.deleteTexture(this.signs);
    this.gl.deleteTexture(this.wares);
    /* الذاكرة ترجع للجهاز حالاً، بس إذا الصفحة فعلاً انسدت */
    const { cv, gl } = this;
    setTimeout(() => cv.isConnected || gl.getExtension('WEBGL_lose_context')?.loseContext());
  }
}
