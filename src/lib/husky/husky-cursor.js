// @ts-nocheck
/* Husky cursor.
 *
 *   import { huskyCursor } from './husky-cursor.js'
 *   const stop = huskyCursor()        // start, call stop() to remove it
 *
 * Svelte:  onMount(() => huskyCursor())
 *
 * Options, all optional:
 *   size         72       height of the dog in px
 *   pointer      'dot'    black dot at the click point, or 'system' for the normal arrow
 *   outline      0        white outline in px, handy on dark or busy backgrounds
 *   contextMenu  true     false stops the right-click menu from opening
 *   grab         ...      css selector of things that are dragged. he holds them with both paws until you let go. sliders and
 *                         draggable="true" elements are in there already, add data-grab to anything else
 *   zIndex       2147483000
 *   puzzled      true     after a few quick flicks, once the pointer stops, he tilts his head at you
 *   grounded     false    true: every paw that lands stays where it landed, and one is always on the ground. he then has
 *                         a top speed, so a quick pointer leaves him behind and he has to catch up
 *   topSpeed     1000     how fast he can run sideways when grounded, in px per second at size 72
 *   sleepAfter   10       seconds without the mouse before he curls round once and falls asleep, 0 for never
 *   onState      fn       called with 'sit' | 'stand' | 'walk' | 'run' | 'puzzled' | 'sleep' | 'wake'
 *
 * It never blocks clicks. It does nothing on touch screens, without WebGL,
 * or when the visitor has asked their system for reduced motion.
 */

const FRAGMENT = `precision highp float;
uniform vec2 uR; uniform float uS,uPx,uBlink,uDoze,uBall,uSit,uOut; uniform vec3 uLight; uniform vec4 uLegC,uTailC;
uniform vec3 uX,uY,uF,uRump,uChest,uHead,uL[12],uT[9],uG[7]; uniform mat3 uH; uniform vec2 uEar; uniform float uGs;
const vec3 C=vec3(0.,.80,0.);const float HS=1.055;
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cone(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r,s,h);}
float ell(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/max(length(p/(r*r)),1e-4);}
float ear(vec3 q){q.z=abs(q.z);vec3 s=vec3(1.3,1.,1.);return cone(q*s,vec3(-.02,.24,.215)*s,vec3(-.04+uEar.x,.69+uEar.y,.29)*s,.245,.006)*.74;}
float skull(vec3 q){float d=ell(q,vec3(.44,.42,.47));d=smin(d,ell(q-vec3(.06,-.15,0.),vec3(.38,.28,.50)),.2);return smin(d,cone(q,vec3(.28,-.17,0.),vec3(.54,-.155,0.),.20,.155),.07);}
float nose(vec3 q){return ell(q-vec3(0.678,-.095,0.),vec3(0.069,0.087,0.098));}
const vec3 JAW=vec3(.12,.082,.070);
// open mouth, uGs is how far it is open. uG: tongue 0-2, lower jaw 3-4, dark inside 5-6
float tongue(vec3 q){if(uGs<.03)return 9.;vec3 s=vec3(1.,1.,.6);float w=.4+.6*uGs;return smin(cone(q*s,uG[0]*s,uG[1]*s,.045*w,.048*w),cone(q*s,uG[1]*s,uG[2]*s,.048*w,.040*w),.05);}
float jaw(vec3 q){return uGs<.03?9.:cone(q,uG[3],uG[4],JAW.x,JAW.y*(.5+.5*uGs));}
float inner(vec3 q){return uGs<.03?9.:cone(q,uG[5],uG[6],JAW.x,JAW.z*(.5+.5*uGs));}
const vec3 PINK=vec3(.945,.545,.590),MOUTH=vec3(.330,.150,.190);
float leg(vec3 p,vec3 a,vec3 b,vec3 c,float r){return smin(cone(p,a,b,r,.155),smin(cone(p,b,c,.155,.135),ell(p-c-vec3(.035,-.005,0.),vec3(.16,.12,.145)),.1),.1);}
float legs(vec3 p){float d=leg(p,uL[0],uL[1],uL[2],.17);d=min(d,leg(p,uL[3],uL[4],uL[5],.17));d=min(d,leg(p,uL[6],uL[7],uL[8],.215));return min(d,leg(p,uL[9],uL[10],uL[11],.215));}
float tr(float u){return mix(.15,.06,u)+.11*sin(3.14159*u);}
// exact tapered capsule: no bump where the taper meets the tip
float taper(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 ba=b-a,pa=p-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il=1./l2,y=dot(pa,ba),z=y-l2;vec3 w=pa*l2-ba*y;float x2=dot(w,w),y2=y*y*l2,z2=z*z*l2,k=sign(rr)*rr*rr*x2;
 if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il-r2;if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il-r1;return (sqrt(x2*a2*il)+y*rr)*il-r1;}
float tail(vec3 p){float d=9.;for(int i=0;i<8;i++){float u=float(i)/8.;d=min(d,taper(p,uT[i],uT[i+1],tr(u),tr(u+.125)));}return d;}
// deep body, with a chest that carries forward of the front legs
float torso(vec3 p){return smin(cone(p,uRump,uChest,0.355,0.370),length(p-uChest-vec3(0.170,-0.120,0.))-0.325,.12);}
float map(vec3 p){vec3 q=uH*(p-uHead)/HS;
 float d=torso(p);
 // a far part cannot affect this point, so its distance to a surrounding ball is enough
 float b=length(p-uLegC.xyz)-uLegC.w;d=smin(d,b>.35?b:legs(p),.17);
 b=length(p-uTailC.xyz)-uTailC.w;d=smin(d,b>.4?b:tail(p),.24);
 b=length(q-vec3(.12,.05,0.))-.86;if(b*HS>.4)return min(d,b*HS);
 d=smin(d,skull(q)*HS,.2);d=smin(d,ear(q)*HS,.17);d=smin(d,jaw(q)*HS,.10);return min(min(d,nose(q)*HS),min(inner(q),tongue(q))*HS);}
const vec3 GREY=vec3(.365,.415,.485),DEEP=vec3(.300,.345,.410),PALE=vec3(.965,.973,.980),PALE2=vec3(.850,.876,.905),INK=vec3(.055,.055,.075);
float in_(float d){return smoothstep(uPx,-uPx,d);}
// nearest leg: x distance, y white below 0 (measured along that leg, so the marking swings with it), z which side, w front or hind
vec4 limb(vec3 p){vec4 o=vec4(9.);for(int i=0;i<4;i++){vec3 a=uL[i*3],c=uL[i*3+2],k=a-c;float d=leg(p,a,uL[i*3+1],c,i<2?.17:.215),n=length(k);
 if(d<o.x)o=vec4(d,dot(p-c,k)/n-(i<2?.160:.148)-.25*(abs(a.z)-abs(p.z)),a.z,a.x);}return o;}
vec3 paint(vec3 p){
 vec3 q=uH*(p-uHead)/HS;float dn=nose(q)*HS,de=ear(q)*HS,dh=skull(q)*HS,dt=tail(p),dl=legs(p),db=torso(p);
 float dg=tongue(q)*HS,dj=jaw(q)*HS,di=inner(q)*HS;
 if(min(dg,min(dj,di))<min(dn,min(dh,min(db,dl))))return mix(mix(PALE,MOUTH,in_(di-dj)),PINK,in_(dg-min(dj,di)));
 if(dn<min(min(dt,db),min(dl,min(de,dh))))return INK;
 // real husky chest: dark collar, then a white chest patch on its own, then dark coat again
 // underneath and between the legs, with white only on the lower legs
 // it rides on the body, so it rises and falls with each step
 float by0=p.y-(uChest.y-.58),chest=-smin(-(by0-0.455-2.*p.z*p.z)*.8,-(abs(p.z)-.36+.50*(by0-0.210))*.85,.07);
 chest=max(-smin(-chest,(by0-0.245-2.6*p.z*p.z)*.7,.05),uChest.x-.08-p.x);
 vec4 lm=limb(p);
 // curled up, his chest patch and the white paws on his far side are tucked away out of sight
 float over=uBall*.18;chest+=uBall*.8+.8*(1.-smoothstep(.45,.62,uChest.y));// (his near back paw stays as it is: the tail comes to lie over it)
 bool near=lm.z*uF.z<0.&&abs(lm.z)>.13;lm.y+=uBall*(near||lm.w>.2?.07:.8);
 // a lifted leg keeps its own colours and never picks up the chest patch or the face
 float bib=max(chest,min(db,dh)-lm.x-.06);bool arm=lm.x<min(dh,db)-.03;
 float under=min(bib,max(lm.y,lm.x-.06));
 // the face is painted by position, not by body part, so the mask is never cut off at the neck
 if(min(dh,de)<min(db+over,min(dl+over,dt))||(!arm&&uBall<.1&&p.y>uChest.y-.17&&p.x>uChest.x-.24)){
  // eye drawn flat on the plane facing out of the head, so it stays a clean oval
  vec3 v=vec3(q.x-.05,q.y,abs(q.z));vec2 e=vec2(dot(v,vec3(-.479,0.,.878)),dot(v,vec3(-.131,.989,-.072)));float back=.1-dot(v,vec3(.868,.149,.474));
  // husky mask: eyes sit in the dark coat, white cheeks and snout below them
  float m=-smin(-ell(q-vec3(.25,-.20,0.),vec3(.45,.225,.56)),q.x-.115,.10);
  m=smin(m,ell(q-vec3(.52,-.185,0.),vec3(.34,.185,.22)),.06);
  // dark fur round each eye dips below it into the white
  float patch_=max((length((e-vec2(-.01,-.015))/vec2(.135,.150))-1.)*.14,back);m=-smin(-m,patch_,.07);
  // grey blaze: wide on the forehead, narrowing down the bridge until it touches the nose
  float blaze=max(abs(q.z)-.034-.26*clamp(.62-q.x,0.,.3),-.09-q.y);m=-smin(-m,blaze,.05);
  // big white eyebrows, level and rounded
  vec2 w=e-vec2(.0,.185);w.y-=w.x*.10;m=min(m,max((length(w/vec2(.092,.070))-1.)*.07,back));
  vec3 coat=GREY;
  if(uBall>.1){
   // curled up: his cheek ends where his face does, with a round corner, and his chin lies on top of his paw
   float past=min(dh,de)-min(db,mix(9.,dl,step(lm.w,.2)));m=-smin(-m,-(past-.06)*.6,.05);
   if(lm.w>.2&&dl<min(dh,de))coat=mix(GREY,PALE2,in_(lm.y));}
  vec3 c=mix(coat,PALE,in_(min(m,bib)));
  float by=mix(mix(1.,.09,uBlink),.15,uDoze);e.x*=1.-.22*uDoze;e.y-=uDoze*(9.*e.x*e.x-.030);   // asleep, his eyes are two little curves
  float o=max((length(e/vec2(.068,.092*by))-1.)*.07,back);return mix(c,INK,in_(o));}
 if(dt<db&&dt<dl){float bd=9.,hh=0.;
  for(int i=0;i<8;i++){vec3 A=uT[i],B=uT[i+1]-uT[i],v=p-A;float h=clamp(dot(v,B)/dot(B,B),0.,1.),d=length(v-B*h);if(d<bd){bd=d;hh=float(i)+h;}}
  return mix(GREY,PALE,in_((4.7-hh)*.12));}
 float far=lm.z*uF.z>0.?smoothstep(.2,.5,abs(uF.z))*smoothstep(.04,-.03,lm.x-db):0.;
 // seen head-on, the hind legs sit in shadow behind the body
 // but in a run a back paw swings past the front one on its side, and then it is as white as any other
 float ahead=lm.z>0.?smoothstep(-.42,-.12,uL[8].x-uL[2].x):smoothstep(-.42,-.12,uL[11].x-uL[5].x);
 float rear=smoothstep(-.15,-.02,-uF.y)*smoothstep(.93,.985,-uF.x/max(length(uF.xz),.01))*step(lm.w,0.)*(1.-uSit)*(1.-ahead);
 return mix(mix(mix(GREY,DEEP,far),mix(PALE,PALE2,max(far,uBall*step(lm.w,0.))),in_(under)),GREY,rear*.92);
}
// rough body, only used for the soft shadow
float bulk(vec3 p){float d=min(cone(p,uRump,uChest,.35,.38),length(p-uHead-vec3(.05,0.,0.))-.47);
 d=min(d,min(cone(p,uT[0],uT[4],.17,.21),cone(p,uT[4],uT[8],.21,.07)));
 for(int i=0;i<4;i++)d=min(d,cone(p,uL[i*3],uL[i*3+2],.17,.135));return d;}
void main(){
 vec2 s=(gl_FragCoord.xy-uR*.5)/uS;vec3 ro=C+uX*s.x+uY*s.y-uF*4.;vec4 col=vec4(0.);
 // soft shadow on the ground, always falling the same way on screen
 vec3 g=ro-uF*(ro.y/uF.y);float r=length(g.xz);
 if(r<2.3){float t=.03,sh=1.;
  for(int i=0;i<16;i++){float d=bulk(g+uLight*t);sh=min(sh,.5+.5*d/(.045+.10*t));if(sh<0.)break;t+=clamp(d,.06,.3);if(t>2.6)break;}
  sh=clamp(sh,0.,1.);sh=1.-sh*sh*(3.-2.*sh);col=vec4(0.,0.,0.,sh*.22*smoothstep(1.95,.7,r));}
 if(length(s-vec2(0.,.02))<1.9){float t=2.,md=9.;vec3 p,pm;
  for(int i=0;i<90;i++){p=ro+uF*t;float d=map(p);if(d<md){md=d;pm=p;}if(d<.0015)break;t+=d*.85;if(t>6.2)break;}
  if(md<0.)for(int i=0;i<4;i++){t+=map(pm);pm=ro+uF*t;}
  if(uOut>0.)col=mix(col,vec4(1.),smoothstep(uPx,-uPx,md-uOut));
  float o=smoothstep(uPx*2.,.0015,md);if(o>0.)col=mix(col,vec4(paint(pm),1.),o);}
 gl_FragColor=col;
}`

const PITCH = 0.36            // how far down the camera looks
const TAU = Math.PI * 2
const mix = (a, b, k) => a + (b - a) * k
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) }
const ease = (dt, rate) => 1 - Math.exp(-dt * rate)
const spin2 = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - x * Math.sin(a)]
const mixPts = (A, B, k) => A.map((p, i) => p.map((v, j) => mix(v, B[i][j], k)))
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const turn = (from, to) => { const d = (to - from) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d }

// a weight on a spring: q = [value, speed]
const spring = (q, to, w, damp, dt) => { q[1] += (w * w * (to - q[0]) - 2 * damp * w * q[1]) * dt; q[0] += q[1] * dt; return q[0] }

/* ---------- the rig: x is forward, y is up, z is the dog's right ---------- */

const HEAD_SCALE = 1.055
// tail joints, last number is how much each one swings
const TAIL = {
  up:  [[-.58, .76, 0], [-.84, .89, .35], [-1.01, 1.12, .8], [-1.01, 1.40, 1.2], [-.84, 1.63, 1.5]],
  run: [[-.60, .80, 0], [-.90, .92, .3], [-1.16, 1.02, .6], [-1.38, 1.12, .9], [-1.54, 1.25, 1.2]],
  lie: [[-.62, .33, 0], [-.88, .24, 0], [-1.10, .17, 0], [-1.28, .15, 0], [-1.40, .17, 0]],
  sit: [[-.50, .28, 0], [-.76, .20, .5], [-1.00, .20, 1.1], [-1.20, .27, 1.7], [-1.34, .40, 2.2]],
}
const MOUTH = [[.44, -.27], [.60, -.315], [.622, -.425], [.24, -.27], [.47, -.340], [.28, -.18], [.46, -.22]]

function smoothTail(T) {
  const out = []
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    const a = T[Math.max(0, i - 1)], b = T[i], c = T[i + 1], d = T[Math.min(4, i + 2)], u = j / 2
    out.push(b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3)))
  }
  out.push(T[4])
  return out
}

// where each paw rests: 0 front right, 1 front left, 2 hind right, 3 hind left
const ARM = .70               // the longest a tapping leg gets, about what it reaches in a stride
const HOME = [[.38, .19], [.38, -.19], [-.52, .19], [-.52, -.19]]

// lying down: chest on the ground, front legs out ahead, back legs folded, head on his paws once he is asleep
const LYING = { rump: [-.36, .37], chest: [.18, .42], head: [.47, .84], asleep: [.50, .60],
  front: { hip: [.36, .27, .21], mid: [.62, .15, .25], paw: [.93, .115, .25] }, hind: { hip: [-.36, .32, .20], mid: [-.18, .24, .36], paw: [.0, .115, .37] } }

// asleep, curled up like huskies do. [across the screen, towards you, up], seen as he lies: chest on one side, rump on the
// other, his head laid back over his paws towards his tail, and the tail round the front to his nose
const CURLED = { rump: [-.34, -.10, .38], chest: [.24, -.14, .42], head: [.36, .20, .55],
  front: [{ hip: [.34, .02, .28], mid: [.52, .22, .15], paw: [.60, .50, .115] }, { hip: [.10, .02, .26], mid: [.24, .18, .15], paw: [.38, .34, .115] }],
  hind: [{ hip: [-.42, .10, .30], mid: [-.50, .42, .20], paw: [-.32, .80, .085] }, { hip: [-.30, -.06, .28], mid: [-.20, .14, .16], paw: [-.02, .24, .115] }],
  tail: [[-.60, -.02, .28], [-.80, .34, .20], [-.56, .84, .12], [-.20, 1.08, .10], [.10, 1.10, .11]] }

// what keeps him from walking like a machine. steadyHead: his body sways under his head, his head hardly follows. noTilt: his head
// does not tip with every step. uneven: no two steps are quite the same. softTail: his tail swings after his hips
const ALIVE = { steadyHead: true, noTilt: true, uneven: true, softTail: true }

// the long stretch after a good sleep: back end up, chest and elbows on the floor, front legs out ahead, and his head lower than his back.
// push is how far each part still travels while he leans into it
const STRETCH = { rump: [-.58, .91], chest: [.12, .40], head: [.35, .74], hip: [.34, .28, .20], mid: [.66, .15, .25], paw: [.96, .115, .25],
  push: { rump: [-.12, .15], chest: [.02, -.03], head: [-.03, -.08], hip: [.04, -.03], paw: [.13, 0] } }

/* s: t time, ph stride phase, move/run/sit 0..1, brisk how lively the walk is, pant and blink 0..1,
 *    look [turn, tilt] of the head, feet [forward, side, lift] of each paw, lean nose up when he
 *    pushes off and nose down when he brakes, dip how far his body sinks on landing,
 *    puzzle 0..1 ears up, cock head tilted to one side, sway and over: body weight over the standing paws,
 *    gait [forward, lift] of each paw in a slow run, where it grips the ground, grip 0..1 how much of that to use,
 *    hind how far his back half lags in a turn, tail [side, up] lag of each tail bone,
 *    headOn 0..1 how much he faces towards or away from you, trot 0..1 how much he steps left, right, left, right for you to see,
 *    charge 0..1 up or down the screen fast enough for a real run, split how long after his left paw his right paw lands in a run,
 *    bow 0..1 stretching with his chest down, push 0..1 how far he leans into it, yawn 0..1, shake how far his head rolls to one side as he shakes himself awake,
 *    lie 0..1 lying down, ball 0..1 curled up, curl 1 or -1 to which side, doze 0..1 asleep, crouch how low he keeps while he circles before lying down,
 *    haul 0..1 holding something with both paws, so no bounding,
 *    paws [right, left] each {on, hit, at}, tap -1 drawn back for a tap .. 1 body leaning into it, lunge 0..1 how far he has to lean */
function pose(s) {
  const { t, ph, move, brisk, run, sit, puzzle = 0, cock = 0, sway = 0 } = s, still = 1 - sit, over = (s.over || 0) * still
  // seen head-on, the rocking of a run is all up and down, and quickly too much
  const facing = (s.headOn || 0) * (1 - .8 * (s.charge || 0))
  // a run seen head-on: his front paws land one just after the other, then both are off the ground, and that is when his body rises.
  // landing together he would hop like a rabbit, taking turns evenly he would only be walking fast
  const split = s.split ?? .55, bounding = s.planted ? 0 : clamp((split - .55) / 1.05, 0, 1), air = Math.max(0, Math.cos(ph - split / 2))
  // holding something he cannot bound: his body stays level and only his back legs hurry along
  const haul = s.haul || 0, level = 1 - .9 * haul
  const calm = mix(1, s.planted ? .22 : .55, facing) * level, soft = mix(1, .35, facing) * (1 - .5 * haul), sn = Math.sin(ph), reach = run * sn * calm
  const lope = run * mix(1, s.planted ? .2 : .7, facing) * level          // how much he stretches out into the run
  const bob = mix(Math.sin(t * 2.2) * .008, mix(Math.abs(sn) * mix(.018, .075, brisk) * mix(1, .6, facing) * (1 - .7 * (s.trot || 0)) * (1 - .6 * haul), .02 + mix((s.planted ? .07 : .13) * Math.max(0, sn), 0.140 * air, bounding) * calm, run), move)
  const rock = .12 * run * mix(Math.cos(ph), 0.68 * Math.cos(ph - split / 2), bounding) * calm + s.lean * soft * still, lie = s.lie || 0, doze = s.doze || 0, dip = s.dip * soft * still + (s.crouch || 0)
  // a tap: his arm keeps its length and his body does the reaching. he draws back with the paw up, then drops his chest into it
  const both = Math.min(s.paws[0].on, s.paws[1].on), tap = s.tap || 0
  const back = Math.max(0, -tap) * (1 + .5 * both), into = Math.max(0, tap) * (s.lunge ?? 1), aside = (s.paws[1].on - s.paws[0].on) * .05

  const rump = [mix(-.42 - .10 * reach, -.30, sit) - .02 * back + .05 * into * still + over, mix(.79 + bob - rock, .37, sit) - .03 * back * still + .02 * into * still - dip, sway * .7]
  const chest = [mix(.24 + .10 * reach, .10, sit) + .15 * into - .05 * back + over, mix(.81 + bob * .8 + rock, .87 + bob, sit) + .10 * back - .15 * into - dip, sway + aside]
  const head = [mix(.495 + .07 * lope + .10 * reach, .29, sit) + .13 * into - .09 * back + over, mix(1.285 + bob * (ALIVE.steadyHead ? mix(.6, 1.25, run) : 1.25) + rock * 1.1 - .08 * lope, 1.36 + bob, sit) + .12 * back - .17 * into - dip * 1.5 + .03 * puzzle, (ALIVE.steadyHead ? s.headSway || 0 : sway * 1.2) + aside * 1.3]

  const breath = Math.sin(t * 1.9) * .014, flat = (p, to, y = 0) => { p[0] = mix(p[0], to[0], lie); p[1] = mix(p[1], to[1] + y, lie); p[2] *= 1 - lie }
  if (lie) { flat(rump, LYING.rump, breath * .7); flat(chest, LYING.chest, breath); flat(head, LYING.head.map((v, k) => mix(v, LYING.asleep[k], doze)), breath * .8) }

  const bow = s.bow || 0, yawn = s.yawn || 0, toward_ = (p, to) => { p[0] = mix(p[0], to[0], bow); p[1] = mix(p[1], to[1], bow) }
  const push = (s.push || 0) * bow, more = (p, d) => [p[0] + d[0] * push, p[1] + d[1] * push, ...p.slice(2)]
  if (bow) { toward_(rump, more(STRETCH.rump, STRETCH.push.rump)); toward_(chest, more(STRETCH.chest, STRETCH.push.chest)); toward_(head, more(STRETCH.head, STRETCH.push.head)); head[1] += .06 * yawn }
  // from how he looks on the screen to his own forward, up and right
  const ball = s.ball || 0, side = s.curl || 1, own = ([a, b, y]) => [.84 * a + .54 * b, y, side * (.84 * b - .54 * a)]
  const tuck = (p, to, y = 0) => { const q = own(to); q[1] += y; q.forEach((v, k) => { p[k] = mix(p[k], v, ball) }) }
  if (ball) { tuck(rump, CURLED.rump, breath * .7); tuck(chest, CURLED.chest, breath); tuck(head, CURLED.head, breath * .6) }

  // legs: 0 front right, 1 front left, 2 hind right, 3 hind left
  // in a turn the back half follows the front half
  const hind = s.hind * still, follow = (p, a = hind) => { const [x, z] = spin2(p[0] - .15, p[2], a); p[0] = x + .15; p[2] = z }
  const stiff = s.planted ? (s.headOn || 0) * (1 - .42 * (s.charge || 0)) : facing        // his paws, a little less of it
  const trot = s.trot || 0, L = [], free = s.planted ? 0 : run * (1 - trot)       // planted: the paws are exactly where the footsteps put them, running too
  for (let i = 0; i < 4; i++) {
    const front = i < 2, z = i % 2 ? -.18 : .18, x0 = front ? .27 : -.40
    const [stepX, stepZ, lift] = s.feet?.[i] || [...HOME[i], 0]
    // run: front and hind pairs reach apart, then gather under the body
    const g = ph - (i % 2 ? split : 0), swing = Math.cos(g) * (front ? 1 : -1)
    const [gripX, gripY] = s.gait?.[i] || [0, 0], grip = s.gait ? s.grip : 0
    let fx = mix(stepX, x0 + mix(Math.sin(g) * (front ? .56 : -.58), gripX, grip), free)
    let fy = mix(lift, mix(.20 * Math.max(0, swing) + mix(.12 * Math.max(0, sn), .14 * air, bounding) * level, gripY, grip), free)
    // coming at you or walking away, a whole stride shows up as his paws bouncing up and down, so it is drawn smaller
    fx = mix(fx, HOME[i][0] + (fx - HOME[i][0]) * mix(.45, 1, trot), stiff); fy *= mix(1, mix(.5, 1, trot), stiff)
    let hip = [mix(x0, front ? .19 : -.20, sit) + over, mix((front ? .62 : .65) + bob + (front ? rock : -rock) - dip, front ? .64 : .33, sit), z * (front ? 1 : mix(1, 1.4, sit))]
    if (front) { hip[0] += .16 * into - .03 * back; hip[1] += .09 * back - .15 * into; hip[2] += aside }
    let paw = [mix(fx, front ? .27 : .17, sit), mix(.115 + fy, .115, sit), mix(mix(stepZ, z * 1.04, free), z * (front ? .82 : 1.7), sit)]
    let bend = [front ? -.03 : mix(-.07, .04, sit), front ? -.02 : mix(-.02, .16, sit), front ? 0 : .05 * sit * Math.sign(z)]
    if (front && s.paws[i].on > 0) {
      const p = s.paws[i], out = Math.sign(z)
      // the hit: towards the dot, at its height, as far as the arm goes and no further
      const dx = p.at[0] - hip[0], dz = p.at[2] - hip[2], down = clamp(p.at[1] - hip[1], -.55, .35), m = Math.min(1, Math.sqrt(ARM * ARM - down * down) / (Math.hypot(dx, dz) || 1))
      const hit = [hip[0] + dx * m, hip[1] + down, hip[2] + dz * m], raised = [hip[0] + .34, hip[1] + .03 + .05 * both, hip[2] + .24 * out]
      paw = paw.map((v, k) => mix(v, mix(raised[k], hit[k], p.hit), p.on))
      bend = bend.map((v, k) => mix(v, [.02, -.05, .03 * out][k], p.on))
    }
    if (!front) { follow(hip); follow(paw, hind * free) }   // a paw on the ground stays where it is
    let mid = hip.map((v, k) => (v + paw[k]) / 2 + bend[k])
    if (lie) { const R = front ? LYING.front : LYING.hind, to = (p, q) => p.map((v, k) => mix(v, q[k] * (k === 2 ? Math.sign(z) : 1), lie)); hip = to(hip, R.hip); mid = to(mid, R.mid); paw = to(paw, R.paw) }
    if (bow) {
      const go = (p, q) => p.map((v, k) => mix(v, q[k] * (k === 2 ? Math.sign(z) : 1), bow))
      if (front) { hip = go(hip, more(STRETCH.hip, STRETCH.push.hip)); mid = go(mid, STRETCH.mid); paw = go(paw, more(STRETCH.paw, STRETCH.push.paw)); paw[1] += .22 * bow * (1 - bow) * (1 - lie) } else { hip[0] -= (.12 + .06 * push) * bow; hip[1] += (.11 + .12 * push) * bow; mid[0] -= .07 * bow; mid[1] += .08 * bow }
    }
    if (ball) { const R = (front ? CURLED.front : CURLED.hind)[Math.sign(z) === side ? 0 : 1]; tuck(hip, R.hip); tuck(mid, R.mid); tuck(paw, R.paw) }
    L.push(...hip, ...mid, ...paw)
  }

  const wag = Math.sin(s.wag ?? t * 3.5) * mix(mix(.10, ALIVE.softTail ? .04 : .06, move), .16, sit)
  const T = mixPts(mixPts(mixPts(TAIL.up, TAIL.run, lope), TAIL.sit, sit), TAIL.lie, lie).map((p, i) => [p[0] - .10 * reach + over, p[1] + still * (1 - lie) * (bob * .9 - rock - dip), p[2] * wag * (1 - lie) + (ALIVE.softTail ? s.tailSway?.[i] || 0 : 0) + sit * .05 * i + lie * .035 * i * i * side])
  if (bow) T.forEach(p => { p[0] += (rump[0] + .42) * bow * (1 - lie); p[1] += (rump[1] - .79) * bow * (1 - lie) })          // it goes up with his back end
  // the tail sweeps round the outside, it never cuts through him
  if (ball) T.forEach((p, i) => {
    const q = own(CURLED.tail[i]), a = Math.atan2(p[2] * side, -p[0]), b = Math.atan2(q[2] * side, -q[0]), w = mix(a, b, ball), n = mix(Math.hypot(p[0], p[2]), Math.hypot(q[0], q[2]), ball)
    p[0] = -n * Math.cos(w); p[2] = n * Math.sin(w) * side; p[1] = mix(p[1], q[1], ball)
  })
  // each bone of the tail is dragged along by the one before it
  const tail = [T[0]]
  for (let i = 0; i < 4; i++) {
    const [side, up] = s.tail[i], d = T[i + 1].map((v, k) => v - T[i][k]), n = Math.hypot(d[0], d[1]), a = Math.atan2(d[1], -d[0]) + up * still
    const [dx, dz] = spin2(-n * Math.cos(a), d[2], side * still)
    tail.push([tail[i][0] + dx, tail[i][1] + n * Math.sin(a), tail[i][2] + dz])
  }
  follow(rump); tail.forEach(p => follow(p))

  // head: turn, tilt, roll
  const hp = (mix(Math.sin(t * 1.3) * .03, Math.sin(ph * 2) * (ALIVE.noTilt ? .018 : .045) * (1 - run), move) - .08 * reach + s.lean * .5 * soft * still + s.look[1]) * (1 - doze) - .10 * doze + .34 * yawn - .06 * bow * (1 - yawn)
  const hr = mix(Math.sin(t * .7) * .09, ALIVE.noTilt ? Math.sin(t * .7) * .02 : sn * .035, move) * (1 - doze) + .10 * doze - .16 * side * ball + cock + (s.shake || 0) + aside * 2 * Math.max(back, into), hy = mix(s.look[0], -1.5 * side, ball)
  const cp = Math.cos(hp), sp = Math.sin(hp), cr = Math.cos(hr), sr = Math.sin(hr), cy = Math.cos(hy), sy = Math.sin(hy)
  const spin = v => [v[0] * cy + v[2] * sy, v[1], v[2] * cy - v[0] * sy]
  const F = spin([cp, sp, 0]), V = spin([-sp * cr, cp * cr, sr]), S = spin([sp * sr, -cp * sr, cr])
  const flap = Math.abs(sn) * move
  const ear = [-.05 * flap - .05 * run + .02 * puzzle, -.02 * flap - .02 * run + .03 * puzzle + Math.sin(t * 2.2) * .006 - .04 * doze - .07 * Math.abs(s.shake || 0)]
  const out = s.pant, open = out * (.93 + .07 * Math.sin(s.huff ?? t * 14))
  const mouth = MOUTH.map(([a, b], i) => i === 3 || i === 5 ? [a, b, 0] : [mix(.42, a, open), mix(-.20, b, open), i === 2 ? sn * .012 * out * move : 0])
  return { rump, chest, head, L, tail: smoothTail(tail), F, V, S, ear, mouth, out }
}

/* camera circling the dog. yaw 0 looks at his face, -PI/2 shows him facing left */
function camera(yaw) {
  const c = Math.cos(PITCH), s = Math.sin(PITCH), f = [-Math.cos(yaw) * c, -s, -Math.sin(yaw) * c], r = [Math.sin(yaw), 0, -Math.cos(yaw)]
  return { f, r, u: [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]] }
}

/* smallest easy ball around a list of points, padded */
function ball(flat, pad) {
  const lo = [9, 9, 9], hi = [-9, -9, -9]
  flat.forEach((v, i) => { lo[i % 3] = Math.min(lo[i % 3], v); hi[i % 3] = Math.max(hi[i % 3], v) })
  const c = lo.map((v, i) => (v + hi[i]) / 2)
  let r = 0
  for (let i = 0; i < flat.length; i += 3) r = Math.max(r, Math.hypot(flat[i] - c[0], flat[i + 1] - c[1], flat[i + 2] - c[2]))
  return [...c, r + pad]
}

/* ---------- drawing ---------- */

function painter(canvas, outline) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true })
  if (!gl) return null
  const prog = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const sh = gl.createShader(type)
    gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh)
  }
  gl.bindAttribLocation(prog, 0, 'a')
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('husky-cursor:', gl.getProgramInfoLog(prog)); return null }
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const u = n => gl.getUniformLocation(prog, n), U = {}
  for (const n of ['uR', 'uS', 'uPx', 'uBlink', 'uDoze', 'uBall', 'uSit', 'uOut', 'uLight', 'uX', 'uY', 'uF', 'uRump', 'uChest', 'uHead', 'uL', 'uT', 'uG', 'uGs', 'uH', 'uEar', 'uLegC', 'uTailC']) U[n] = u(n)
  return {
    draw(P, cam, blink, sit, px, unit, doze = 0, curled = 0) {   // px: canvas size in real pixels, unit: real pixels per dog unit
      if (canvas.width !== px || canvas.height !== px) canvas.width = canvas.height = px
      gl.viewport(0, 0, px, px)
      gl.uniform2f(U.uR, px, px); gl.uniform1f(U.uS, unit); gl.uniform1f(U.uPx, .75 / unit)
      gl.uniform3fv(U.uX, cam.r); gl.uniform3fv(U.uY, cam.u); gl.uniform3fv(U.uF, cam.f)
      // light from the upper left of the screen
      const back = [-Math.sign(cam.f[0]) * Math.abs(cam.f[0]), 0, -cam.f[2]], l = [0, 1, 2].map(i => -.80 * cam.r[i] + (i === 1 ? .95 : 0) + .35 * back[i]), n = Math.hypot(...l)
      gl.uniform3f(U.uLight, l[0] / n, l[1] / n, l[2] / n)
      gl.uniform3fv(U.uRump, P.rump); gl.uniform3fv(U.uChest, P.chest); gl.uniform3fv(U.uHead, P.head)
      gl.uniform3fv(U.uL, P.L); gl.uniform3fv(U.uT, P.tail.flat()); gl.uniform3fv(U.uG, P.mouth.flat()); gl.uniform1f(U.uGs, P.out)
      gl.uniform4fv(U.uLegC, ball(P.L, .24)); gl.uniform4fv(U.uTailC, ball(P.tail.flat(), .24))
      const { F, V, S } = P
      gl.uniformMatrix3fv(U.uH, false, [F[0], V[0], S[0], F[1], V[1], S[1], F[2], V[2], S[2]])
      gl.uniform2fv(U.uEar, P.ear); gl.uniform1f(U.uBlink, blink); gl.uniform1f(U.uDoze, doze); gl.uniform1f(U.uBall, curled); gl.uniform1f(U.uSit, sit); gl.uniform1f(U.uOut, outline(unit))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    free() { gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}

/* the dot is a real CSS cursor, so it is exactly where the click lands, with no lag */
function dotCursor(radius) {
  const at = scale => {
    const c = document.createElement('canvas'), x = c.getContext('2d')
    c.width = c.height = 32 * scale; x.scale(scale, scale)
    for (const [r, col] of [[radius + 1.5, '#fff'], [radius, '#0b0b0d']]) { x.fillStyle = col; x.beginPath(); x.arc(16, 16, r, 0, TAU); x.fill() }
    return `url(${c.toDataURL()})`
  }
  const one = at(1), two = at(2)
  return ['', '-webkit-'].map(p => p ? `cursor:${p}image-set(${one} 1x,${two} 2x) 16 16,auto!important` : `cursor:${one} 16 16,auto!important`)
    .concat(`cursor:image-set(${one} 1x,${two} 2x) 16 16,auto!important`).join(';')
}

/* three hand-drawn z's that float up from his head. white behind the ink, so they read on dark pages too */
function snores(zIndex) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), line = 'M-3.6-4.4 4.4-5 -4.2 4.6 4 4'
  svg.setAttribute('aria-hidden', 'true')
  svg.style.cssText = `position:fixed;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none;z-index:${zIndex};display:none`
  const all = [0, 1, 2].map(() => {
    const g = document.createElementNS(NS, 'g')
    for (const [w, c] of [[4.6, '#fff'], [1.9, '#0e0e13']]) {
      const p = document.createElementNS(NS, 'path')
      for (const [k, v] of Object.entries({ d: line, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) p.setAttribute(k, v)
      g.append(p)
    }
    svg.append(g); return g
  })
  return {
    el: svg,
    // t: seconds asleep, x y: where they start, k: size
    show(t, x, y, k) {
      svg.style.display = t > 0 ? '' : 'none'
      if (t > 0) all.forEach((g, i) => {
        const age = t - i * 1.1, u = age < 0 ? 0 : age % 3.3 / 3.3
        g.setAttribute('opacity', age < 0 ? 0 : (smooth(0, .12, u) * (1 - smooth(.72, 1, u))).toFixed(3))
        g.setAttribute('transform', `translate(${(x + k * (13 * u + 2 * Math.sin(u * 7 + i))).toFixed(2)} ${(y - k * 30 * u).toFixed(2)}) scale(${(k * mix(.55, 1.15, u)).toFixed(3)})`)
      })
    },
  }
}

/* ---------- behaviour ---------- */

/**
 * @param {{ size?: number, pointer?: 'dot' | 'system', outline?: number, contextMenu?: boolean, grab?: string, zIndex?: number, puzzled?: boolean,
 *   grounded?: boolean, topSpeed?: number, sleepAfter?: number, onState?: ((state: string) => void) | null }} [options] explained at the top of this file
 * @returns {(() => void) & { set?: (options: object) => void, play?: (what: 'sit' | 'sleep' | 'wake') => void }} call it to remove him
 */
export function huskyCursor(options = {}) {
  const o = { size: 72, pointer: 'dot', outline: 0, contextMenu: true, puzzled: true, grounded: false, topSpeed: 1000, sleepAfter: 10, grab: 'input[type=range],[role=slider],[draggable=true],[data-grab]', zIndex: 2147483000, onState: null }
  for (const k in options) if (options[k] != null) o[k] = options[k]          // left empty means the normal value
  if (!(o.size > 0)) o.size = 72
  const nothing = () => {}
  if (typeof window === 'undefined') return nothing
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(any-hover: hover) and (any-pointer: fine)').matches) return nothing

  try { if (o.grab) document.documentElement.matches(o.grab) } catch { console.warn('husky cursor: grab is not a valid selector:', o.grab); o.grab = '' }
  const unit = o.size / 2.05, box = Math.ceil(unit * 4), feet = box / 2 + .8 * Math.cos(PITCH) * unit   // where the ground sits in the canvas
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = `position:fixed;left:0;top:0;width:${box}px;height:${box}px;pointer-events:none;z-index:${o.zIndex};will-change:transform;visibility:hidden`
  const art = painter(canvas, u => o.outline / unit)
  if (!art) return nothing
  const zzz = snores(o.zIndex)
  document.documentElement.append(canvas, zzz.el)          // not in body: a transform on body (page transitions) would shift him

  const style = document.createElement('style')
  if (o.pointer === 'dot') {
    const small = dotCursor(5), big = dotCursor(8)
    style.textContent = `html,html *{${small}}
html :is(a[href],button,summary,label,select,[role=button],[role=link],input:is([type=button],[type=submit],[type=reset],[type=checkbox],[type=radio],[type=range],[type=color],[type=file])),html :is(a[href],button,summary,label,[role=button],[role=link]) *{${big}}
html :is(textarea,[contenteditable=""],[contenteditable=true],input:not([type=button],[type=submit],[type=reset],[type=checkbox],[type=radio],[type=range],[type=color],[type=file])){cursor:text!important}`
    document.head.append(style)
  }

  const s = { planted: !!o.grounded, t: 0, ph: 0, move: 0, brisk: 0, run: 0, sit: 0, headOn: 0, trot: 0, charge: 0, split: .55, haul: 0, bow: 0, push: 0, yawn: 0, shake: 0, lie: 0, ball: 0, doze: 0, crouch: 0, pant: 0, puzzle: 0, cock: 0, sway: 0, headSway: 0, tailSway: [0, 0, 0, 0, 0], over: 0, look: [0, 0], wag: 0, huff: 0, feet: HOME.map(h => [...h, 0]), gait: HOME.map(() => [0, 0]), grip: 0, tap: 0, lunge: 0, lean: 0, dip: 0, hind: 0, tail: [0, 1, 2, 3].map(() => [0, 0]), paws: [0, 1].map(() => ({ on: 0, hit: 0, at: [.9, .5, 0], age: 9, held: false, live: false })) }
  let mouse = null, x = 0, y = 0            // the pointer, and where the dog stands
  let vx = 0, vy = 0, yaw = -.9, heading = -.9, left = 0
  const tapQ = [0, 0], spinQ = [yaw, 0], leanQ = [0, 0], dipQ = [0, 0], hindQ = [yaw, 0], tailQ = [0, 1, 2, 3].map(() => ({ side: [yaw, 0], up: [0, 0] }))
  // DEPTH: seen from this low, 1 px up or down is really 2.8 px of ground. counting it as 1.7 keeps his feet calm,
  // at the price of a little slip that is hard to see from this angle. so up and down he runs at about three quarters of his top speed
  // footsteps. each paw is pinned to a spot on the ground until it is its turn to step
  const REACH = .42, CLEAR = .29, ORDER = [3, 1, 2, 0], SLANT = .58, DEPTH = SLANT, LEG = o.grounded ? .95 : .70, paw = HOME.map(() => ({ h0: 0, at: [0, 0], pin: [0, 0], from: [0, 0], u: 1, time: .2 }))
  let walkX = 0, walkY = 0, leadX = 0, leadY = 0, since = 0, steps = 0, still = 0, tidy = false, over = 0, loose = true, running = false, slowFor = 0, fastFor = 0, ranFor = 0, warm = 0, tongue = false, haste = 0, lastMouse = null
  let mouseX = 0, mouseY = 0, backing = false, spent = false, idle = 0, pushed = 0, around = 0, seatYaw = 0, spot = [0, 0], pivot = false, lastPair = -1
  const hoof = HOME.map(() => ({ down: false, d: 0, off: 1.6, was: 0 }))
  // the "wait, what?" moment
  const cockQ = [0, 0], flips = []
  let trailX = null, trailY = null, went = null, puzzled = 0, side = 1, dazed = 0, stare = [0, 0], toYou = null
  let sitting = false, seat = null, rest = 0, satFor = 0, quality = 1, slow = 8, last = 0, drawn = 0, state = '', raf = 0

  // He is his own animal, not a sticker on the pointer: he sees where the dot is, turns,
  // pushes off, runs at his own top speed, brakes, and stops with the dot at his front paws.
  // Lengths are in dog units (he is 2.05 tall), measured from a recording of a real chase cursor.
  const CHASE = { eager: 28, top: 60, push: 900 }
  // grounded: top speed and push, in dog units of real ground
  // how far he stands from something he holds, so that his paws lie on it: beside it, above it, below it
  const HOLD = (ux, uy) => 1 / Math.hypot(ux / .88, uy / (uy > 0 ? .27 : .5))
  let grip = null
  // dragging: he always pulls the way you drag, with his body behind it. rope: a short rope behind the pointer shows which way
  // that is, so a trembling hand does not turn him, and he only swings round once you have really gone rope (dog units) the other way
  const PULL = { rope: .3, turn: 28, most: 20 }
  let tow = [0, 0], pullQ = [0, 0], swingWay = 0
  function alongWith(dt, dx, dy, far) {
    if (!grip) { grip = far > .05 ? [dx / far, dy / far] : [0, 1]; pullQ = [facing(...grip), 0]; swingWay = 0; tow = [mouse[0] - grip[0] * PULL.rope * unit, mouse[1] - grip[1] * PULL.rope * unit] }
    const tx = mouse[0] - tow[0], ty = mouse[1] - tow[1], long = Math.hypot(tx, ty) / unit
    if (long > PULL.rope) { const k = 1 - PULL.rope / long; tow[0] += tx * k; tow[1] += ty * k }
    let d = long > PULL.rope * .5 ? turn(pullQ[0], facing(tx, ty)) : 0
    // straight back the way he came: he swings round with his face to you, and sticks to that way round
    if (!swingWay && Math.abs(d) > 2.2) swingWay = Math.cos(pullQ[0] + d / 2) < -.1 ? -Math.sign(d) : Math.sign(d)
    if (Math.abs(d) < 1.2) swingWay = 0
    if (swingWay && Math.sign(d) !== swingWay) d += swingWay * TAU
    spring(pullQ, pullQ[0] + d, PULL.turn, 1, dt); pullQ[1] = clamp(pullQ[1], -PULL.most, PULL.most)
    const c = Math.cos(pullQ[0]), gx = Math.sin(pullQ[0]), gy = c / (c > 0 ? 2 : 1.35), n = Math.hypot(gx, gy)         // facing(), the other way round
    grip = [gx / n, gy / n]
  }
  const LEGS = { top: o.topSpeed / (72 / 2.05), push: 130, eager: 22 }
  let toGo = 0           // how much ground he still has to cover. with the pointer at rest, his last steps land where he will stand
  const lastSteps = () => Math.hypot(mouseX, mouseY) < 1.5 && !circling && !backing ? Math.max(0, toGo) : 9
  let stretch = 0        // how far his most stretched standing leg reaches. he cannot speed up until a paw has found new ground
  const reachOf = (dx, dy) => { const n = Math.hypot(dx, dy) || 1; return 1 / Math.hypot(dx / n / 1.05, dy / n / (dy > 0 ? .55 : .95)) }
  // screen direction to facing angle. depth looks shorter than width, hence the stretch
  const facing = (dx, dy) => Math.atan2(dx, dy * (dy > 0 ? 2 : 1.35))

  function onMove(e) {
    if (e.pointerType === 'touch') return
    if (!mouse) { x = e.clientX + 1.0 * unit; y = e.clientY; canvas.style.visibility = 'visible' }
    mouse = [e.clientX, e.clientY]
  }
  // grabbed: he has something by both paws. dragging: the browser itself is dragging an element, and then it only reports drag events
  let grabbed = false, dragging = false
  const letGo = () => { grabbed = dragging = false; for (const p of s.paws) p.held = false }
  function onDrag(e) {
    if (!e.clientX && !e.clientY) return
    onMove(e)
    if (!dragging) { dragging = grabbed = true; for (const p of s.paws) if (!p.held) Object.assign(p, { age: 0, held: true, live: true, hit: 0 }) }
  }
  const onDragOut = e => { if (!e.relatedTarget && dragging) letGo() }
  function onDown(e) {
    if (e.pointerType === 'touch') return
    onMove(e)
    // 0 left, 1 middle, 2 right
    grabbed = e.button === 0 && !!o.grab && !!e.target?.closest?.(o.grab)
    const hit = e.button === 1 || grabbed ? [0, 1] : e.button === 0 ? [1] : e.button === 2 ? [0] : []
    for (const i of hit) Object.assign(s.paws[i], { age: 0, held: true, live: true, hit: 0 })
  }
  // a mouse with two buttons held only reports the last release, so let go of everything then
  const onUp = e => { if (!e.buttons) letGo() }
  const onChord = e => { if (e.pointerType !== 'touch' && e.button >= 0 && e.buttons & (e.buttons - 1)) onDown(e) }
  const onLeave = () => { if (!dragging) letGo() }
  const onBlur = e => { if (e.target === window) onLeave() }          // the window itself, not a field on the page losing focus
  const onMenu = e => { letGo(); if (!o.contextMenu) e.preventDefault() }

  // left alone, he goes to sleep: up he gets, once round on the spot like dogs do, down on his chest, and his eyes fall shut
  let soon = false, nap = 0, napFor = 0, asleep = 0, quiet = 0, bed = [0, 0], bedYaw = 0, bedTurn = 0
  const NAP = { up: .18, turn: 2.4, circle: .34 }          // seconds to get up, seconds to go round, and how small a circle he walks
  const napYaw = () => { const u = clamp((napFor - NAP.up) / NAP.turn, 0, 1), e = .18; return bedYaw + bedTurn * (u < e ? u * u / (2 * e) : u > 1 - e ? 1 - e - (1 - u) ** 2 / (2 * e) : u - e / 2) / (1 - e) }     // an even pace, easing in and out
  function sleep(dt, tapping) {
    if (!sitting && !nap && rest < FACE) soon = false
    if (!nap && (soon || o.sleepAfter > 0 && quiet > o.sleepAfter) && sitting && s.sit > .95) {
      const now = turn(0, yaw), k = Math.sign(now) || -1
      soon = false; nap = 1; napFor = 0; bed = [...mouse]; bedYaw = yaw; bedTurn = k * 1.0 - now - k * TAU; s.curl = k       // he ends up lying three quarters towards you
    }
    if (nap === 3) {
      if (!tapping) return wake(dt)
      nap = 0; sitting = false; quiet = rest = 0                      // clicked: no time for that
    }
    for (const k of ['bow', 'push', 'yawn', 'shake']) if (s[k]) s[k] = Math.abs(s[k]) < .004 ? 0 : s[k] * (1 - ease(dt, 17))          // out of the stretch quickly, but not in one jump
    if (nap === 2 && asleep > deep && !tapping && Math.hypot(mouse[0] - bed[0], mouse[1] - bed[1]) > .5 * unit) { nap = 3; wakeFor = 0; return wake(dt) }
    if (nap && (tapping || !sitting || Math.hypot(mouse[0] - bed[0], mouse[1] - bed[1]) > .5 * unit)) { nap = 0; sitting = false; quiet = 0; rest = 0 }
    if (nap) { napFor += dt; if (nap === 1 && napFor > NAP.up + NAP.turn + .1) nap = 2 }
    const down = nap === 2 ? napFor - NAP.up - NAP.turn - .1 : 0
    s.lie += ((nap === 2 ? 1 : 0) - s.lie) * ease(dt, nap ? 9 : 17); if (!nap && s.lie < .004) s.lie = 0
    s.crouch += ((nap === 1 && napFor > .1 ? .15 : 0) - s.crouch) * ease(dt, 10)
    s.ball = nap ? smooth(.45, 1.35, down) : Math.max(0, s.ball - dt / .14)
    s.doze = nap ? smooth(.95, 1.45, down) : Math.max(0, s.doze - dt / .10)
    asleep = Math.max(0, down - 1.7)
  }

  // woken after a good sleep he takes his time: eyes open, head up, back end up first, a long stretch with a yawn, up, and a shake
  const deep = 10            // seconds of sleep before he wakes up like that. after a shorter nap he just jumps up
  const WAKE = 3.55          // seconds the whole wake-up takes
  let wakeFor = 0
  function wake(dt) {
    const hurry = Math.hypot(mouse[0] - x, mouse[1] - y) > 7 * unit ? 1.5 : 1                     // a little quicker if you are already far away
    wakeFor += dt * hurry
    const t = wakeFor, up = (a, b) => smooth(a, b, t), hill = (a, b, c, d) => up(a, b) * (1 - up(c, d))
    s.doze = 1 - up(.10, .40); s.ball = 1 - up(.25, .75); s.lie = 1 - up(.80, 1.25); s.crouch = 0
    // down into it, then he leans on slowly, trembles a little at the far end, and lets go
    s.bow = hill(.75, 1.25, 2.55, 2.95); s.push = up(1.15, 2.15) + .10 * hill(1.95, 2.10, 2.40, 2.55) * Math.sin(t * 60); s.yawn = hill(1.65, 1.95, 2.45, 2.65)
    s.shake = .58 * hill(2.95, 3.02, 3.32, 3.50) * Math.sin((t - 2.95) * 56)
    asleep = 0
    if (t > WAKE) { nap = 0; s.bow = s.push = s.yawn = s.shake = s.lie = s.ball = s.doze = 0; sitting = false; quiet = 0; rest = 0 }
  }

  // the point on the dot's line of sight that a paw can best reach
  function pawTarget(cam, i, both) {
    const z = i ? -1 : 1, shoulder = [mix(.40, .33, s.sit), .68 + .1 * both, .16 * z]
    const px = (mouse[0] - x) / unit, py = (y - mouse[1]) / unit - .8 * Math.cos(PITCH)
    const line = [0, .8, 0].map((c, k) => c + cam.r[k] * px + cam.u[k] * py)
    const want = [1.15, .50, .12 * z], d = dot(want.map((v, k) => v - line[k]), cam.f)
    const p = line.map((v, k) => v + cam.f[k] * d - shoulder[k]); p[2] += both * .10 * z
    p[0] = Math.max(p[0], .25)
    const n = Math.hypot(...p), m = clamp(n, .50, 1.3) / n
    const q = p.map((v, k) => shoulder[k] + v * m); q[1] = Math.max(q[1], .12)
    return q
  }

  // when he faces you and the dot comes slowly up at him, he backs away from it, keeping it at his paws.
  // only straight up, only slowly, and for as long as you like. he turns round if you speed up, or before his head would leave the top of the window
  const BACK = { start: 3.4, stop: 4.6, most: 5.4 }
  function retreat(dt, tapping) {
    const dx = (mouse[0] - x) / unit, dy = (mouse[1] - y) / unit, up = -mouseY
    idle = Math.hypot(mouseX, mouseY) < .12 ? idle + dt : 0
    if (spent && (Math.cos(yaw) < .2 || mouseY > .3 || idle > .8)) spent = false
    if (tapping || s.run > .3) backing = false
    else if (!backing) {
      const slowly = !spent && up > .2 && up < BACK.start && haste < 1.15 * BACK.start / SLANT && Math.abs(mouseX) < .45 * up
      pushed = slowly ? pushed + dt : 0          // a moment to be sure it is not the start of a flick
      if (pushed > .05 && Math.cos(yaw) > .55 && dy < .52 && dy > -.2 && Math.abs(dx) < .6 && y > 2.5 * unit) { backing = true; sitting = false }
    } else if (up > BACK.stop || y < 2.05 * unit || Math.abs(dx) > .9) { backing = false; spent = true }
    else if (idle > .4 || mouseY > .3) backing = false
  }

  // his tongue: seconds of running before it comes out, and seconds it stays out once he slows down
  const PANT = { after: 1, lasts: .8 }
  // seconds the pointer has to rest before he turns his face to you, and before he sits
  const FACE = 2.4, SIT = 3
  const showFace = () => { const a = turn(0, yaw); return (Math.sign(a) || -1) * clamp(Math.abs(a), .45, .85) }

  // when the pointer stops and he has his back to you, he walks round it and stands behind it, facing you, with the
  // dot at his front paws. he goes round the side he is already on, unless the edge of the window is in the way
  const ROUND = { after: .6, wide: 1.15, below: .95, above: .56, end: .37, pace: 7 }
  let circling = 0, parked = 0, post = [0, 0], drift = [0, 0]
  const roomBehind = () => {
    if (mouse[1] < 2.3 * unit) return 0                  // no room for his head up there
    const fits = k => { const e = mouse[0] + k * 1.9 * unit; return e > 0 && e < innerWidth }
    const k = Math.abs(x - mouse[0]) > .15 * unit ? Math.sign(x - mouse[0]) : Math.sign(Math.sin(yaw)) || 1
    return fits(k) ? k : fits(-k) ? -k : 0
  }
  function goRound(dt, tapping) {
    // stopped for good: the pointer has not left a 3 px spot (a trembling hand) for a while. creeping on or pausing for a moment does not count
    if (Math.hypot(mouse[0] - drift[0], mouse[1] - drift[1]) > 3) { drift = [...mouse]; parked = 0 } else parked += dt
    if (circling) { if (Math.hypot(mouse[0] - post[0], mouse[1] - post[1]) > .3 * unit || tapping || sitting || Math.hypot(mouseX, mouseY) > 2.6) circling = parked = 0; return }
    const dx = (mouse[0] - x) / unit, dy = (mouse[1] - y) / unit, near = Math.hypot(dx, dy) - reachOf(dx, dy) < .35
    if (parked > (dazed ? .3 : ROUND.after) && near && dy < .25 && !tapping && !sitting && !backing && s.sit < .3 && s.run < .5 && Math.cos(yaw) < -.15) { circling = roomBehind(); post = [...mouse] }
  }
  // the next bit of ground on his way round: [x, y] from him, and how far he still has to go
  function wayRound() {
    const ox = (x - mouse[0]) / unit * circling, oy = (y - mouse[1]) / unit, tall = v => v > 0 ? ROUND.below : ROUND.above
    const spot = a => [Math.cos(a) * ROUND.wide, Math.sin(a) * tall(Math.sin(a))], end = -Math.PI / 2 + ROUND.end        // 0 is beside the dot, minus is behind it
    let at = Math.atan2(oy / tall(oy), ox / ROUND.wide); if (at < -Math.PI / 2 - .6) at += TAU
    const last = spot(end), [tx, ty] = spot(Math.max(end, at - .65)), left = Math.hypot(last[0] - ox, last[1] - oy)
    if (left < .12) circling = 0
    return [(tx - ox) * (circling || 1), ty - oy, left]
  }

  // the body, in small even steps so it moves the same on every screen
  function body(dt, tapping) {
    const dx = (mouse[0] - x) / unit, dy = (mouse[1] - y) / unit, far = Math.hypot(dx, dy), gap = Math.max(0, far - reachOf(dx, dy)), limited = o.grounded && !grabbed
    const way = circling ? wayRound() : null
    if (grabbed) { circling = 0; backing = false; alongWith(dt, dx, dy, far) } else grip = null
    if (way && circling) heading = facing(way[0], way[1])
    else if (backing) heading = yaw + turn(yaw, clamp(turn(0, yaw), -.25, .25))
    else if (grip) heading = pullQ[0]
    else if (far > .4) heading = facing(dx, dy)

    // seated, he turns just enough to show his face
    let goal = heading
    // about to sit, he first steps round to show his face. once he is down only his head and tail move
    if (nap) goal = yaw
    else if (sitting) goal = seatYaw
    else if (s.sit > .35) goal = yaw
    else if (rest > FACE && !tapping) goal = showFace()
    else if (toYou !== null) goal = toYou
    const calmTurn = sitting || toYou !== null || (rest > FACE && !tapping)
    // in a hurry he whips round, at walking pace he takes the time to step round
    const hurry = tapping ? 1 : Math.max(smooth(.5, 2.5, gap), s.run, smooth(5, 8.5, haste))
    spinQ[0] = yaw
    let d = nap ? napYaw() + (nap === 3 ? .08 * s.curl * smooth(.25, .85, wakeFor) : 0) - yaw : turn(yaw, goal)
    if (nap) around = 0
    // on a U-turn he swings round with his face to you. he picks a way round once and sticks to it
    if (!nap && !around && Math.abs(d) > 2.5) around = Math.cos(yaw + d / 2) < -.1 ? -Math.sign(d) : Math.sign(d)
    if (Math.abs(d) < 1.2) around = 0
    if (around && Math.sign(d) !== around) d += around * TAU
    yaw = spring(spinQ, yaw + d, nap ? 16 : grip ? 45 : calmTurn ? 9 : o.grounded ? mix(13, 20, hurry) : mix(16, 34, hurry), calmTurn ? 1 : o.grounded ? .95 : .82, dt)
    const most_ = nap ? 8 : grip ? 26 : toYou !== null && rest <= FACE ? 7 : calmTurn ? 4.5 : o.grounded ? mix(6, 10, hurry) : mix(12, 26, hurry); spinQ[1] = clamp(spinQ[1], -most_, most_)

    // legs can only push where he is facing, so he pivots first and then goes
    const aim = .35 + .65 * Math.max(0, Math.cos(turn(yaw, heading)))
    // up and down the screen the same px are more ground to cover, seen from this low
    const slope = limited && far ? Math.hypot(dx, dy / DEPTH) / far : 1, ground = gap * slope, toward = far ? dy / DEPTH / (far * slope) : 0
    toGo = ground
    const want = sitting ? 0 : limited ? Math.min(LEGS.eager * ground, Math.sqrt(.9 * LEGS.push * ground), LEGS.top * (1 + .3 * toward * toward)) / slope * aim * mix(1, .4, smooth(.70, .95, stretch)) : Math.min(CHASE.eager * gap, CHASE.top + 4 * Math.max(0, gap - 16)) * aim
    let goalX = backing ? clamp(dx * 6, -2, 2) : (far ? dx / far : 0) * want, goalY = backing ? clamp((dy - .5) * 20, -BACK.most, 0) : (far ? dy / far : 0) * want
    // before a nap he does not spin on the spot, he walks a tiny circle, and it brings him back to where he sat
    if (nap === 1) { const v = Math.abs(spinQ[1]) * NAP.circle; goalX = v * Math.sin(yaw); goalY = v * Math.cos(yaw) * Math.sin(PITCH) }
    if (grip) {
      const k = HOLD(...grip); goalX = CHASE.eager * (dx - grip[0] * k); goalY = CHASE.eager * (dy - grip[1] * k)
      const n = Math.hypot(goalX, goalY), cap = CHASE.top + 4 * Math.max(0, gap - 2); if (n > cap) { goalX *= cap / n; goalY *= cap / n }       // grabbed from far away he comes running, he does not shoot across
    }
    if (way && circling) {
      const n = Math.hypot(way[0], way[1]) || 1, ux = way[0] / n, uy = way[1] / n, v = Math.min(ROUND.pace, 1 + 9 * way[2]) / Math.hypot(ux, uy / DEPTH) * aim
      goalX = ux * v; goalY = uy * v
    }
    const ax = goalX - vx, ay = goalY - vy, a = limited ? Math.hypot(ax, ay / DEPTH) : Math.hypot(ax, ay), most = (limited ? ax * vx + ay * vy < 0 ? LEGS.push : mix(85, 12, smooth(.42, .66, stretch)) : CHASE.push) * dt, k = a > most ? most / a : 1
    vx += ax * k; vy += ay * k
    // let go in the middle of a wild drag: grounded he cannot brake from that, he would slide out of the window
    if (limited) { const n = Math.hypot(vx, vy) / (LEGS.top * 1.3); if (n > 1) { const q = mix(1, 1 / n, ease(dt, 30)); vx *= q; vy *= q } }
    x += vx * unit * dt; y += vy * unit * dt

    // everything loose on him feels that push
    const along = (ax * k * Math.sin(yaw) + ay * k * Math.cos(yaw)) / dt, sp = Math.hypot(vx, vy)
    s.lean = clamp(spring(leanQ, clamp(along * .0007, -.11, .11), 24, .45, dt), -.13, .13)
    s.dip = clamp(spring(dipQ, 0, 22, .38, dt), -.05, .16)
    const lag = (q, to, w, damp, cap) => { const v = clamp(spring(q, to, w, damp, dt), to - cap, to + cap); q[0] = v; return v - yaw }
    s.hind = lag(hindQ, yaw, nap ? 40 : 26, .75, nap ? .14 : .5)
    let lead = hindQ[0], tip = 0
    tailQ.forEach((j, i) => {
      lag(j.side, lead, 24 - i * 3, .5, .7); lead = j.side[0]
      tip = clamp(spring(j.up, tip * .6 - clamp(along * .00047, -.16, .16), 20 - i * 2, .32, dt), -.5, .6)
      s.tail[i] = [clamp(j.side[0] - hindQ[0], -1.0, 1.0), j.up[0]]
    })
  }

  // a true walk: back left, front left, back right, front right, one paw at a time. a paw is pinned to its
  // spot until his body has passed it as far as the leg can reach, so he never takes a step he does not need,
  // and when he stops his paws stay where they are. each back paw always lands clear of the front paw on its side
  function walk(dt) {
    const bx = x / unit, by = y / unit / DEPTH, sn = Math.sin(yaw), cs = Math.cos(yaw)
    const gy = walkY / DEPTH, sp = Math.hypot(walkX, gy), go = sp > .12, mx = go ? walkX / sp : sn, my = go ? gy / sp : cs
    // is he mostly turning, or mostly going somewhere? (.53 is how far his paws are from his middle)
    const aside = Math.abs(gy * sn - walkX * cs)            // sidestepping counts too
    const spin = spinQ[1], round = Math.abs(spin) * .53
    pivot = (o.grounded || s.run < .3) && (round > (pivot ? .12 : .20) && round > (pivot ? .45 : .7) * sp || (go && Math.abs(turn(yaw, heading)) > .8) || (go && aside > (pivot ? .4 : .55) * sp))
    if (!pivot) lastPair = -1
    else for (const p of paw) if (p.u < 1) p.time = Math.min(p.time, .16)      // a slow step in the air must not hold up the turn
    const reach = REACH * (1 + (o.grounded ? .7 : .4) * my * my + .25 * smooth(5, 11, sp))               // a longer stride towards or away from you
    const far = go && !pivot ? Math.min(reach * mix(.7, 1, smooth(.1, .9, sp)), lastSteps()) : 0    // creeping along, he does not reach out as far
    leadX += (mx * far - leadX) * ease(dt, 16); leadY += (my * far - leadY) * ease(dt, 16)
    const home = (i, a = 0) => { const n = Math.sin(yaw + a), c = Math.cos(yaw + a); return [bx + HOME[i][0] * n - HOME[i][1] * c, by + HOME[i][0] * c + HOME[i][1] * n] }
    const air = pivot ? clamp(.26 / Math.max(round + sp, .01), .07, .22) : go ? clamp(.66 * reach / REACH / Math.max(sp, .01), .10, .36) : .17
    // how far each paw is ahead of its resting place, along the way he is going, and in any direction
    const off = paw.map((p, i) => { const h = home(i), dx = p.pin[0] - h[0], dy = p.pin[1] - h[1]; return [dx * mx + dy * my, Math.hypot(dx, dy)] })
    const pairOf = i => i >> 1, ahead = [(off[0][0] + off[1][0]) / 2, (off[2][0] + off[3][0]) / 2]
    const next = ORDER[steps % 4], cycle = far + reach + air * sp,
      // the front paw sets off soon enough to be gone before the back paw on its side comes down behind it
      soon = Math.min(cycle / 4, .50 / cycle * air * sp), beatOf = i => i < 2 ? soon : cycle / 2 - soon, beat = beatOf(next)
    // which way, and how fast, the ground spot under a paw moves on: [x, y, speed]
    const way = i => { const [f, z] = HOME[i], wx = walkX + (f * cs + z * sn) * spin, wy = gy + (z * cs - f * sn) * spin; return [wx, wy, Math.hypot(wx, wy) || 1] }
    const flying = paw.filter(p => p.u < 1).length
    const lift = i => { const p = paw[i]; if (o.grounded && !paw.some((k, j) => j !== i && k.u === 1)) return; p.u = 0; p.h0 = 0; p.lead = 0; p.time = air * vary(.12); p.high = vary(.28); p.from = [...p.pin]; steps += (ORDER.indexOf(i) - steps % 4 + 4) % 4 + 1; since = 0 }   // the order carries on from here
    let gap = beat
    if (loose) paw.forEach((p, i) => {
      const f = s.run > .6 ? (i < 2 ? .27 : -.40) - HOME[i][0] + mix(Math.sin(s.ph - (i % 2 ? s.split : 0)) * (i < 2 ? .56 : -.58), s.gait[i][0], s.grip) : 0, h = home(i)
      p.pin = [h[0] + f * sn, h[1] + f * cs]; p.u = 1; since = 0
    })
    else if (pivot) {
      // turning round, at any speed. each paw has its own way to go: his turn and his drift put together.
      // he moves two opposite paws, then the other two. the ones on the side he is heading for go first and
      // reaches further, so his paws open up instead of crossing
      const rightward = (i, j) => { const a = way(i), b = way(j); return (a[1] + b[1]) * sn - (a[0] + b[0]) * cs > 0 }
      const outer = [rightward(0, 1) ? 0 : 1, rightward(2, 3) ? 2 : 3], inner = [1 - outer[0], 5 - outer[1]]
      const lag = k => Math.max(...k.map(i => { const h = home(i), w = way(i); return ((h[0] - paw[i].pin[0]) * w[0] + (h[1] - paw[i].pin[1]) * w[1]) / w[2] }))
      let isOuter = lastPair < 0 ? true : lastPair !== outer[0]
      const astray = k => Math.max(...k.map(i => paw[i].u === 1 ? off[i][1] : 0))
      if (astray(isOuter ? inner : outer) > Math.max(.5, astray(isOuter ? outer : inner))) isOuter = !isOuter      // the worst placed pair first
      const pair = isOuter ? outer : inner, mine = lag(pair), other = lag(isOuter ? inner : outer)
      // its turn has come, or waiting any longer would make the other pair late
      const due = nap ? (isOuter ? mine > .12 || (mine > .01 && other > .08) : mine > .20 || (mine > .08 && other > -.02)) : isOuter ? mine > .24 || (mine > .02 && other > .16) : mine > .42 || (mine > .18 && other > -.02)     // short steps round his bed
      const hasty = Math.max(...pair.map(i => way(i)[2])) > 4 && pair.every(i => paw[i].u === 1) && flying < 3   // quick turns: the next pair is off before the last one lands
      if ((!flying || hasty) && (due || astray(pair) > .5)) {
        pair.forEach(lift); lastPair = pair[0]
        pair.forEach(i => { if (paw[i].u === 1) return; const w = way(i)[2]; paw[i].lead = nap ? (isOuter ? .15 : .07) : isOuter ? clamp(.27 + .03 * w, .30, .42) : clamp(.07 + .05 * w, .10, .34); if (i > 1) paw[i].u = w < 3 ? -.3 : 0 })   // slowly, the back paw a touch later
      }
    } else if (go) {
      since += sp * dt
      // setting off with all four paws level, he spreads the first steps out so they do not all fall due at once
      for (let j = 1, sum = 0; j < 4; j++) { const i = ORDER[(steps + j) % 4]; sum += beatOf(i); if (paw[i].u === 1) gap = Math.min(gap, beat * Math.max(0, reach + .10 + off[i][0]) / sum) }
      const behind = off[next][0] < .02 && ahead[pairOf(next)] < .02 + s.brisk     // his weight has caught up with his feet
      if (flying < (off[next][0] < -reach - .2 ? 3 : 2) && paw[next].u === 1 && behind && (since >= gap || off[next][0] < -reach - .12)) lift(next)
    }
    // stopped with a pair of paws too far out in front (or behind): after a moment he puts them back under him
    still = go ? 0 : still + dt
    const worst = Math.abs(ahead[0]) > Math.abs(ahead[1]) ? 0 : 1
    tidy = !go && !loose && still > .04 && Math.abs(ahead[worst]) > (tidy ? .05 : .10)
    const side = k => { const h = home(k); return (paw[k].pin[1] - h[1]) * sn - (paw[k].pin[0] - h[0]) * cs }
    // that, turning on the spot, or a sudden change of mind: the paw that is furthest out of place goes first
    if (!loose && !pivot && paw.filter(p => p.u < 1).length < (go || tidy ? 2 : 1)) {
      const i = off.reduce((b, v, k) => paw[k].u === 1 && v[1] > (go ? reach + .32 : tidy && pairOf(k) === worst ? .10 : still > .2 && Math.abs(side(k)) > .15 ? .15 : .50) && (b < 0 || v[1] > off[b][1]) ? k : b, -1)
      if (i >= 0) lift(i)
    }
    s.feet = paw.map((p, i) => {
      let up = 0
      if (p.u < 1) {
        p.u = Math.min(1, p.u + dt / p.time)
        const left = (1 - p.u) * p.time, e = smooth(0, 1, p.u)
        // where it belongs when it lands, and a little further round so the turn carries his body over it
        const h = home(i, clamp(spin * (left + (pivot ? 0 : .12)), -1.2, 1.2)), w = way(i), more = pivot ? p.lead / w[2] : 0
        const to = [h[0] + leadX + walkX * left + w[0] * more, h[1] + leadY + gy * left + w[1] * more]
        // never onto a paw that is standing there
        paw.forEach((q, k) => {
          if (k === i || q.u < 1) return
          const ax = to[0] - q.pin[0], ay = to[1] - q.pin[1], n = Math.hypot(ax, ay) || 1
          if (n < .29) { to[0] += ax / n * (.29 - n); to[1] += ay / n * (.29 - n) }
        })
        if (i > 1 && !pivot) {   // never onto, or past, the front paw on the same side
          const f = paw[i - 2].pin, room = (f[0] - to[0]) * sn + (f[1] - to[1]) * cs - CLEAR
          if (room < 0) { to[0] += room * sn; to[1] += room * cs }
        }
        if (i < 2 && backing) {   // going backwards it is the front paw that has to stay clear
          const b = paw[i + 2].pin, room = (to[0] - b[0]) * sn + (to[1] - b[1]) * cs - CLEAR
          if (room < 0) { to[0] -= room * sn; to[1] -= room * cs }
        }
        p.pin = p.pin.map((_, j) => mix(p.from[j], to[j], e))
        up = Math.sin(Math.max(0, p.u) * Math.PI) * mix(.14, .18, s.brisk) * (p.high || 1) * (p.h0 ? .4 : 1) + p.h0 * (1 - Math.max(0, p.u))
        if (p.u === 1) p.h0 = 0
      }
      // from the ground back into his own forward and side, never further than a leg can reach
      const X = p.pin[0] - bx, D = p.pin[1] - by, f = X * sn + D * cs - HOME[i][0], z = D * sn - X * cs - HOME[i][1], n = Math.hypot(f, z), m = n > LEG ? LEG / n : 1; p.up = up
      return [HOME[i][0] + f * m, HOME[i][1] + z * m, up]
    })
    if (s.run < .3) s.ph = (steps % 4 + clamp(since / Math.max(gap, .05), 0, 1)) * TAU / 4
    // his body settles over wherever his paws are
    over = s.feet.reduce((a, p, i) => a + (p[0] - HOME[i][0]) / 4, 0)
    s.over += (clamp(over, -.16, .16) * (1 - s.run) - s.over) * ease(dt, 9)
    // his weight leans away from a lifted paw
    const lean = s.feet.reduce((a, p, i) => a - Math.sign(HOME[i][1]) * p[2] * .14, 0)
    s.sway += (lean * (1 - s.run) - s.sway) * ease(dt, 14)
    loose = !o.grounded && s.run > .6 || s.sit > .6 || s.lie > .6
  }

  // a slow run. each paw lands stretched out in front, grips the ground while the body passes over it, and
  // swings forward again. faster than about 500 px/s a paw is down for a frame or two, so the grip fades out
  function gallop(dt, speed, goX, goY) {
    const along = (goX * Math.sin(yaw) + goY / DEPTH * Math.cos(yaw)) * dt, HALF = .50
    hoof.forEach((h, i) => {
      const front = i < 2, a = (((s.ph - (i % 2 ? s.split : 0) - (front ? .80 : 1.52) * Math.PI) % TAU) + TAU) % TAU   // 0 when it lands
      if (a < h.was - 3) { h.down = true; h.d = 0 } else if (a < h.was - .01) { h.down = a < 1.4; h.d = a / 1.4 * HALF; h.off = 1.4 }   // landed, or a new run began
      h.was = a
      if (h.down) { h.d += Math.max(0, along); if (h.d >= 2 * HALF || a > 3.2) { h.down = false; h.off = a; h.from = HALF - h.d } }
      if (h.down) s.gait[i] = [HALF - h.d, 0]
      else {
        const k = clamp((a - h.off) / (TAU - h.off), 0, 1), e = smooth(0, 1, Math.pow(k, front ? 1.15 : 1.5))
        s.gait[i] = [mix(h.from ?? -HALF, HALF, e), .24 * Math.sin(k * Math.PI)]
      }
    })
    s.grip = 1 - smooth(14, 20, speed)
  }

  // small differences from step to step
  let seed = 7
  const vary = by => { if (!ALIVE.uneven) return 1; seed = seed * 16807 % 2147483647; return 1 + (seed / 2147483647 * 2 - 1) * by }
  // his neck keeps his head steady, and his tail follows his hips, each bone a little later and wider than the one before
  const swing = [0, 1, 2, 3, 4].map(() => [0, 0])
  function loosen(dt) {
    s.headSway += (s.sway * .55 - s.headSway) * ease(dt, 5)
    for (let k = Math.max(1, Math.round(dt * 240)), n = 0; n < k; n++) swing.forEach((q, i) => spring(q, i ? swing[i - 1][0] * 1.26 : s.sway * .8, 15 - i, .6, dt / k))
    s.tailSway = swing.map(q => clamp(q[0], -.3, .3))
  }

  // straight towards you or away, strides are hard to see and paws that land together look like hopping or gliding.
  // so there he steps in a clear left, right, left, right, each paw with the opposite one behind it
  // left and right he starts running at about 400 px/s and stops below 320, up and down at about 175 and 135, in between on a diagonal
  const RUN = { start: 5, stop: 3.9, startSide: 11.4, stopSide: 9.1 }          // on the screen, in dog units a second: about 175 and 135 px/s
  let march = 0, charging = false, half = -1, beatNow = { rate: 1, lift: 1, sway: 1 }
  const MARCH = { stride: .34, lift: .20 }
  function trot(dt) {
    const v = Math.hypot(walkX, walkY)
    // slowly he steps, fast he really runs. he starts running later than he stops, so he does not dither
    charging = running
    s.charge += ((charging ? 1 : 0) - s.charge) * ease(dt, 9)
    const along = walkX * Math.sin(yaw) + walkY * Math.cos(yaw) < 0 ? -1 : 1
    const want = s.headOn * smooth(.5, 1.5, v) * (1 - s.charge) * (s.sit > .3 || nap ? 0 : 1)
    s.trot += (want - s.trot) * ease(dt, want > s.trot ? 10 : 14)
    if (s.trot < .01) { s.trot = 0; march = 0; return }
    march = (march + dt * clamp(1.2 + .27 * v, 1.2, 3.1) * beatNow.rate) % 1
    if (Math.floor(march * 2) !== half) { half = Math.floor(march * 2); beatNow = { rate: vary(.14), lift: vary(.25), sway: vary(.45) } }
    s.feet = s.feet.map((p, i) => {
      const a = (march + (i === 0 || i === 3 ? 0 : .5)) % 1, k = a / .5, up = k < 1
      const x = up ? mix(-.5, .5, smooth(0, 1, k)) : mix(.5, -.5, k - 1), to = [HOME[i][0] + along * MARCH.stride * x, HOME[i][1] * .95, up ? MARCH.lift * beatNow.lift * Math.sin(k * Math.PI) : 0]
      return p.map((c, j) => mix(c, to[j], s.trot))
    })
    s.sway += (Math.cos((march - .25) * TAU) * .028 * beatNow.sway * s.trot - s.sway) * ease(dt, 14)          // his weight over the paw that stands
  }

  // his left and right paws never cross, however sharply he turns
  function uncross(feet) {
    feet.forEach((p, i) => { const k = Math.sign(HOME[i][1]); p[1] = k * clamp(p[1] * k, .10, .50) })
    return feet
  }

  // the grounded run. back left, back right, front left, front right, each down for a third of the stride, so there is
  // always one on the ground. the stride is driven by the ground he covers, and a paw that has landed stays put
  const LAND = [.70, .50, .20, 0], DUTY = .32
  let beat = 0, wasRunning = false
  function bound(dt) {
    const bx = x / unit, by = y / unit / DEPTH, sn = Math.sin(yaw), cs = Math.cos(yaw), gx = vx, gy = vy / DEPTH, sp = Math.hypot(gx, gy)
    const mx = sp > .5 ? gx / sp : sn, my = sp > .5 ? gy / sp : cs, spin = spinQ[1]
    const stroke = 1.1 * (1 + .3 * my * my), stride = stroke / DUTY
    const inside = (X, D) => [(X - bx) * sn + (D - by) * cs, (D - by) * sn - (X - bx) * cs]      // ground to his own forward and side
    const f = mx * sn + my * cs, z = my * sn - mx * cs                                           // which way he is going, seen from him
    const rest = i => [HOME[i][0] + (i < 2 ? -.06 : .02), HOME[i][1]]
    const phase = (i, b = beat) => (((b - LAND[i]) % 1) + 1) % 1
    if (!wasRunning) {
      // breaking into a run: join the stride where it fits his paws best, so none of them has to jump
      let best = 9e9
      for (let b = 0; b < 1; b += .04) {
        let cost = 0
        paw.forEach((p, i) => {
          const a = phase(i, b), q = inside(...p.pin), ahead = (q[0] - rest(i)[0]) * f + (q[1] - rest(i)[1]) * z
          cost += p.u === 1 ? a < DUTY ? (ahead - stroke * (.5 - a / DUTY)) ** 2 : .15 + .6 * Math.max(0, ahead) : a < DUTY ? .5 : 0
        })
        if (cost < best) { best = cost; beat = b }
      }
      for (const p of paw) if (p.u < 1) { p.h0 = p.up || 0; p.u = 0; p.at = inside(...p.pin) }
    }
    const rate = clamp((sp + .5 * Math.abs(spin)) / stride, 3, 9)
    beat = (beat + rate * dt) % 1
    let late = false
    const up = p => { p.u = 0; p.h0 = 0; p.at = inside(...p.pin) }
    paw.forEach((p, i) => {
      if (p.u < 1) return
      const q = inside(...p.pin), a = phase(i), out = Math.hypot(q[0] - rest(i)[0], q[1] - rest(i)[1])
      const behind = (q[0] - rest(i)[0]) * f + (q[1] - rest(i)[1]) * z < .1
      // his turn to lift, or he has stretched as far as he can. but never the last paw on the ground
      const alone = !paw.some((k, j) => j !== i && k.u === 1)
      if (alone) late = out > .5                             // the next one had better hurry
      else if (a > DUTY && behind || out > .66 || q[1] * Math.sign(HOME[i][1]) < .04) up(p)          // done, stretched, or about to cross the other leg
    })
    const soonest = paw.reduce((b, p, i) => p.u < 1 && (b < 0 || p.u > paw[b].u) ? i : b, -1)
    s.feet = paw.map((p, i) => {
      let lift = 0, q
      if (p.u < 1) {
        const a = phase(i), wait = a < DUTY || (late && i === soonest) ? .03 : Math.max(.001, (1 - a) / rate)
        p.u += late && i === soonest ? dt / .04 : Math.min((1 - p.u) * Math.min(1, dt / wait), dt / .07)
        if (p.u > .985) p.u = 1
        const e = smooth(0, 1, Math.max(0, p.u) ** .65), ahead = Math.min(stroke / 2, sp * DUTY / rate / 2 + .02, Math.max(0, lastSteps() - sp * wait * .5)), t = clamp(spin * wait, -.5, .5)
        let to = [rest(i)[0] + f * ahead, rest(i)[1] + z * ahead]; { const [X, Z] = to; to = [X * Math.cos(t) - Z * Math.sin(t), Z * Math.cos(t) + X * Math.sin(t)] }
        to[1] = Math.sign(HOME[i][1]) * clamp(to[1] * Math.sign(HOME[i][1]), .12, .46)
        q = [mix(p.at[0], to[0], e), mix(p.at[1], to[1], e)]
        p.pin = [bx + q[0] * sn - q[1] * cs, by + q[0] * cs + q[1] * sn]
        lift = Math.sin(p.u * Math.PI) * (p.h0 ? .06 : .17) + p.h0 * (1 - p.u)
        if (p.u === 1) { p.h0 = 0; lift = 0 }
      } else q = inside(...p.pin)
      // torn away faster than he can step (a wild drag): his paws slide along, his legs do not stretch
      const f0 = q[0] - HOME[i][0], z0 = q[1] - HOME[i][1], n0 = Math.hypot(f0, z0)
      if (n0 > LEG) { q = [HOME[i][0] + f0 * LEG / n0, HOME[i][1] + z0 * LEG / n0]; p.pin = [bx + q[0] * sn - q[1] * cs, by + q[0] * cs + q[1] * sn]; if (p.u < 1) p.at = [...q] }
      p.up = lift
      return [...q, lift]
    })
    s.ph = (beat - .5) * TAU + Math.PI / 2
    s.over += (0 - s.over) * ease(dt, 9); s.sway += (0 - s.sway) * ease(dt, 14)
    loose = false; leadX = leadY = 0; still = 0; since = 0; pivot = false
  }
  // slowing to a walk: paws in the air come down softly, the others stay where they are
  function unbound() {
    for (const p of paw) if (p.u < 1) { p.h0 = p.up; p.u = 0; p.lead = 0; p.from = [...p.pin]; p.time = .12 }
    lastPair = -1
  }

  // after three quick changes of direction he wonders what that was about. he never stops chasing for it:
  // only once the pointer rests and he has caught up does he look at you and tilt his head,
  // and the moment the pointer moves again he is off
  function wonder(dt, tapping) {
    puzzled = Math.max(0, puzzled - dt)
    for (let i = flips.length; i--;) if ((flips[i] += dt) > 1.6) flips.splice(i, 1)
    if (trailX === null) { trailX = mouse[0]; trailY = mouse[1] }
    const dx = mouse[0] - trailX, dy = mouse[1] - trailY, n = Math.hypot(dx, dy), rope = 1.1 * unit
    if (n > rope) {
      const d = [dx / n, dy / n]
      if (went && d[0] * went[0] + d[1] * went[1] < -.35) flips.push(0)
      went = d; trailX = mouse[0] - d[0] * rope; trailY = mouse[1] - d[1] * rope
    }
    if (!circling && (!o.grounded || Math.hypot(vx, vy) < 1.2)) dazed = Math.max(0, dazed - dt)       // grounded, he may still be on his way
    if (flips.length >= 3 && flips[flips.length - 1] === 0) dazed = 2.2        // counted from the last flick, however many there were
    // a hand is never perfectly still: slow drifting is fine, a real move is not
    if (o.puzzled && dazed && !puzzled && !circling && !(Math.cos(yaw) < -.15 && roomBehind()) && haste < 3 && Math.hypot(vx, vy) < 1.2 && s.run < .5) {
      // facing away he turns round to you first. he decides that once, and stays that way until the pointer really moves
      const away = Math.cos(yaw) < .1
      if (away) toYou = yaw + turn(yaw, (Math.sign(turn(0, yaw)) || -1) * 1.2)     // side-on, so the dot above him is not on his face
      puzzled = away ? 1.8 : 1.1; dazed = flips.length = 0; side = Math.sign(Math.sin(yaw)) || 1; stare = [...mouse]
    }
    if (tapping || sitting || haste > 7 || Math.hypot(mouse[0] - stare[0], mouse[1] - stare[1]) > .6 * unit) { puzzled = 0; toYou = null }
    if (tapping || sitting) dazed = flips.length = 0
    s.puzzle += ((puzzled > 0 ? 1 : 0) - s.puzzle) * ease(dt, 20)
    s.cock = spring(cockQ, puzzled > 0 && puzzled < 1.04 ? side * .42 : 0, 19, .6, Math.min(dt, .02))
  }

  function step(dt) {
    s.t += dt
    // the wag keeps its own clock, so changing its pace never makes the tail race
    s.wag = (s.wag + dt * mix(mix(3.2, 6, s.move), 4.5, s.sit)) % TAU
    const tapping = s.paws.some(p => p.live), ran = s.run
    // how fast the pointer itself is going
    if (dt) {
      const m = lastMouse || mouse, go = Math.hypot(mouse[0] - m[0], (mouse[1] - m[1]) / SLANT) / unit / dt
      haste += (go - haste) * ease(dt, go > haste ? 30 : 8); lastMouse = [...mouse]
      mouseX += ((mouse[0] - m[0]) / unit / dt - mouseX) * ease(dt, 14); mouseY += ((mouse[1] - m[1]) / unit / dt - mouseY) * ease(dt, 14)
      retreat(dt, tapping); goRound(dt, tapping)
    }
    const wasX = x, wasY = y
    left = Math.min(left + dt, .06)
    for (; left >= 1 / 240; left -= 1 / 240) body(1 / 240, tapping)
    // his speed is the ground he really covered this frame, so it reads the same on every screen
    const goX = dt ? (x - wasX) / unit / dt : 0, goY = dt ? (y - wasY) / unit / dt : 0
    walkX += (goX - walkX) * ease(dt, 12); walkY += (goY - walkY) * ease(dt, 12)
    const speed = Math.max(Math.hypot(walkX, walkY / DEPTH), (o.grounded ? .95 : .6) * Math.hypot(goX, goY / DEPTH))

    const off = Math.hypot(mouse[0] - x, mouse[1] - y) / unit
    // resting means the pointer rests too: while he is still turning after it he does not sit down
    // (a trembling hand is fine: it only has to stay around the same spot)
    const moved = Math.hypot(mouse[0] - spot[0], mouse[1] - spot[1]) > .25 * unit
    if (moved) spot = [...mouse]
    const calmNow = speed < .15 && !moved, sideOn = Math.abs(turn(yaw, facing(mouse[0] - x, mouse[1] - y)))
    rest = calmNow || (circling && !moved) ? rest + dt : 0          // walking round to you does not put off sitting down
    const wasSitting = sitting
    quiet = moved || tapping ? 0 : quiet + dt
    if (grabbed) sitting = false
    if (nap) seat = [...bed]
    else if (sitting && Math.hypot(mouse[0] - seat[0], mouse[1] - seat[1]) > (off > 1.35 || sideOn > 1.7 ? .3 : .7) * unit) sitting = false
    else if (sitting && tapping && sideOn > 1.2) sitting = false          // too far round to reach: up he gets
    else if (!sitting && rest > SIT && !tapping && Math.abs(turn(yaw, showFace())) < .12 && Math.abs(spinQ[1]) < .4) { sitting = true; seat = [...mouse]; seatYaw = yaw }
    if (wasSitting && !sitting) rest = 0
    sleep(dt, tapping)
    satFor = sitting && !nap ? satFor + dt : 0

    // he leaves a run slower than he enters it
    s.move += ((speed > .3 ? 1 : 0) - s.move) * ease(dt, speed > .3 ? 22 : 11)
    s.brisk += (smooth(2, 7, speed) - s.brisk) * ease(dt, 10)
    // he either walks or runs. he starts running faster than he stops, so he never dithers in between
    // and a short slow moment does not end a run: he lopes through it, unless he is really stopping
    // up and down the screen, running is decided by how fast it looks, so the state, the tongue and his legs always agree
    const shown = Math.hypot(walkX, walkY), upDown = s.headOn
    slowFor = speed < mix(RUN.stopSide, 6.8, upDown) || shown < RUN.stop * upDown ? slowFor + dt : 0
    // a short spurt to catch up when he sets off is not a run yet, unless it is a real sprint
    fastFor = speed > mix(RUN.startSide, 8.5, upDown) && shown > RUN.start * upDown ? fastFor + dt : 0
    running = running ? slowFor < (speed < 2.2 ? .06 : .40) : (fastFor > .14 || speed > 17) && !(o.grounded && backing) && !(grip && grip[0] * vx + grip[1] * vy < 0)
    if (running) ranFor += dt
    s.run += ((running ? 1 : 0) - s.run) * ease(dt, running ? 24 : 14)
    s.sit += ((sitting && !nap ? 1 : 0) - s.sit) * ease(dt, sitting && !nap ? 8 : nap ? 14 : 18)
    if (!o.grounded && ran < .3 && s.run >= .3) s.ph = -.3                // every run starts with a push into a long stretch
    if (!o.grounded) s.ph = (s.ph + dt * clamp(12 + speed * .5, 12, 25) * (1 + 0.22 * (Math.min(s.split, 1.6) - .55) / 1.05) * smooth(.3, .6, s.run)) % TAU
    if (o.grounded) stretch = Math.max(...paw.map((p, i) => p.u === 1 ? Math.hypot(s.feet[i][0] - HOME[i][0], s.feet[i][1] - HOME[i][1]) : 0))
    const feetDone = () => { s.feet = uncross(s.feet); trot(dt) }
    if (!o.grounded) { walk(dt); feetDone(); gallop(dt, speed, goX, goY) }
    else { if (running) bound(dt); else { if (wasRunning) unbound(); walk(dt) } feetDone(); wasRunning = running }
    loosen(dt); wonder(dt, tapping)
    if (ran > .45 && s.run <= .45) { dipQ[1] += 2.6 * smooth(.1, .8, ranFor) * (1 - s.haul); ranFor = 0 }          // he lands, and his legs take the weight

    // panting: when he runs, and now and then while he sits
    const loop = satFor % 6, happy = satFor > 0 && loop > 1.4 && loop < 4.6
    // running warms him up. his tongue comes out once he is warm and stays out for a while after he slows down
    warm = clamp(warm + (running ? dt / PANT.after : -dt / PANT.lasts), 0, 1)
    tongue = tongue ? warm > 0 : warm >= 1
    s.pant += ((happy || tongue ? 1 : s.yawn) - s.pant) * ease(dt, happy || tongue ? 7 : s.yawn > .1 ? 16 : 9)
    s.huff = (s.huff + dt * mix(14, 20, s.run)) % TAU
    const b = s.t % 4.1, wink = b < .16 ? Math.sin(b / .16 * Math.PI) : 0
    s.blink = Math.max(s.doze, s.yawn, nap === 3 ? smooth(2.93, 3.01, wakeFor) * (1 - smooth(3.35, 3.45, wakeFor)) : 0, wink, happy ? smooth(2.7, 2.8, loop) * (1 - smooth(3.6, 3.7, loop)) : 0)

    // his head leads the turn, and at rest he watches the dot
    const toDot = facing(mouse[0] - x, mouse[1] - y)
    const seen = nap === 3 ? clamp(turn(yaw, 0), -.4, .4) * (1 - s.bow) : nap === 2 ? clamp(turn(yaw, 0), -.5, .5) : nap ? clamp(spinQ[1] * .09, -.6, .6) : puzzled > 0 ? clamp(turn(yaw, 0), -1.15, 1.15) : toYou !== null ? clamp(turn(yaw, 0), -.8, .8) : sitting ? clamp(turn(yaw, toDot), -1.1, 1.1) * .62 : circling ? clamp(turn(yaw, toDot), -.9, .9) * .7 : clamp(turn(yaw, heading), -.9, .9) * .8
    const tilt = clamp((y - 1.2 * unit - mouse[1]) / (3 * unit), -.30, .3) * (1 - s.move) * (nap ? 0 : 1) - s.crouch * 1.6
    s.look[0] += (seen - s.look[0]) * ease(dt, puzzled > 0 ? 13 : 24)
    s.look[1] += (tilt - s.look[1]) * ease(dt, 8)

    s.haul += ((grabbed ? 1 : 0) - s.haul) * ease(dt, grabbed ? 18 : 9)
    s.split += (mix(mix(.55, 1.60, o.grounded ? 0 : s.headOn), Math.PI, o.grounded ? 0 : s.haul) - s.split) * ease(dt, s.run < .1 ? 60 : grabbed ? 20 : 7)
    s.headOn = nap ? 0 : smooth(.55, .95, Math.abs(Math.cos(yaw)))
    const cam = camera(yaw), both = s.paws[0].live && s.paws[1].live ? 1 : 0
    let aimed = 0, far = 0
    s.paws.forEach((p, i) => {
      if (!p.live) return
      p.age += dt
      const at = pawTarget(cam, i, both), k = p.age < dt * 1.5 ? 1 : ease(dt, 25)
      p.at = p.at.map((v, j) => mix(v, at[j], k))
      const lift = both ? .11 : .08
      if (p.held || p.age < lift + .20) { aimed = p.age < lift ? -1 : 1; far = Math.max(far, Math.hypot(p.at[0] - mix(.27, .19, s.sit), p.at[1] - .62, p.at[2])) }
      if (p.held || p.age < lift + .20) { p.on += (1 - p.on) * ease(dt, 45); p.hit = smooth(lift, lift + .07, p.age) }
      else { p.on -= dt / .16; if (p.on <= 0) Object.assign(p, { on: 0, hit: 0, live: false }) }
    })

    // his body draws back, drops into the tap, and settles. it only leans as far as it has to
    if (far) s.lunge += (mix(.45, 1, smooth(.60, .95, far)) - s.lunge) * ease(dt, 30)
    for (let k = Math.max(1, Math.round(dt * 240)), i = 0; i < k; i++) s.tap = clamp(spring(tapQ, aimed, aimed < 0 ? 38 : 34, .62, dt / k), -1.2, 1.2)

    const now = puzzled > 0 ? 'puzzled' : nap === 3 ? 'wake' : asleep > 0 ? 'sleep' : s.run > .5 ? 'run' : s.move > .5 ? 'walk' : s.sit > .5 ? 'sit' : 'stand'
    if (now !== state) o.onState?.(state = now)
    return cam
  }

  function render(cam) {
    const scale = clamp((devicePixelRatio || 1) * 1.7 * quality, 1, 3.4)
    art.draw(pose(s), cam, s.blink, Math.max(s.sit, s.lie), Math.round(box * scale), unit * scale, s.doze, s.ball)
  }

  function frame(now) {
    raf = requestAnimationFrame(frame)
    const ms = now - last; last = now
    if (!mouse) return
    // if the machine struggles, draw a little softer instead of slower
    if (ms < 250) { slow += (ms - slow) * .05; if (slow > 26 && quality > .6) { quality -= .1; slow = 14 } }
    const cam = step(Math.min(.05, ms / 1000))
    canvas.style.transform = `translate3d(${(x - box / 2).toFixed(2)}px,${(y - feet).toFixed(2)}px,0)`
    if (asleep > 0 || zzz.on) {
      const at = [.30, 1.34, -.10 * s.curl], k = unit / 35.1, side = v => at[0] * v[0] + (at[1] - .8) * v[1] + at[2] * v[2]
      zzz.on = asleep > 0; zzz.show(asleep, x + side(cam.r) * unit + 4 * k, y - (.8 * Math.cos(PITCH) + side(cam.u)) * unit, k)
    }
    // half rate is plenty while he just sits there or sleeps
    if (now - drawn > ((s.sit > .98 || s.doze > .98) && !s.paws.some(p => p.live) ? 30 : 7)) { drawn = now; render(cam) }
  }

  const on = [['pointermove', onMove], ['pointermove', onChord], ['pointerdown', onDown], ['pointerup', onUp], ['pointercancel', onLeave], ['blur', onBlur], ['contextmenu', onMenu],
    ['dragstart', onDrag], ['dragover', onDrag], ['dragend', letGo], ['drop', letGo], ['dragleave', onDragOut]]
  for (const [n, f] of on) addEventListener(n, f, { capture: true, passive: n !== 'contextmenu' })
  canvas.addEventListener('webglcontextlost', stop)
  raf = requestAnimationFrame(t => { last = t; frame(t) })

  function stop() {
    cancelAnimationFrame(raf)
    for (const [n, f] of on) removeEventListener(n, f, { capture: true })
    canvas.removeEventListener('webglcontextlost', stop)
    canvas.remove(); zzz.el.remove(); style.remove(); art.free()
  }
  // for trying him out without the wait: stop.play('sit'), 'sleep' or 'wake', with the pointer at rest
  stop.play = what => {
    if (!mouse) return
    if (what === 'sit' && !sitting) { rest = Math.max(rest, FACE); spot = [...mouse] }
    if (what === 'sleep' && !nap) { spot = [...mouse]; if (!sitting) rest = Math.max(rest, FACE); quiet = o.sleepAfter || 0; soon = true }
    if (what === 'wake') {
      if (nap !== 2) { const k = Math.sign(turn(0, yaw)) || -1; sitting = true; seat = bed = [...mouse]; nap = 2; bedYaw = yaw; bedTurn = turn(yaw, k); yaw = bedYaw + bedTurn; spinQ[0] = hindQ[0] = yaw; s.curl = k; s.sit = 0 }
      napFor = 99; asleep = deep; s.lie = s.ball = s.doze = 1; nap = 3; wakeFor = -.7
    }
  }
  // stop.set({ topSpeed: 800 }) changes his top speed while he is running about
  stop.set = v => { Object.assign(o, v); LEGS.top = o.topSpeed / (72 / 2.05) }
  return stop
}

/* used by the pose sheet when checking the drawing by eye */
export const _internals = { pose, camera, painter, PITCH }
