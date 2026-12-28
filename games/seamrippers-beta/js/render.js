// The frame, from first light to finished picture. Renders at a chosen size up to 3840 x 2160.
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';
import { LU,LQ,MOV } from './lean.js';
// some phones cannot draw into the brighter kind of picture. They get the ordinary kind instead of a black screen
let HT=THREE.HalfFloatType;
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const HEAD='precision highp float;varying vec2 v;';
const T=()=>({value:null});
// a glow round every lamp and bulb, one draw for the lot
export function halos(list,k=1){ const n=list.length,p=new Float32Array(n*3),c=new Float32Array(n*3),z=new Float32Array(n); list.forEach((h,i)=>{p.set([h.p.x,h.p.y,h.p.z],i*3);const q=new THREE.Color(h.c);c.set([q.r,q.g,q.b],i*3);z[i]=h.r;}); const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('c',new THREE.BufferAttribute(c,3));g.setAttribute('z',new THREE.BufferAttribute(z,1)); const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,uniforms:{h:{value:1080},k:{value:k}},vertexShader:'attribute vec3 c;attribute float z;uniform float h;varying vec3 vc;varying float f;void main(){vec4 q=modelViewMatrix*vec4(position,1.);vc=c;float d=-q.z;f=smoothstep(.4,2.2,d)*exp(-d*.012);gl_Position=projectionMatrix*q;gl_PointSize=min(h*.7,z*h*projectionMatrix[1][1]*.5/max(d,.1));}',fragmentShader:'uniform float k;varying vec3 vc;varying float f;void main(){vec2 e=gl_PointCoord*2.-1.;float r=length(e);if(r>1.)discard;float a=pow(1.-r,2.6)*.55+pow(1.-r,9.)*.9;gl_FragColor=vec4(vc*a*f*k,1.);}'})); m.frustumCulled=false; m.renderOrder=7; return m; }
const IGN='float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';
const FILT=()=>({type:HT,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=i/b|0;}return r;};
const MV=12;
// one full-screen shader in several fixed versions. Whatever a quality level leaves out is not in the shader at all, so it costs nothing
class Fx{ constructor(fs,u,vs=VS){ this.fs=fs; this.uniforms=u; this.vs=vs; this.m={}; } get(d=''){ return this.m[d]||(this.m[d]=new THREE.ShaderMaterial({vertexShader:this.vs,fragmentShader:d.split(',').filter(Boolean).map(k=>'#define '+k+'\n').join('')+HEAD+this.fs,uniforms:this.uniforms,depthTest:false,depthWrite:false,blending:THREE.NoBlending})); } }
// Each frame is drawn a little smaller than the window and a fraction of a pixel off from the last one. The frames are then laid
// over each other, following whatever moved, into a full-size picture: smooth edges, quiet shadows and fine detail for a fraction of the work
export class Pipe{
  constructor(r){ this.r=r; { const g=r.getContext(); if(!g.getExtension('EXT_color_buffer_float')&&!g.getExtension('EXT_color_buffer_half_float'))HT=THREE.UnsignedByteType; } this.q=new THREE.Mesh(new THREE.BufferGeometry(),null); this.q.geometry.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)); this.q.geometry.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2)); this.q.frustumCulled=false; this.sc=new THREE.Scene(); this.sc.add(this.q); this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    this.opt={ao:1,bloom:1,dof:1,ssr:1,gi:1,vol:1,taa:1,sharp:1}; this.scale=1; this.n=0; this.movers=MOV; this.ins={}; this.outs={}; this.pic={sat:1,con:1,bri:1,sft:1,shp:.30,cv:0};
    const M=()=>({value:new THREE.Matrix4()}),V2=()=>({value:new THREE.Vector2()});
    const VP='uniform sampler2D d;uniform mat4 pi,pm;vec3 vp(vec2 u){vec4 p=pi*vec4(u*2.-1.,textureLod(d,u,0.).r*2.-1.,1.);return p.xyz/p.w;}float vz(vec2 u){float z=textureLod(d,u,0.).r*2.-1.;return (pi[2][2]*z+pi[3][2])/(pi[2][3]*z+pi[3][3]);}'+IGN;
    // shade in corners and, on quicker machines, light bounced from what is near
    this.fAO=new Fx(VP+`uniform sampler2D cl;uniform vec2 px;uniform float fr;
void main(){float z0=textureLod(d,v,0.).r;if(z0>.99999){gl_FragColor=vec4(0.,0.,0.,1.);return;}vec3 p=vp(v);vec3 a=vp(v+vec2(px.x,0.))-p,b=p-vp(v-vec2(px.x,0.)),c=vp(v+vec2(0.,px.y))-p,e=p-vp(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
 float R=1.15,sr=clamp(R*pm[1][1]*.5/-p.z,px.y*3.,.22),ph=ign(gl_FragCoord.xy+fr*5.588238)*6.2831,o=0.;vec2 as=vec2(pm[0][0]/pm[1][1],1.);
 for(int i=0;i<NS;i++){float k=(float(i)+.5)/float(NS),t=ph+float(i)*2.39996;vec3 q=vp(v+vec2(cos(t),sin(t))*as*sr*k)-p;float l=length(q);o+=max(0.,dot(n,q)/(l+.001)-.06)*smoothstep(R*1.6,0.,l);}
 float ao=clamp(1.-o/float(NS)*2.7,0.,1.);vec3 g=vec3(0.);
#ifdef GI
 float s2=clamp(6.*pm[1][1]*.5/-p.z,px.y*6.,.42),wo=0.;for(int i=0;i<10;i++){float k=(float(i)+.5)/10.,t=ph*1.7+float(i)*2.39996;vec2 u=v+vec2(cos(t),sin(t))*as*s2*k;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)continue;vec3 q=vp(u)-p;float l=length(q),w=max(0.,dot(n,q)/(l+.001)-.08)*smoothstep(9.,.4,l);wo+=w;g+=min(textureLod(cl,u,0.).rgb,vec3(5.))*w;}g*=.15;ao*=1.-min(.34,wo*.085);
#endif
 gl_FragColor=vec4(g,ao);}`,{d:T(),cl:T(),pi:M(),pm:M(),px:V2(),fr:{value:0}});
    this.fBl=new Fx(VP+`uniform sampler2D t;uniform vec2 px;void main(){float z=vz(v);vec4 s=textureLod(t,v,0.);float w=1.;for(int i=0;i<8;i++){float a=float(i)*.7854+.39;vec2 u=v+vec2(cos(a),sin(a))*px*(i%2==0?1.6:2.9);float k=exp(-abs(vz(u)-z)*5./(1.-z*.22));s+=textureLod(t,u,0.)*k;w+=k;}gl_FragColor=s/w;}`,{t:T(),d:T(),pi:M(),pm:M(),px:V2()});
    // reflections in wet or polished ground: walk each mirrored ray through the depth picture
    this.fSS=new Fx(VP+`uniform sampler2D t,f;uniform mat4 vm,iv;uniform float tm,wt,fr;
float hs(vec2 i){return fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}
void main(){ gl_FragColor=vec4(0.); float a=1.-textureLod(t,v,0.).a; if(a<.025)return; vec3 p=vp(v); if(p.z<-120.)return; vec3 e=normalize(p); vec2 w=(iv*vec4(p,1.)).xz; vec2 rp=vec2(n2(w*3.1+tm*wt)-.5,n2(w*3.1+31.-tm*wt)-.5)*mix(.010,mix(.10,.018,smoothstep(.4,.9,a)),wt);
 vec3 n=normalize((vm*vec4(rp.x,1.,rp.y,0.)).xyz),r=reflect(e,n); float fz=.05+.95*pow(1.-max(dot(-e,n),0.),4.2),s=.10-p.z*.012; vec3 q=p+n*.04+r*s*ign(gl_FragCoord.xy+fr*5.588238); float hit=0.,far=0.; vec2 u=v;
 for(int i=0;i<24;i++){ q+=r*s; s*=1.2; vec4 c=pm*vec4(q,1.); if(c.w<=0.){hit=0.;break;} u=c.xy/c.w*.5+.5; if(u.y<0.){hit=0.;break;} if(u.x<0.||u.x>1.||u.y>1.){hit=.8;u=clamp(u,vec2(.012),vec2(.988));far=1.;break;} if(textureLod(d,u,0.).r>.99999){hit=i>6?.85:0.;far=1.;continue;} float dz=vz(u)-q.z; if(dz>0.&&dz<s*2.2+.35){ vec3 b=q,aa=q-r*s/1.2; for(int j=0;j<4;j++){vec3 m=(aa+b)*.5;vec4 k=pm*vec4(m,1.);vec2 g=k.xy/k.w*.5+.5;if(vz(g)-m.z>0.)b=m;else aa=m;u=g;} hit=1.;far=0.;break; } hit=i>14?.6:0.; }
 if(hit<=0.)return; float bl=clamp(max(1.25-a*1.15,far),.25,1.); vec3 c=mix(textureLod(t,u,0.).rgb,textureLod(f,u,0.).rgb,bl); c*=min(1.,5./(max(c.r,max(c.g,c.b))+1e-3)); float al=hit*smoothstep(0.,.05,u.y)*clamp(a*(fz*1.7+.10),0.,.96)*mix(smoothstep(26.,3.,length(vp(u)-p)),1.,max(wt,far)); gl_FragColor=vec4(c*al,al); }`,{t:T(),d:T(),f:T(),pi:M(),pm:M(),vm:M(),iv:M(),tm:{value:0},wt:{value:1},fr:{value:0}});
    this.fGa=new Fx(`uniform sampler2D t,m;uniform vec2 px;void main(){float a0=1.-textureLod(m,v,0.).a;if(a0<.02){gl_FragColor=vec4(0.);return;}vec4 s=vec4(0.);float w=0.,R=mix(1.7,.75,smoothstep(.3,.95,a0));for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 u=v+vec2(cos(a),sin(a))*px*R*(i%2==0?1.2:2.4);float k=smoothstep(0.,.03,1.-textureLod(m,u,0.).a)+1e-4;s+=textureLod(t,u,0.)*k;w+=k;}gl_FragColor=(s+textureLod(t,v,0.))/(w+1.);}`,{t:T(),m:T(),px:V2()});
    // dusty air: march towards each pixel and ask the sun's shadow picture whether that bit of air is lit
    this.fVo=new Fx('\n#include <packing>\n'+VP+`uniform sampler2D sm;uniform mat4 iv,sx;uniform vec3 co,sd;uniform float tm,fr;
void main(){vec3 p=vp(v);float L=min(length(p),64.);vec3 wr=normalize((iv*vec4(p,0.)).xyz),o=iv[3].xyz;float j=ign(gl_FragCoord.xy+fr*5.588238),s=0.,a0=0.;
 for(int i=0;i<10;i++){float t=(float(i)+j)/10.;t=L*t*sqrt(t);vec3 w=o+wr*t;vec4 c=sx*vec4(w,1.);c.xyz/=c.w;float li=1.;if(c.x>0.&&c.y>0.&&c.x<1.&&c.y<1.&&c.z<1.)li=step(c.z-.0012,unpackRGBAToDepth(textureLod(sm,c.xy,0.)));float n=.72+.28*sin(w.x*.31+tm*.16+sin(w.z*.27-tm*.11)*1.7)*sin(w.y*.42-tm*.09+w.z*.13);s+=li*n*(t-a0);a0=t;}
 gl_FragColor=vec4(co*s*(.30+.85*pow(max(0.,dot(wr,sd)*.5+.5),5.)),1.);}`,{d:T(),sm:T(),pi:M(),pm:M(),iv:M(),sx:M(),co:{value:new THREE.Color()},sd:{value:new THREE.Vector3()},tm:{value:0},fr:{value:0}});
    this.fGb=new Fx(`uniform sampler2D t;uniform vec2 px;void main(){vec3 s=textureLod(t,v,0.).rgb*2.;for(int i=0;i<8;i++){float a=float(i)*.7854+.3;s+=textureLod(t,v+vec2(cos(a),sin(a))*px*(i%2==0?1.5:3.2),0.).rgb;}gl_FragColor=vec4(s*.1,1.);}`,{t:T(),px:V2()});
    // light streaming past things that stand in front of the sun or a bright window
    this.fRa=new Fx(IGN+`uniform sampler2D f;uniform vec2 s;uniform float k,as,fr;void main(){vec2 d=(s-v)*.05;vec2 u=v+d*ign(gl_FragCoord.xy+fr*5.588238);vec3 c=vec3(0.);float w=1.,t=0.;for(int i=0;i<17;i++){vec3 q=textureLod(f,clamp(u,vec2(.002),vec2(.998)),0.).rgb;c+=min(q*smoothstep(.75,2.2,max(q.r,max(q.g,q.b))),vec3(3.))*w;t+=w;u+=d;w*=.925;}vec2 e=(v-s)*vec2(as,1.);gl_FragColor=vec4(c/t*k*smoothstep(1.5,.1,length(e)),1.);}`,{f:T(),s:V2(),k:{value:0},as:{value:1.7},fr:{value:0}});
    // put the layers together, still at the drawing size
    this.fCo=new Fx(`uniform sampler2D t,a,r,o,q;void main(){vec4 c=textureLod(t,v,0.);
#ifdef SSR
 if(c.a<.98){vec4 s=textureLod(r,v,0.);c.rgb=c.rgb*(1.-s.a)+s.rgb;}
#endif
#ifdef AO
 vec4 g=textureLod(a,v,0.);c.rgb*=mix(1.,g.a,c.a>1.99?.35:.92);
 #ifdef GI
 c.rgb+=g.rgb*(c.rgb/(max(c.r,max(c.g,c.b))+.30))*.95;
 #endif
#endif
#ifdef VOL
 c.rgb+=textureLod(o,v,0.).rgb;
#endif
#ifdef RAY
 c.rgb+=textureLod(q,v,0.).rgb;
#endif
 gl_FragColor=c;}`,{t:T(),a:T(),r:T(),o:T(),q:T()});
    // lay this frame over the ones before it
    this.fTA=new Fx(`uniform sampler2D c,d,h;uniform vec2 iz,oz,jt;uniform mat4 M[${MV}];uniform float rs,sf;
vec3 tm(vec3 x){x=max(x,vec3(0.));return x/(1.+max(x.r,max(x.g,x.b)));}
void main(){vec2 q=v*iz+jt;ivec2 b=ivec2(floor(q)),mx=ivec2(iz)-1;vec2 f=q-vec2(b)-.5;vec3 s=vec3(0.),m1=vec3(0.),m2=vec3(0.),lo=vec3(9.),hi=vec3(0.);float w=0.,bw=0.,wn=0.,az=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
#ifdef CROSS
  if(x!=0&&y!=0)continue;
#endif
  vec4 e=texelFetch(c,clamp(b+ivec2(x,y),ivec2(0),mx),0);vec3 k=tm(e.rgb);vec2 g=vec2(x,y)-f;float a=exp(-sf*dot(g,g));s+=k*a;w+=a;m1+=k;m2+=k*k;wn+=1.;lo=min(lo,k);hi=max(hi,k);if(x==0&&y==0){bw=a;az=e.a;}}
 vec3 cur=s/w;
#ifdef STILL
 gl_FragColor=vec4(cur,.0625);
#else
 #ifdef CROSS
 float z=texelFetch(d,clamp(b,ivec2(0),mx),0).r,al=az;
 #else
 float z=1.;ivec2 zb=b;
 for(int i=0;i<5;i++){ivec2 o=i==0?ivec2(0):i==1?ivec2(-1,-1):i==2?ivec2(1,-1):i==3?ivec2(-1,1):ivec2(1,1);ivec2 n=clamp(b+o,ivec2(0),mx);float e=texelFetch(d,n,0).r;if(e<z){z=e;zb=n;}}
 float al=texelFetch(c,zb,0).a;
 #endif
 int id=al>1.99?min(int(floor(al+.01))-1,${MV-1}):0;
 vec4 pc=M[id]*vec4(v*2.-1.,z*2.-1.,1.);vec2 u=pc.xy/pc.w*.5+.5;vec2 mo=(u-v)*oz;
 if(rs>.5||u.x<0.||u.y<0.||u.x>1.||u.y>1.||pc.w<=0.){gl_FragColor=vec4(cur,.0625);return;}
 #ifdef CROSS
 vec4 H=textureLod(h,u,0.);float hn=H.a;vec3 hc=H.rgb;
 #else
 // a sharp reading of the old picture (nine samples folded into five)
 vec2 sp=u*oz,t1=floor(sp-.5)+.5,ff=sp-t1,w0=ff*(-.5+ff*(1.-.5*ff)),w1=1.+ff*ff*(-2.5+1.5*ff),w2=ff*(.5+ff*(2.-1.5*ff)),w3=ff*ff*(-.5+.5*ff),w12=w1+w2,t0=(t1-1.)/oz,t3=(t1+2.)/oz,t12=(t1+w2/w12)/oz;
 vec4 H=textureLod(h,vec2(t12.x,t12.y),0.);float hn=H.a,c0=w12.x*w12.y,cx=w0.x*w12.y,cX=w3.x*w12.y,cy=w12.x*w0.y,cY=w12.x*w3.y;vec3 hc=(H.rgb*c0+textureLod(h,vec2(t0.x,t12.y),0.).rgb*cx+textureLod(h,vec2(t3.x,t12.y),0.).rgb*cX+textureLod(h,vec2(t12.x,t0.y),0.).rgb*cy+textureLod(h,vec2(t12.x,t3.y),0.).rgb*cY)/(c0+cx+cX+cy+cY);
 #endif
 m1/=wn;vec3 sg=sqrt(max(m2/wn-m1*m1,vec3(0.)));float mv=length(mo);float gm=mix(1.6,1.0,smoothstep(.5,12.,mv));vec3 A=max(lo,m1-sg*gm)-.002,B=min(hi,m1+sg*gm)+.002;
 vec3 cc=clamp(hc,A,B);float out1=length(cc-hc);
 float N=min(hn*16.,15.)*(1.-smoothstep(.05,.35,out1)*.75);float cf=clamp(bw*1.05,.12,1.);if(id>0)N=min(N,5.);float k=max(cf/(N*cf+1.),mix(.055,.13,smoothstep(1.,24.,mv))*cf);if(id==0&&al>1.02&&al<1.99)k=max(k,.5);
 gl_FragColor=vec4(mix(cc,cur,k),min((N+1.)*.0625,1.));
#endif
 }`,{c:T(),d:T(),h:T(),iz:V2(),oz:V2(),jt:V2(),rs:{value:1},sf:{value:2},M:{value:Array.from({length:MV},()=>new THREE.Matrix4())}});
    this.fDn=new Fx(`uniform sampler2D t;uniform vec2 px;
#ifdef DEC
vec3 g(vec2 u){vec3 c=textureLod(t,u,0.).rgb;return min(c/(1.001-min(max(c.r,max(c.g,c.b)),1.)),vec3(24.));}
#else
vec3 g(vec2 u){return min(textureLod(t,u,0.).rgb,vec3(24.));}
#endif
void main(){vec3 a=g(v+px*vec2(-1.,-1.)),b=g(v+px*vec2(1.,-1.)),c=g(v+px*vec2(-1.,1.)),e=g(v+px*vec2(1.,1.));
#ifdef FIRST
 vec4 w=1./(1.+vec4(max(a.r,max(a.g,a.b)),max(b.r,max(b.g,b.b)),max(c.r,max(c.g,c.b)),max(e.r,max(e.g,e.b))));gl_FragColor=vec4((a*w.x+b*w.y+c*w.z+e*w.w)/dot(w,vec4(1.)),1.);
#else
 gl_FragColor=vec4((a+b+c+e)*.25,1.);
#endif
 }`,{t:T(),px:V2()});
    this.fUp=new Fx(`uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 s=(textureLod(t,v+px*vec2(-.75,-.75),0.).rgb+textureLod(t,v+px*vec2(.75,-.75),0.).rgb+textureLod(t,v+px*vec2(-.75,.75),0.).rgb+textureLod(t,v+px*vec2(.75,.75),0.).rgb)*.25;gl_FragColor=vec4(mix(textureLod(b,v,0.).rgb,s,k),1.);}`,{t:T(),b:T(),px:V2(),k:{value:.62}});
    // how bright the picture is, remembered from frame to frame, so the view settles like an eye does
    this.fLu=new Fx(`uniform sampler2D t,o;uniform float k;void main(){float s=0.,w=0.;for(int y=0;y<6;y++)for(int x=0;x<8;x++){vec2 u=(vec2(float(x),float(y))+.5)/vec2(8.,6.);vec2 e=u-vec2(.5,.45);float q=exp(-dot(e,e)*3.);vec3 c=textureLod(t,u,0.).rgb;
#ifdef DEC
c=c/(1.001-min(max(c.r,max(c.g,c.b)),1.));
#endif
s+=log(dot(min(c,vec3(8.)),vec3(.3,.59,.11))+.004)*q;w+=q;}float l=exp(s/w);float p=textureLod(o,vec2(.5),0.).r;gl_FragColor=vec4(p>0.?mix(p,l,k):l,0.,0.,1.);}`,{t:T(),o:T(),k:{value:1}}); this.lu=[0,1].map(()=>new THREE.WebGLRenderTarget(1,1,{type:HT,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false})); this.li=0;
    // the film curve and every colour choice of a place, worked out once into a small cube of colours and looked up from then on
    this.fLT=new Fx(`uniform float z,uSat,uCon,uBri;uniform int uCv;uniform vec3 gr,shd,hil;
vec3 film(vec3 x){const mat3 I=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=I*(x*1.86);vec3 a=x*(x+.0245786)-.000090537,b=x*(.983729*x+.4329510)+.238081;return clamp(O*(a/b),0.,1.);}
// colour vision: move what is lost between two colours into brightness and into the colours that are still seen
vec3 cvd(vec3 c){if(uCv==0)return c;vec3 l=mat3(17.8824,3.45565,.0299566,43.5161,27.1554,.184309,4.11935,3.86714,1.46709)*c;vec3 q=uCv==1?vec3(2.02344*l.y-2.52581*l.z,l.y,l.z):uCv==2?vec3(l.x,.494207*l.x+1.24827*l.z,l.z):vec3(l.x,l.y,-.395913*l.x+.801109*l.y);vec3 e=c-mat3(.0809444479,-.0102485335,-.000365296938,-.130504409,.0540193266,-.00412161469,.116721066,-.113614708,.693511405)*q;return clamp(uCv==3?c+vec3(e.b*.7+e.r,e.g+e.b*.7,0.):c+vec3(0.,e.r*.7+e.g,e.r*.7+e.b),0.,1.);}
void main(){vec3 e=vec3((gl_FragCoord.xy-.5)/31.,z);e*=e;vec3 c=e/(1.0035-e);c=pow(film(c),vec3(1./2.2));float lm=dot(c,vec3(.299,.587,.114));{float hi=max(c.r,max(c.g,c.b)),s0=(hi-min(c.r,min(c.g,c.b)))/(hi+.001);c=mix(vec3(lm),c,(1.20-.26*s0)*uSat);}c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.36);c*=mix(shd,hil,smoothstep(.04,.72,dot(c,vec3(.3,.59,.11))));c*=gr;c=(c-.45)*uCon+.45;c=pow(clamp(c,0.,1.),vec3(uBri));gl_FragColor=vec4(cvd(c),1.);}`,{z:{value:0},uSat:{value:1},uCon:{value:1},uBri:{value:1},uCv:{value:0},gr:{value:new THREE.Vector3(1,1,1)},shd:{value:new THREE.Vector3(1,1,1)},hil:{value:new THREE.Vector3(1,1,1)}}); this.luts=new Map();
    this.fFin=new Fx(`varying float vx;uniform sampler2D t,b,f1,d;uniform highp sampler3D lut;uniform float useD,tm,foc,rng,vig,flash,wash,mb,shp;uniform vec2 rs;uniform mat4 pi,rp;`+IGN+`
vec3 g(vec2 u){return textureLod(t,u,0.).rgb;}
float vz(vec2 u){float z=textureLod(d,u,0.).r*2.-1.;return -(pi[2][2]*z+pi[3][2])/(pi[2][3]*z+pi[3][3]);}
void main(){vec2 ce=v-.5;vec3 c=g(v);
#ifdef CA
 vec2 ca=ce*dot(ce,ce)*.0042;c=vec3(g(v+ca).r,c.g,g(v-ca).b);
#endif
#ifdef SHARP
 {vec3 a1=g(v+vec2(rs.x,0.)),a2=g(v-vec2(rs.x,0.)),a3=g(v+vec2(0.,rs.y)),a4=g(v-vec2(0.,rs.y));vec3 lo=min(c,min(min(a1,a2),min(a3,a4))),hi=max(c,max(max(a1,a2),max(a3,a4)));c=clamp(c+(c-(a1+a2+a3+a4)*.25)*shp,lo-(hi-lo)*.12,hi+(hi-lo)*.12);}
#endif
#if defined(MB)||defined(DOF)||defined(DOFL)
 float z=vz(v);
#endif
#ifdef MB
 {float dz=textureLod(d,v,0.).r;vec4 pp=rp*vec4(v*2.-1.,dz*2.-1.,1.);vec2 ve=(v-(pp.xy/pp.w*.5+.5))*mb*smoothstep(.25,1.1,abs(z-foc));float vl=length(ve);if(vl>.0006){ve*=min(1.,.035/vl);float j=ign(gl_FragCoord.xy+tm)-.5;vec3 s=c;float w=1.;for(int i=1;i<8;i++){vec2 u=v+ve*((float(i)+j)/7.-.5);float kk=smoothstep(.2,.9,abs(vz(u)-foc));s+=g(u)*kk;w+=kk;}c=s/w;}}
#endif
 c=max(c,vec3(0.));c/=1.001-min(max(c.r,max(c.g,c.b)),1.);
#if defined(DOF)||defined(DOFL)
 {float co=max(clamp((z-foc-rng)/(rng*3.),0.,1.)*useD,clamp((foc*.55-z)/(foc*.4),0.,1.)*useD*.7);
 #ifdef DOF
 if(co>.01){float a0=ign(gl_FragCoord.xy)*6.283;vec3 s=vec3(0.);float w=0.,R=co*.0085;for(int i=0;i<18;i++){float r=sqrt((float(i)+.5)/18.),a=a0+float(i)*2.39996;vec2 u=v+vec2(cos(a)*rs.x/rs.y,sin(a))*r*R;vec3 q=textureLod(f1,u,0.).rgb;float z2=vz(u),k=(z2<foc+rng*.6&&z>z2+1.)?.06:1.;k*=1.+min(max(q.r,max(q.g,q.b)),6.)*.8;s+=q*k;w+=k;}c=mix(c,s/w,smoothstep(.02,.3,co));}
 #else
 c=mix(c,textureLod(f1,v,0.).rgb,min(co*1.1,.85));
 #endif
 }
#endif
#ifdef BLOOM
 vec3 bl=textureLod(b,v,0.).rgb;c=mix(c,bl,.018)+max(bl-1.25,0.)*.12;
#endif
 float vg=dot(ce*vec2(1.05,1.),ce*vec2(1.05,1.));c*=vx*(1.-vig*smoothstep(.16,.78,vg*1.6));c=texture(lut,sqrt(c/(c+1.0035))*.96875+.015625).rgb;
 c=mix(c,vec3(1.),flash);c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.05,1.,.92),wash);c+=(ign(gl_FragCoord.xy+tm)-.5)*.0075;gl_FragColor=vec4(c,1.);}`,{t:T(),b:T(),f1:T(),d:T(),lut:T(),lu:T(),ex:{value:1},lt:{value:0},useD:{value:0},tm:{value:0},foc:{value:7},rng:{value:12},vig:{value:.24},flash:{value:0},wash:{value:0},mb:{value:0},shp:{value:.5},rs:V2(),pi:M(),rp:M()},'varying vec2 v;varying float vx;uniform sampler2D lu;uniform float ex,lt;void main(){v=uv;vx=ex;if(lt>0.){float la=max(textureLod(lu,vec2(.5),0.).r*ex,.004);vx*=clamp(pow(lt/la,.22),.80,1.30);}gl_Position=vec4(position.xy,0.,1.);}'); }
  rt(w,h,o){ return new THREE.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),{...FILT(),...o}); }
  // the pictures drawn into at the drawing size, and the ones kept at the size of the window
  inn(w,h){ const k=w+'x'+h; let s=this.ins[k]; if(!s){ const ks=Object.keys(this.ins); while(ks.length>1)this.free(this.ins,ks.shift()); /* a full 4K set is over 100 MB: keep this size and the last one, not six */ s=this.ins[k]={w,h,main:this.rt(w,h,{depthBuffer:true})}; s.main.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType); } return s; }
  out(rect){ const k=rect.join(','); let s=this.outs[k]; if(!s){ const [,,w,h]=rect; s=this.outs[k]={w,h,hs:[this.rt(w,h),this.rt(w,h)],i:0,dn:[],up:[],pv:new THREE.Matrix4(),pm:new Map(),pos:new THREE.Vector3(),dir:new THREE.Vector3(),n:0}; let x=w,y=h; for(let i=0;i<6;i++){x>>=1;y>>=1;s.dn.push(this.rt(x,y));if(i<5)s.up.push(this.rt(x,y));} } return s; }
  targets(w,h){ return this.inn(w,h); }
  free(o,k){ const f=v=>{ if(Array.isArray(v))v.forEach(f); else if(v?.isWebGLRenderTarget){v.depthTexture?.dispose();v.dispose();} }; for(const q in o[k])f(o[k][q]); delete o[k]; }
  reset(all=1){ for(const k in this.ins)this.free(this.ins,k); if(all)for(const k in this.outs)this.free(this.outs,k); }
  pass(m,t){ this.q.material=m; this.r.setRenderTarget(t); this.r.render(this.sc,this.cam); }
  grade(o){ const p=this.pic,t=o.tone||[[1,1,1],[1,1,1]],g=o.grade||[1,1,1],k=[p.sat*.98,p.con*1.07,p.bri,p.cv,...g,...t[0],...t[1]].map(x=>(+x).toFixed(3)).join(); let l=this.luts.get(k); if(l)return l.texture; if(this.luts.size>7){const [a,b]=this.luts.entries().next().value;b.dispose();this.luts.delete(a);} l=new THREE.WebGL3DRenderTarget(32,32,32,{type:HT,depthBuffer:false}); l.texture.minFilter=l.texture.magFilter=THREE.LinearFilter; l.texture.wrapR=THREE.ClampToEdgeWrapping; const u=this.fLT.uniforms; u.uSat.value=p.sat*.98;u.uCon.value=p.con*1.07;u.uBri.value=p.bri;u.uCv.value=p.cv;u.gr.value.fromArray(g);u.shd.value.fromArray(t[0]);u.hil.value.fromArray(t[1]); this.q.material=this.fLT.get(); for(let i=0;i<32;i++){u.z.value=i/31;this.r.setRenderTarget(l,i);this.r.render(this.sc,this.cam);} this.luts.set(k,l); return l.texture; }
  // rect: destination in canvas pixels [x,y,w,h]
  render(scene,cam,rect,o={}){ const r=this.r,O=this.opt,[x,y,W,H]=rect,X=this.out(rect),k=Math.min(1,this.scale),w=Math.max(64,Math.round(W*k/2)*2),h=Math.max(64,Math.round(H*k/2)*2),s=this.inn(w,h),D=s.main.depthTexture; this.n=(this.n+1)%4096; X.at=this.all=(this.all||0)+1; /* a view nobody has drawn for a while, such as half a split screen, gives its pictures back */ if(this.all%64===0)for(const q in this.outs)if(this.all-this.outs[q].at>90)this.free(this.outs,q);
    // where the camera is, before the tiny shift of this frame
    const P=cam.projectionMatrix,Pc=P.clone(),Pi=cam.projectionMatrixInverse.clone(),VPm=new THREE.Matrix4().multiplyMatrices(P,cam.matrixWorldInverse); cam.updateMatrixWorld(); VPm.multiplyMatrices(P,cam.matrixWorldInverse); const dir=cam.getWorldDirection(new THREE.Vector3()); const cut=X.cam!==cam||X.sc!==scene||X.pos.distanceTo(cam.position)>3||X.dir.dot(dir)<.90||Math.abs((X.fov||cam.fov)-cam.fov)>9; const len=Math.ceil(8*(W/w)*(H/h)); const j=this.n%len+1,jx=O.taa?halton(j,2)-.5:0,jy=O.taa?halton(j,3)-.5:0; P.elements[8]-=2*jx/w; P.elements[9]-=2*jy/h; cam.projectionMatrixInverse.copy(P).invert(); const PI=cam.projectionMatrixInverse; LU.uFr.value=O.taa?this.n%16:0;
    r.setRenderTarget(s.main); if(this.seen!==scene){ this.seen=scene; r.__tex?.flush(); r.setRenderTarget(s.main); r.compile(scene,cam); scene.__sp=1; } r.clear(); r.render(scene,cam); const fr=LU.uFr.value,px=(u,a)=>u.px.value.set(1/a.width,1/a.height);
    // the layers: reflections, corner shade, dusty air, streaming light
    let def=[]; const small=X.dn[1]; const ssr=O.ssr&&(o.wet||o.mir!==0); if(ssr||O.gi&&O.ao||(o.sun&&O.bloom&&o.rays!==0&&O.rays!==0)){ if(!s.b0){s.b0=this.rt(w>>1,h>>1);s.b1=this.rt(w>>2,h>>2);} const u=this.fDn.uniforms; u.t.value=s.main.texture;px(u,s.main);this.pass(this.fDn.get('FIRST'),s.b0); u.t.value=s.b0.texture;px(u,s.b0);this.pass(this.fDn.get(),s.b1); }
    if(ssr){ if(!s.ss){s.ss=this.rt(w>>1,h>>1);s.s2=this.rt(w>>1,h>>1);} const u=this.fSS.uniforms; u.t.value=s.main.texture;u.d.value=D;u.f.value=s.b1.texture;u.pi.value.copy(PI);u.pm.value.copy(P);u.vm.value.copy(cam.matrixWorldInverse);u.iv.value.copy(cam.matrixWorld);u.tm.value=(o.t||0)%64;u.wt.value=o.wet?1:0;u.fr.value=fr; this.pass(this.fSS.get(),s.ss); const g=this.fGa.uniforms; g.m.value=s.main.texture;g.t.value=s.ss.texture;px(g,s.ss);this.pass(this.fGa.get(),s.s2); def.push('SSR'); this.fCo.uniforms.r.value=s.s2.texture; }
    if(O.ao){ if(!s.ao){s.ao=this.rt(w>>1,h>>1);s.a2=this.rt(w>>1,h>>1);} const u=this.fAO.uniforms; u.d.value=D;u.cl.value=s.b1?.texture||null;u.pi.value.copy(PI);u.pm.value.copy(P);px(u,s.ao);u.fr.value=fr; this.pass(this.fAO.get((O.ao>1?'NS 12':'NS 7')+(O.gi?',GI':'')),s.ao); const b=this.fBl.uniforms; b.d.value=D;b.pi.value.copy(PI);b.t.value=s.ao.texture;px(b,s.ao);this.pass(this.fBl.get(),s.a2); def.push('AO'); if(O.gi)def.push('GI'); this.fCo.uniforms.a.value=s.a2.texture; }
    if(O.vol&&o.vol&&o.light?.shadow.map){ if(!s.v1){s.v1=this.rt(w>>2,h>>2);s.v2=this.rt(w>>2,h>>2);} const u=this.fVo.uniforms; u.d.value=D;u.sm.value=o.light.shadow.map.texture;u.pi.value.copy(PI);u.iv.value.copy(cam.matrixWorld);u.sx.value.copy(o.light.shadow.matrix);u.sd.value.copy(o.sun);u.co.value.copy(o.light.color).multiplyScalar(o.light.intensity*o.vol*.0011);u.tm.value=(o.t||0)%600;u.fr.value=fr; this.pass(this.fVo.get(),s.v1); const g=this.fGb.uniforms; g.t.value=s.v1.texture;px(g,s.v1);this.pass(this.fGb.get(),s.v2); def.push('VOL'); this.fCo.uniforms.o.value=s.v2.texture; }
    if(o.sun&&O.bloom&&O.rays!==0&&o.rays!==0){ const q=o.sun.clone().multiplyScalar(300).add(cam.position).project(cam),al=dir.dot(o.sun); if(al>.12){ if(!s.ra)s.ra=this.rt(w>>2,h>>2); const u=this.fRa.uniforms; u.f.value=s.b1.texture;u.s.value.set(Math.max(-1,Math.min(2,q.x*.5+.5)),Math.max(-1,Math.min(2,q.y*.5+.5)));u.k.value=(o.rayK??.5)*Math.min(1,(al-.12)*2);u.as.value=W/H;u.fr.value=fr;this.pass(this.fRa.get(),s.ra); def.push('RAY'); this.fCo.uniforms.q.value=s.ra.texture; } }
    let src=s.main; if(def.length){ if(!s.co)s.co=this.rt(w,h,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}); this.fCo.uniforms.t.value=s.main.texture; this.pass(this.fCo.get(def.join()),s.co); src=s.co; }
    // lay it over the frames before
    { const u=this.fTA.uniforms,a=X.hs[X.i],b=X.hs[1-X.i],inv=VPm.clone().invert(); u.c.value=src.texture;u.d.value=D;u.h.value=a.texture;u.iz.value.set(w,h);u.oz.value.set(W,H);u.jt.value.set(jx,jy);u.rs.value=cut?1:0;u.sf.value=O.taa?3.:1.6; u.M.value[0].multiplyMatrices(X.pv,inv); for(let i=1;i<MV;i++){ const q=this.movers[i-1]; if(!q){u.M.value[i].copy(u.M.value[0]);continue;} const c=q.matrixWorld,p=X.pm.get(q); u.M.value[i].copy(X.pv); if(p&&!cut)u.M.value[i].multiply(p).multiply(new THREE.Matrix4().copy(c).invert()); u.M.value[i].multiply(inv); if(p)p.copy(c);else X.pm.set(q,c.clone()); } for(const q of X.pm.keys())if(!this.movers.includes(q))X.pm.delete(q); /* riders who have left are forgotten, or each would keep its whole level in memory */
      this.pass(this.fTA.get(O.taa?(O.taa>1?'':'CROSS'):'STILL'),b); X.i=1-X.i; const F=this.fFin.uniforms; F.rp.value.multiplyMatrices(X.pv,inv); X.pv.copy(VPm); X.cam=cam; X.sc=scene; X.pos.copy(cam.position); X.dir.copy(dir); X.fov=cam.fov;
      if(O.bloom){ const d=this.fDn.uniforms; let c=b; X.dn.forEach((t,i)=>{ d.t.value=c.texture;px(d,c);this.pass(this.fDn.get(i?'':'DEC,FIRST'),t);c=t; }); let up=X.dn[5]; const q=this.fUp.uniforms; for(let i=4;i>=0;i--){ q.t.value=up.texture;q.b.value=X.dn[i].texture;px(q,up);this.pass(this.fUp.get(),X.up[i]);up=X.up[i]; } }
      if(o.lt){ const l=this.fLu.uniforms,a=this.lu[this.li],c=this.lu[1-this.li]; l.t.value=(O.bloom?X.dn[4]:b).texture;l.o.value=a.texture;l.k.value=this.ls!==scene?1:.035;this.ls=scene;this.pass(this.fLu.get(O.bloom?'':'DEC'),c);this.li=1-this.li;F.lu.value=c.texture;F.lt.value=o.lt; } else F.lt.value=0;
      F.lut.value=this.grade(o); F.t.value=b.texture;F.b.value=X.up[0].texture;F.f1.value=X.dn[1].texture;F.d.value=D;F.ex.value=(o.ex||1)*(LQ.plain?.86:1);F.tm.value=this.n%64*5.3;F.foc.value=o.foc||7;F.rng.value=o.rng||14;F.useD.value=o.dof??.55;F.flash.value=(o.flash||0)*this.pic.sft;F.wash.value=o.wash||0;F.pi.value.copy(PI);F.rs.value.set(1/W,1/H);F.shp.value=this.pic.shp*(O.taa?3.4:1.2);F.mb.value=cut?0:(o.mb||0); }
    const fd=[]; if(O.hq)fd.push('CA'); if(O.sharp)fd.push('SHARP'); if(O.bloom){fd.push('BLOOM');if((o.dof??.55)>.001&&O.dof)fd.push(O.dof>1?'DOF':'DOFL');} if(o.mb&&O.mb)fd.push('MB');
    P.copy(Pc); cam.projectionMatrixInverse.copy(Pi); r.setRenderTarget(null); r.setViewport(x,y,W,H); r.setScissor(x,y,W,H); r.setScissorTest(true); this.q.material=this.fFin.get(fd.join()); r.render(this.sc,this.cam); r.setScissorTest(false); }
}
// sky dome for outdoor levels
export function skyDome(top,mid,low,o={}){ const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color(top)},b:{value:new THREE.Color(mid)},c:{value:new THREE.Color(low)},st:{value:o.stars||0},md:{value:new THREE.Vector3(...(o.moon||[0,1,0])).normalize()},mo:{value:o.moon?1:0},sn:{value:new THREE.Vector3(...(o.sun||[0,1,0])).normalize()},sk:{value:o.sunk||0},sc:{value:new THREE.Color(o.sunc||0xffffff)},cl:{value:o.cloud??.6},fl:{value:0},tm:{value:0},ek:{value:o.k||1}},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 a,b,c,md;uniform vec3 sn,sc;uniform float st,mo,cl,fl,tm,sk,ek;float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float f=0.,w=.5;for(int i=0;i<5;i++){f+=n(p)*w;p=p*2.07+vec3(.3,.1,.7);w*=.5;}return f;}
void main(){vec3 q=normalize(d);float y=q.y;vec3 k=mix(c,b,smoothstep(-.02,.20,y));k=mix(k,a,smoothstep(.10,.66,y));float ss=max(dot(q,sn),0.);
 k=mix(k,k*vec3(.86,.90,1.04),smoothstep(.3,-.6,dot(normalize(q.xz+1e-4),normalize(sn.xz+1e-4)))*.35*smoothstep(.5,.0,y));
 vec3 p=vec3(q.xz/(abs(y)+.13)*1.15+tm*.012,1.+tm*.004);float wp=n(p*.7)*.7;p+=wp;float f=fb(p),fd=fb(p*3.1+5.);f+=(fd-.5)*.20;float lo=mix(.60,.36,cl);float cc=smoothstep(lo,lo+.17,f)*smoothstep(.005,.12,y)*min(1.,cl*1.4);
 vec3 tl=vec3(sn.x,.0,sn.z)*.30;float f2=fb(p+tl)+(fb(p*3.1+5.+tl*2.)-.5)*.2,f3=fb(p+tl*2.2);float li=clamp(.60+(f-f2)*3.4+(f-f3)*1.4,.06,1.5);float ck=clamp(.26+dot(a,vec3(.34))*3.4,.30,1.);float th=smoothstep(lo+.05,lo+.42,f);
 vec3 dk=mix(a,b,.45)*mix(.60,.36,th)*vec3(.94,.97,1.06),lt=mix(vec3(dot(c,vec3(.34))),c,.5)*1.42+sc*(.14+.22*pow(ss,4.));vec3 cd=mix(dk,lt,smoothstep(.1,1.15,li));cd+=sc*sk*.30*pow(ss,6.)*(1.-th);cd*=ck;
 {vec2 w=q.xz/(abs(y)+.25);float ci=fb(vec3(w.x*.9+w.y*.4+tm*.01,w.y*3.4-w.x*1.1,3.));float hi=smoothstep(.50,.78,ci)*smoothstep(.10,.40,y)*(1.-cc)*.42*min(1.,.4+cl);k=mix(k,mix(k,lt*ck,.75),hi);}
 k=mix(k,cd,cc*.94);if(sk>0.){float sm=ss;k+=sc*sk*(pow(sm,1400.)*14.+pow(sm,90.)*.50+pow(sm,9.)*.20)*(1.-cc*.75);}else{k+=sc*(pow(ss,1800.)*6.+pow(ss,120.)*.16)*(1.-cc*.8)*step(.001,dot(a,vec3(1.)))*step(.10,dot(b,vec3(.34)));}
 if(st>0.){vec3 g=floor(q*170.);float s=h(g);vec3 fr=fract(q*170.)-.5;k+=st*step(.994,s)*smoothstep(.35,.0,length(fr))*(.5+s*2.)*(1.-cc)*smoothstep(.02,.3,y);}
 if(mo>0.){float m=dot(q,md);float disc=smoothstep(.9988,.9991,m);k=mix(k,vec3(3.2,3.3,3.5)*(.75+.4*n(q*60.)),disc);k+=vec3(.5,.6,.85)*pow(max(m,0.),220.)*.7;}k+=fl*vec3(.55,.62,.95)*(.35+f)*smoothstep(-.05,.3,y);gl_FragColor=vec4(k*ek,1.);}`}); const s=new THREE.Mesh(new THREE.SphereGeometry(420,48,32),m); s.frustumCulled=false; return s; }
// warm light, cool shade: how far the two pull apart depends on the sun and sky of the place
export function toneOf(sun,sky,k=1){ const n=(c,a)=>{const q=[c.r,c.g,c.b].map(v=>Math.pow(Math.max(v,.02),.45)),l=q[0]*.3+q[1]*.59+q[2]*.11;return q.map(v=>1+(v/l-1)*a);}; return [n(sky,.66*k),n(sun,.30*k)]; }
