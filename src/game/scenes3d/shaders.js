import * as THREE from 'three';

export const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
const V = 'varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const mat = (fragmentShader, uniforms = {}, o = {}) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: NOISE + fragmentShader, uniforms, ...o });

export const skyMat = (u) => mat(`varying vec3 vW;uniform float uT;uniform vec3 uMoon;
void main(){vec3 d=normalize(vW-cameraPosition);float y=d.y;
 vec3 c=mix(vec3(.40,.74,.68),vec3(.07,.40,.43),smoothstep(-.02,.2,y));c=mix(c,vec3(.02,.13,.20),smoothstep(.12,.46,y));c=mix(c,vec3(.012,.05,.10),smoothstep(.36,.8,y));
 float md=distance(d,uMoon);
 vec2 sp=d.xy/max(.2,-d.z)*46.;vec2 id=floor(sp);float s=h21(id);vec2 of=vec2(h21(id+3.),h21(id+7.))-.5;float st=smoothstep(.09,.0,length(fract(sp)-.5-of*.7))*step(.86,s)*(.55+.45*sin(uT*(1.+s*3.)+s*80.));
 c+=st*vec3(.8,1.,.95)*smoothstep(.12,.4,y);
 float m=smoothstep(.0535,.0520,md);vec2 mp=(d.xy-uMoon.xy)*22.;float cr=smoothstep(.42,.62,fbm(mp*1.7+4.));
 c=mix(c,mix(vec3(.98,1.,.94),vec3(.70,.88,.84),cr*.7),m);
 c+=vec3(.55,.95,.85)*(exp(-md*7.)*.42+exp(-md*22.)*.35)*(1.-m*.8);
 vec2 p=vec2(d.x*2.3,y*5.6)/(.55+max(y,0.)*.9);p.x+=uT*.010;vec2 q=vec2(fbm(p*1.2+uT*.012),fbm(p*1.2+5.2));
 float f=fbm(p*1.5+q*1.9);float cl=smoothstep(.45,.57,f);float lit=smoothstep(.02,.16,f-fbm(p*1.5+q*1.9+normalize(uMoon.xy-d.xy+1e-4)*.16));
 float near=exp(-md*2.4);
 vec3 cc=mix(vec3(.05,.24,.29),vec3(.20,.50,.50),lit);cc=mix(cc,vec3(.80,1.,.92),lit*near*.95);cc+=near*.12;
 c=mix(c,cc,cl*smoothstep(.0,.12,y)*.92*(1.-m*.35));
 gl_FragColor=vec4(c,1.);}`, u, { side: THREE.BackSide, depthWrite: false });

export const waterMat = (u) => mat(`varying vec3 vW;uniform float uT;uniform vec3 uMoon;
void main(){vec3 v=vW-cameraPosition;float d=length(v.xz);vec2 p=vW.xz;
 float n=fbm(vec2(p.x*.35,p.y*.09+uT*.10))+.6*fbm(vec2(p.x*.9-uT*.12,p.y*.22));
 vec3 c=mix(vec3(.03,.20,.24),vec3(.30,.66,.62),smoothstep(14.,150.,d));
 c+=vec3(.16,.34,.32)*smoothstep(.86,1.02,n);
 vec3 r=normalize(v);float col=exp(-pow((r.x/-r.z-uMoon.x/-uMoon.z)*9.,2.));
 float g=smoothstep(.98,1.12,n+col*.24);c+=vec3(.55,.85,.78)*g*col*.8*smoothstep(8.,40.,d);
 gl_FragColor=vec4(c,1.);}`, u);

export const fogMat = (u, seed, a, col = [0.52, 0.85, 0.8]) => mat(`varying vec2 vUv;uniform float uT;uniform float uS;uniform float uA;uniform vec3 uC;
void main(){vec2 p=vUv*vec2(5.,1.6);float f=fbm(p+vec2(uT*.03*(1.+uS*.2),uS*9.)+fbm(p*1.7-uT*.02)*.8);
 float e=smoothstep(0.,.35,vUv.y)*smoothstep(1.,.45,vUv.y)*smoothstep(0.,.12,vUv.x)*smoothstep(1.,.88,vUv.x);
 gl_FragColor=vec4(uC,smoothstep(.32,.85,f)*e*uA);}`, { ...u, uS: { value: seed }, uA: { value: a }, uC: { value: new THREE.Vector3(...col) } }, { transparent: true, depthWrite: false });

export const ridgeMat = (top, base, y0, y1) => mat(`varying vec3 vW;uniform vec3 a;uniform vec3 b;uniform vec2 y;
void main(){float k=smoothstep(y.x,y.y,vW.y+fbm(vW.xy*.35)*3.);float s=smoothstep(.45,.62,fbm(vec2(vW.x*.7+vW.y*.5,vW.y*.35)));gl_FragColor=vec4(mix(b,a,k)+s*k*vec3(.05,.12,.11),1.);}`,
{ a: { value: new THREE.Vector3(...top) }, b: { value: new THREE.Vector3(...base) }, y: { value: new THREE.Vector2(y0, y1) } });

export const fallMat = (u) => mat(`varying vec2 vUv;uniform float uT;void main(){float n=fbm(vec2(vUv.x*9.,vUv.y*2.2+uT*.55));float e=smoothstep(0.,.25,vUv.x)*smoothstep(1.,.75,vUv.x);gl_FragColor=vec4(mix(vec3(.45,.78,.75),vec3(.92,1.,.97),smoothstep(.4,.7,n)),e*(.5+.5*n));}`, u, { transparent: true, depthWrite: false });

// Пламя: языки поднимаются, рвутся и сужаются; цвет — ступенями, как у художника
export const flameMat = (u, seed) => mat(`varying vec2 vUv;uniform float uT;uniform float uS;uniform float uP;
void main(){vec2 p=vec2((vUv.x-.5)*2.,vUv.y);float t=uT*1.15+uS*13.;float y=p.y/(.80+.18*uP);
 float w1=fbm(vec2(p.x*.9+uS*3.,p.y*1.15-t*1.05)),w2=vn(vec2(p.x*2.6-uS,p.y*2.6-t*2.3));
 float x=p.x+((w1-.47)*1.7+(w2-.5)*.5)*pow(max(y,0.),1.25);
 float wd=.60*pow(max(0.,1.-y),.95)*(.55+.9*smoothstep(-.12,.24,y)*(1.-.25*y));
 float d=abs(x)/max(wd,.001);
 float lick=fbm(vec2(x*5.5+uS*7.,p.y*1.9-t*2.0));
 float f=1.-d-smoothstep(.25,.75,lick)*(.25+.55*y)*smoothstep(.15,.95,d);
 float a=smoothstep(.0,.05,f)*step(y,.995);
 float hot=f+(.30-y)*.30;
 vec3 c=mix(vec3(.80,.15,.03),vec3(.98,.36,.05),smoothstep(.04,.12,f));c=mix(c,vec3(1.,.62,.14),smoothstep(.26,.33,hot));c=mix(c,vec3(1.,.86,.42),smoothstep(.50,.58,hot));c=mix(c,vec3(1.,.98,.84),smoothstep(.76,.86,hot));
 gl_FragColor=vec4(c,a*smoothstep(0.,.06,vUv.y));}`, { ...u, uS: { value: seed } }, { transparent: true, depthWrite: false, side: THREE.DoubleSide });

// Трава и хвоя: гнутся ветром в вершинном шейдере, свет костра падает по расстоянию
export const grassMat = (u) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: u,
  vertexShader: `${NOISE} uniform float uT;uniform float uGust;attribute vec3 tint;varying float vY;varying vec3 vP;varying vec3 vC;
  void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vec4 b=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float k=uv.y*uv.y;
  float g=(vn(b.xz*1.3+vec2(uT*1.5,0.))-.35)*(1.+uGust*1.4);w.x-=k*(.05+.13*g+.03*sin(uT*4.+b.x*9.+b.z*5.));w.y-=k*abs(g)*.03;
  vY=uv.y;vP=w.xyz;vC=tint;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform vec3 uFire;uniform float uI;varying float vY;varying vec3 vP;varying vec3 vC;
  void main(){float d=distance(vP,uFire);float l=uI/(1.+d*d*1.5);vec3 c=vC*mix(.25,1.,vY);c+=vC*vec3(2.6,1.15,.35)*l*(.35+.65*vY)+vec3(.10,.24,.22)*vY*vY*.8;gl_FragColor=vec4(c,1.);}` });

export const pineMat = (u, map) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...u, map: { value: map } },
  vertexShader: `uniform float uT;uniform float uGust;varying vec2 vUv;varying float vH;varying float vD;void main(){vUv=uv;vec4 b=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);
  float s=sin(uT*1.3+b.y*1.7+b.x*3.)*.5+sin(uT*2.7+b.z*7.+b.y*4.)*.25;w.y+=s*uv.x*.07*(1.+uGust);w.x-=(.03+s*.05+uGust*.09)*(uv.x+max(b.y,0.)*.10);vH=b.y;vec4 v=viewMatrix*w;vD=-v.z;gl_Position=projectionMatrix*v;}`,
  fragmentShader: `uniform sampler2D map;uniform vec3 uFire;varying vec2 vUv;varying float vH;varying float vD;void main(){float a=texture2D(map,vUv).a;if(a<.45)discard;
  vec3 c=mix(vec3(.012,.055,.07),vec3(.05,.20,.20),smoothstep(.25,1.,vUv.x));c+=vec3(.12,.30,.28)*smoothstep(.62,1.,vUv.y)*.55;c=mix(c,vec3(.22,.55,.54),clamp((vD-7.)*.045,0.,.6));gl_FragColor=vec4(c,1.);}` });
