// The light model that every solid thing in the game is drawn with.
// The stock one reads the shadow picture sixteen times, the reflection picture six times and one roughness picture three times
// for every pixel, which is most of a small graphics chip's day. This one reads each thing once, lets the chip's own shadow
// filter do the softening, and keeps the look: a hard highlight, a soft room, warm sun and cool shade.
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';
const C=THREE.ShaderChunk;
// shared by every material, so one change reaches them all
export const LU={ uEc:{value:null}, uSn:{value:null}, uSf:{value:null}, uFr:{value:0}, uSk:{value:new THREE.Vector2(1/1024,1.7)}, uFk:{value:1/1024} };
// hq: the fuller version, for graphics cards. Changed only while a level loads
export const LQ={hq:0,plain:0};
// the plainest setting leaves off the coat of varnish and the cloth sheen: fewer kinds of shader to build, and a cheaper one for every pixel
for(const k of ['clearcoat','sheen']){ const d=Object.getOwnPropertyDescriptor(THREE.MeshPhysicalMaterial.prototype,k); Object.defineProperty(THREE.MeshPhysicalMaterial.prototype,k,{get:d.get,set(v){ d.set.call(this,LQ.plain?0:v); },configurable:true}); }
// things that move by themselves, so the frame can follow them: each has a number, written where its picture is
export const MOV=new Array(11).fill(null);
export const slot=o=>{ const i=MOV.indexOf(null); if(i<0)return 1; MOV[i]=o; return i+2; };
export const unslot=v=>{ if(v>1)MOV[v-2]=null; };

// ---- the shader pieces. LEAN is switched on per material, so nothing else in three.js is disturbed
const PARS=`
#ifdef LEAN
 uniform highp samplerCube uEc; uniform highp sampler2DShadow uSn,uSf; uniform float uFr,uFk; uniform vec2 uSk;
 float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
#endif
`;
C.lights_pars_begin=PARS+C.lights_pars_begin;

// how much of the sun gets here: a sharp picture near the player, and a wide one beyond it
C.shadowmap_pars_fragment+=`
#if defined(LEAN)&&defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
 float sunHere(){
  if(!receiveShadow)return 1.;
  vec3 c=vDirectionalShadowCoord[0].xyz; c.z+=directionalLightShadows[0].shadowBias; vec2 e=abs(c.xy-.5); float m=max(e.x,e.y),s=1.;
  if(m<.497&&c.z<1.){ float a=ign(gl_FragCoord.xy+uFr*5.588238)*6.2831853; vec2 q=vec2(cos(a),sin(a));
  #ifdef LEAN_HQ
   { float bs=0.,bn=0.; vec2 W=uSk.xx*24.; for(int i=0;i<8;i++){ float t=a+float(i)*2.39996,r=sqrt((float(i)+.5)/8.); float z=unpackRGBAToDepth(textureLod(directionalShadowMap[0],c.xy+vec2(cos(t),sin(t))*r*W,0.)); if(z<c.z-.0012*r){bs+=z;bn+=1.;} }
    if(bn>.5){ float pen=clamp((c.z-bs/bn)*.075,uSk.x*1.1,uSk.x*20.); s=0.; for(int i=0;i<9;i++){ float t=a*1.7+float(i)*2.39996,r=sqrt((float(i)+.5)/9.)*pen; s+=textureLod(uSn,vec3(c.xy+vec2(cos(t),sin(t))*r,c.z-.35*r),0.); } s*=.1111111; } }
  #else
   #ifdef LEAN_PLAIN
   s=textureLod(uSn,vec3(c.xy,c.z),0.);
  #else
   q*=uSk.x*uSk.y; vec2 p=vec2(-q.y,q.x)*.55; s=.25*(textureLod(uSn,vec3(c.xy+q,c.z),0.)+textureLod(uSn,vec3(c.xy-q,c.z),0.)+textureLod(uSn,vec3(c.xy+p,c.z),0.)+textureLod(uSn,vec3(c.xy-p,c.z),0.));
  #endif
  #endif
  }
  #if NUM_DIR_LIGHT_SHADOWS==2
  if(m>.45){ vec3 f=vDirectionalShadowCoord[1].xyz; f.z+=directionalLightShadows[1].shadowBias; vec2 g=abs(f.xy-.5); float w=1.; if(max(g.x,g.y)<.497&&f.z<1.){ float a=ign(gl_FragCoord.xy+uFr*5.588238+7.)*6.2831853; vec2 q=vec2(cos(a),sin(a))*uFk; w=.5*(textureLod(uSf,vec3(f.xy+q,f.z),0.)+textureLod(uSf,vec3(f.xy-q,f.z),0.)); } s=mix(s,w,smoothstep(.45,.49,m)); }
  #endif
  return s; }
#endif
`;

const swap=(k,lean)=>{ C[k]=`#ifdef LEAN\n${lean}\n#else\n${C[k]}\n#endif\n`; };
// one picture holds shade, roughness and metal together: read it once
C.metalnessmap_fragment=`float metalnessFactor=metalness;
#ifdef USE_METALNESSMAP
 #ifdef ORM1
 metalnessFactor*=texelRoughness.b;
 #else
 metalnessFactor*=texture2D(metalnessMap,vMetalnessMapUv).b;
 #endif
#endif
`;
C.aomap_fragment=C.aomap_fragment.replace('float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;',`
 #ifdef ORM1
 float ambientOcclusion=(texelRoughness.r-1.)*aoMapIntensity+1.;
 #else
 float ambientOcclusion=(texture2D(aoMap,vAoMapUv).r-1.)*aoMapIntensity+1.;
 #endif`);

// the sun, then every lamp, with one compact highlight
C.lights_physical_pars_fragment+=`
#ifdef LEAN
 void leanLight(const in vec3 L,const in vec3 col,const in vec3 N,const in vec3 V,const in float a2,const in float nm,inout vec3 dif,inout vec3 spc){
  float nl=saturate(dot(N,L)); vec3 H=normalize(L+V); float nh=saturate(dot(N,H)),lh=dot(L,H); float d=nh*nh*(a2-1.)+1.00001; vec3 e=col*nl; dif+=e; spc+=e*min(a2/(d*d*max(.1,lh*lh)*nm),60.); }
#endif
`;
swap('lights_fragment_begin',`
vec3 geometryPosition=-vViewPosition,geometryNormal=normal,geometryViewDir=normalize(vViewPosition),geometryClearcoatNormal=vec3(0.);
#ifdef USE_CLEARCOAT
 geometryClearcoatNormal=clearcoatNormal;
#endif
vec3 lnD=vec3(0.),lnS=vec3(0.); float lnA=material.roughness*material.roughness,lnA2=lnA*lnA,lnN=lnA*4.+2.;
#if NUM_DIR_LIGHTS>0
{ vec3 sc=directionalLights[0].color;
 #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
  sc*=sunHere();
 #endif
 #ifdef SUN_GATE
  sc*=SUN_GATE;
 #endif
 leanLight(directionalLights[0].direction,sc,geometryNormal,geometryViewDir,lnA2,lnN,lnD,lnS);
 #ifdef USE_CLEARCOAT
 { float ca=material.clearcoatRoughness*material.clearcoatRoughness; vec3 cd=vec3(0.); leanLight(directionalLights[0].direction,sc,geometryClearcoatNormal,geometryViewDir,ca*ca,ca*4.+2.,cd,clearcoatSpecularDirect); clearcoatSpecularDirect*=.04*RECIPROCAL_PI; }
 #endif
 #if defined(USE_SHEEN)&&defined(LEAN_HQ)
 sheenSpecularDirect+=sc*saturate(dot(geometryNormal,directionalLights[0].direction))*BRDF_Sheen(directionalLights[0].direction,geometryViewDir,geometryNormal,material.sheenColor,material.sheenRoughness);
 #endif
}
#endif
#if NUM_POINT_LIGHTS>0
 #pragma unroll_loop_start
 for(int i=0;i<NUM_POINT_LIGHTS;i++){
  { vec3 pl=pointLights[i].position-geometryPosition; float d2=dot(pl,pl),at=1./max(pow(d2,pointLights[i].decay*.5),.01); if(pointLights[i].distance>0.){ float r2=d2/(pointLights[i].distance*pointLights[i].distance),w=saturate(1.-r2*r2); at*=w*w; } leanLight(pl*inversesqrt(d2),pointLights[i].color*at,geometryNormal,geometryViewDir,lnA2,lnN,lnD,lnS); }
 }
 #pragma unroll_loop_end
#endif
vec3 iblIrradiance=vec3(0.),irradiance=ambientLightColor,radiance=vec3(0.),clearcoatRadiance=vec3(0.);
#if NUM_HEMI_LIGHTS>0
 #pragma unroll_loop_start
 for(int i=0;i<NUM_HEMI_LIGHTS;i++){
  irradiance+=mix(hemisphereLights[i].groundColor,hemisphereLights[i].skyColor,.5*dot(geometryNormal,hemisphereLights[i].direction)+.5);
 }
 #pragma unroll_loop_end
#endif`);
// the room itself: a soft picture of it for shade, a sharper one for shine
swap('lights_fragment_maps',`
#ifdef USE_ENVMAP
 iblIrradiance=textureLod(uEc,(vec4(geometryNormal,0.)*viewMatrix).xyz,5.).rgb*envMapIntensity;
#ifdef LEAN_PLAIN
 radiance=iblIrradiance;
#else
 radiance=textureLod(uEc,(vec4(mix(reflect(-geometryViewDir,geometryNormal),geometryNormal,lnA),0.)*viewMatrix).xyz,5.*sqrt(material.roughness)).rgb*envMapIntensity;
 radiance=max(radiance,iblIrradiance*.5);
#endif
 #ifdef USE_CLEARCOAT
 clearcoatRadiance=textureLod(uEc,(vec4(reflect(-geometryViewDir,geometryClearcoatNormal),0.)*viewMatrix).xyz,5.*sqrt(material.clearcoatRoughness)).rgb*envMapIntensity;
 #endif
#endif`);
swap('lights_fragment_end',`
{ float nv=saturate(dot(geometryNormal,geometryViewDir)); vec4 r4=material.roughness*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04); vec2 fab=vec2(-1.04,1.04)*(min(r4.x*r4.x,exp2(-9.28*nv))*r4.x+r4.y)+r4.zw;
 vec3 sp=material.specularColor*fab.x+material.specularF90*max(fab.y,0.); sp*=1.+material.specularColor*(1./max(fab.x+fab.y,.25)-1.);
 reflectedLight.directDiffuse+=lnD*material.diffuseColor*RECIPROCAL_PI; reflectedLight.directSpecular+=lnS*material.specularColor*RECIPROCAL_PI;
 reflectedLight.indirectDiffuse+=(irradiance*RECIPROCAL_PI+iblIrradiance*(1.-max(sp.r,max(sp.g,sp.b))))*material.diffuseColor; reflectedLight.indirectSpecular+=radiance*sp;
 #ifdef USE_CLEARCOAT
 { float cv=saturate(dot(geometryClearcoatNormal,geometryViewDir)); clearcoatSpecularIndirect+=clearcoatRadiance*(.04+.96*exp2(-9.28*cv)*(1.-material.clearcoatRoughness)); }
 #endif
 #if defined(USE_SHEEN)&&defined(LEAN_HQ)
 sheenSpecularIndirect+=(iblIrradiance*PI+irradiance*.5)*material.sheenColor*IBLSheenBRDF(geometryNormal,geometryViewDir,material.sheenRoughness);
 #endif
}`);

// ---- switching it on. Every standard material gets it by itself; one with a shader of its own calls lean() from inside it
const orm=m=>!!(m&&m.roughnessMap&&m.metalnessMap===m.roughnessMap&&(!m.aoMap||m.aoMap===m.roughnessMap));
export function lean(s,m,more=''){ Object.assign(s.uniforms,LU); const v=m?.userData?.vid; if(v)s.uniforms.uVid=v; const d='#define LEAN\n'+(LQ.hq?'#define LEAN_HQ\n':LQ.plain?'#define LEAN_PLAIN\n':'')+(orm(m)?'#define ORM1\n':'')+more; s.vertexShader='#define LEAN\n'+s.vertexShader; s.fragmentShader=d+(v?'uniform float uVid;\n':'')+(v?s.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\n gl_FragColor.a=opacity<.999?gl_FragColor.a:uVid;'):s.fragmentShader); }
export const leanKey=m=>'L'+LQ.hq+LQ.plain+(orm(m)?'o':'')+(m?.userData?.vid?'v':'');
const plain=THREE.MeshStandardMaterial.prototype.onBeforeCompile=function(s){ lean(s,this); };
THREE.MeshStandardMaterial.prototype.customProgramCacheKey=function(){ return leanKey(this)+(this.onBeforeCompile===plain?'':this.onBeforeCompile.toString()); };

// ---- the room as a cube with six levels of blur, made once from the light probe that three.js prepares
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
let cq,cs,cc; export function probe(R,pm,size=64){ const L=Math.log2(size)+1|0; const rt=new THREE.WebGLCubeRenderTarget(size,{type:THREE.HalfFloatType,generateMipmaps:false,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false}); rt.texture.mipmaps=Array.from({length:L},()=>({})); rt.texture.generateMipmaps=false;
  const h=pm.image?.height||pm.source?.data?.height||1024,mx=Math.log2(h)-2; if(!cq){ cq=new THREE.Mesh(new THREE.PlaneGeometry(2,2)); cq.frustumCulled=false; cs=new THREE.Scene(); cs.add(cq); cc=new THREE.OrthographicCamera(-1,1,1,-1,0,1); }
  const m=new THREE.ShaderMaterial({defines:{ENVMAP_TYPE_CUBE_UV:'',CUBEUV_TEXEL_WIDTH:1/(3*Math.max(2**mx,7*16)),CUBEUV_TEXEL_HEIGHT:1/h,CUBEUV_MAX_MIP:mx.toFixed(1)},uniforms:{t:{value:pm},f:{value:0},r:{value:0}},vertexShader:VS,fragmentShader:`varying vec2 v;uniform sampler2D t;uniform float r;uniform int f;
#include <cube_uv_reflection_fragment>
void main(){ vec2 q=v*2.-1.; vec3 d=f==0?vec3(1.,-q.y,-q.x):f==1?vec3(-1.,-q.y,q.x):f==2?vec3(q.x,1.,q.y):f==3?vec3(q.x,-1.,-q.y):f==4?vec3(q.x,-q.y,1.):vec3(-q.x,-q.y,-1.); gl_FragColor=vec4(min(textureCubeUV(t,normalize(d),r).rgb,vec3(60.)),1.); }`,depthTest:false,depthWrite:false,blending:THREE.NoBlending});
  cq.material=m; const o=R.getRenderTarget(),face=R.getActiveCubeFace(),mip=R.getActiveMipmapLevel(),ac=R.autoClear; R.autoClear=false; for(let l=0;l<L;l++)for(let f=0;f<6;f++){ m.uniforms.f.value=f; m.uniforms.r.value=Math.min(1,(l/5)**2); R.setRenderTarget(rt,f,l); R.render(cs,cc); } R.setRenderTarget(o,face,mip); R.autoClear=ac; m.dispose(); return rt; }

// let go of everything a place or a rider put on the graphics chip. Pictures shared between places stay
export function letGo(root,keep){ const own=new Set(Object.values(keep||{})); root.traverse(o=>{ if(o.geometry)o.geometry.dispose(); if(o.isInstancedMesh)o.dispose(); for(const m of o.material?[o.material].flat():[])if(!own.has(m)){ if(m.map?.userData.own)m.map.dispose(); m.userData.tx?.dispose(); m.dispose(); } }); }
// on the plainest setting only the riders throw a real shadow: drawing the whole room a second time from the sun was a third of every frame
// and surfaces keep their colours but not their fine relief, which nobody can see at this size
export const plainly=sc=>{ if(LQ.plain)sc.traverse(o=>{ if(o.castShadow&&!o.isLight)o.castShadow=false; /* the big shafts of dusty light cover half the picture */ if(o.material?.fragmentShader?.includes('abs(dot(normalize(n)'))o.layers.disableAll(); for(const m of o.material?[o.material].flat():[])if(m.normalMap&&m.onBeforeCompile===plain){ m.normalMap=null; m.needsUpdate=true; } }); };

// ---- shadow pictures that the chip can filter by itself
export function shadowMap(l,size){ const m=new THREE.WebGLRenderTarget(size,size,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}); const d=new THREE.DepthTexture(size,size,THREE.UnsignedIntType); d.compareFunction=THREE.LessEqualCompare; d.minFilter=d.magFilter=THREE.LinearFilter; m.depthTexture=d; m.texture.name=l.name+'.shadowMap'; l.shadow.mapSize.set(size,size); l.shadow.map=m; l.shadow.camera.updateProjectionMatrix(); return d; }
// tell every material which scene is about to be drawn
export function light(o){ LU.uEc.value=o.env||null; LU.uSn.value=o.sun?.shadow.map?.depthTexture||null; LU.uSf.value=o.far?.shadow.map?.depthTexture||null; if(o.sun)LU.uSk.value.x=1/o.sun.shadow.mapSize.x; if(o.far)LU.uFk.value=1/o.far.shadow.mapSize.x; }
