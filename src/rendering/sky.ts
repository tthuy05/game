import * as T from 'three'
import { clamp, smooth, mix } from '../math'
import type { Engine } from '../engine'
const noise = `
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){return n(p)*.55+n(p*2.03)*.26+n(p*4.13)*.125+n(p*8.91)*.065;}
`
const vertexShader = `varying vec3 P;
void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`
const end = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
const common =
  `varying vec3 P;
uniform float t,rain,cloud,day;
uniform vec3 topColor,horizon,sun;
` + noise
const sky =
  common +
  `
void main(){
 vec3 d=normalize(P-cameraPosition);
 float h=max(d.y,0.);
 float s=max(dot(d,sun),0.);
 vec3 color=mix(horizon,topColor,smoothstep(0.,.59,h));
 vec2 coord=d.xz/(h+.072);
 float veil=fbm(coord*.63+t*.007)+.09*fbm(coord*4.-t*.009);
 float cover=smoothstep(.63-cloud*.38,.85-cloud*.35,veil)*smoothstep(.01,.19,h);
 vec3 sunlight=mix(vec3(.5,.63,1.),vec3(1.,.55,.205),day);
 float stars=step(.998,hash(floor(coord*110.)))*(1.-day)*smoothstep(.15,.5,h);
 color+=stars*.91;
 color+=sunlight*(pow(s,6.)*.18+pow(s,145.)*.68+smoothstep(.99952,.99968,s)*5.)*(1.-rain);
 color=mix(color,mix(horizon,vec3(1.16,1.0,.91),day*(1.-rain)*.73)*(.67+veil*.43),cover*.84);
 color+=vec3(.8,.88,1.)*(1.-day)*(1.-rain)*(pow(s,426.)*.47+smoothstep(.99907,.9993,s)*3.3);
 gl_FragColor=vec4(color,1.);
` +
  end
const water =
  common +
  `
uniform sampler2D mirror;
uniform mat4 project;
uniform float reflection;
uniform vec3 ripple;
void main(){
 vec3 view=normalize(cameraPosition-P);
 vec2 uv=P.xz;
 vec2 wave=vec2(fbm(uv*vec2(1.3,3.1)+t*.45),fbm(uv*vec2(1.,5.)-t*.35))-.5;
 float d=distance(uv,ripple.xy);
 float ring=sin(18.*d-7.*t)*exp(-abs(d-1.7*mod(max(0.,t-ripple.z),1.8))*4.);
 vec2 cell=uv*2.3;
 float age=fract(hash(floor(cell))+t*1.7);
 float drop=sin(58.*(length(fract(cell)-.5)-age*.46))*(1.-age);
 wave+=rain*drop*.24+ring*.23*step(0.,ripple.z)*step(t-ripple.z,6.);
 vec3 normal=normalize(vec3(wave.x*.22,1.,wave.y*.18));
 float f=.25+.58*pow(1.-max(0.,dot(view,normal)),3.);
 vec3 reflected=reflect(-view,normal);
 vec3 sky=mix(horizon,topColor,smoothstep(0.,.59,reflected.y));
 vec4 r=project*vec4(P,1.);
 vec2 coord=r.xy/r.w*.5+.5+wave*vec2(.012,.032);
 vec3 env=mix(sky,texture2D(mirror,clamp(coord,.001,.999)).rgb,reflection);
 float depth=smoothstep(0.,6.,uv.y-26.-sin(uv.x*.16)*2.-sin(uv.x*.38)*.55);
 vec3 lake=mix(vec3(.115,.33,.27),vec3(.018,.11,.14),depth)*(.09+.85*day);
 vec3 c=mix(lake,env*vec3(.64,.8,.9),f)+vec3(1.,.75,.39)*pow(max(0.,dot(sun,reflected)),480.)*(1.-cloud)*3.;
 // Looking down into nearby water reveals the lake bed and passing fish.
 float dist=distance(cameraPosition,P);
 float clarity=(1.-smoothstep(5.,14.,dist))*smoothstep(.035,.52,view.y)*(.71-.13*rain);
 float glint=pow(max(0.,1.-abs(wave.x+wave.y*.87)*6.),4.);
 c+=clarity*day*vec3(.045,.117,.13)*(.37+.63*glint);
 gl_FragColor=vec4(mix(c,horizon,smoothstep(65.,147.,dist)),1.-clarity);
` +
  end
const keys: [number, string, string, string, number][] = [
  [0, '#142643', '#5e7294', '#9abbff', 0.45],
  [5, '#243957', '#b58e9d', '#b1c5ff', 0.5],
  [6.5, '#779ecf', '#ffbf8a', '#ffb066', 2.5],
  [9, '#4590cc', '#ffe9c4', '#ffda9a', 3.4],
  [12, '#3579b7', '#c4e1ed', '#fff7df', 3.25],
  [16.5, '#6393c0', '#ffdfa7', '#ffce81', 3.8],
  [18.2, '#746ca0', '#ffa274', '#ff9f54', 2.5],
  [19.67, '#293f6b', '#996b85', '#ff9d78', 0.52],
  [21, '#19284a', '#6883a0', '#abcaff', 0.6],
  [24, '#142643', '#5e7294', '#9abbff', 0.45],
]
export class Sky {
  private sun = new T.DirectionalLight()
  private fill = new T.HemisphereLight(0xfff2dd, 0x977356, 1.43)
  private fog = new T.FogExp2(0xc0d0d0)
  private rt = new T.WebGLRenderTarget(512, 256, { type: T.HalfFloatType })
  private mirror = new T.PerspectiveCamera()
  private uniforms = {
    t: { value: 0 },
    cloud: { value: 0 },
    rain: { value: 0 },
    day: { value: 1 },
    horizon: { value: new T.Color() },
    topColor: { value: new T.Color() },
    sun: { value: new T.Vector3() },
    project: { value: new T.Matrix4() },
    mirror: { value: this.rt.texture },
    reflection: { value: 1 },
    ripple: { value: new T.Vector3(0, 0, -1) },
  }
  private dome = new T.Mesh(
    new T.SphereGeometry(257, 36, 20),
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader: sky,
      uniforms: this.uniforms,
      side: T.BackSide,
      depthWrite: false,
    }),
  )
  private lake = new T.Mesh(
    new T.PlaneGeometry(240, 112).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader: water,
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: true,
    }),
  )
  private temp = new T.Color()
  private dir = new T.Vector3()
  private clip = [new T.Plane(new T.Vector3(0, 1, 0), -0.01)]
  private frame = 0
  private interval = 3
  private last = -1
  constructor(private engine: Engine) {
    const { scene } = engine
    this.dome.renderOrder = -10
    scene.fog = this.fog
    this.lake.renderOrder = -1
    this.lake.position.z = 65
    scene.add(this.dome, this.sun, this.sun.target, this.fill, this.lake)
    this.sun.castShadow = true
    Object.assign(this.sun.shadow.camera, {
      left: -24,
      right: 24,
      bottom: -24,
      top: 24,
      near: 0.2,
      far: 120,
    })
    this.sun.shadow.camera.updateProjectionMatrix()
    this.sun.shadow.normalBias = 0.028
    this.sun.shadow.bias = -0.00016
    this.quality(2048, 640, 3)
  }
  quality(size: number, width: number, interval: number) {
    if (!this.engine.renderer.extensions.has('EXT_color_buffer_float')) width = 0
    this.engine.renderer.shadowMap.enabled = !!size
    this.sun.castShadow = !!size
    this.engine.renderer.shadowMap.needsUpdate = true
    if (size && this.sun.shadow.mapSize.x !== size) {
      this.sun.shadow.mapSize.setScalar(size)
      this.sun.shadow.map?.dispose()
      this.sun.shadow.map = null
    }
    this.uniforms.reflection.value = width ? 1 : 0
    this.interval = interval
    this.frame = 0
    if (width) this.rt.setSize(width, Math.round(width / 2))
  }
  ripple(x: number, z: number) {
    this.uniforms.ripple.value.set(x, z, this.uniforms.t.value)
  }
  update(t: number, hour: number, cloud: number, rain: number, mist: number, range = 150) {
    const { camera, renderer, scene } = this.engine,
      u = this.uniforms,
      pos = camera.position
    const i = keys.findIndex((key) => key[0] > hour)
    const a = keys[i - 1],
      b = keys[i],
      k = smooth(a[0], b[0], hour)
    const day = smooth(4.86, 7, hour) * smooth(20.3, 18, hour),
      gray = clamp(rain * 0.73 + mist * 0.52 + cloud * 0.19)
    const blend = (color: T.Color, id: 1 | 2 | 3, over: string) =>
      color
        .set(a[id])
        .lerp(this.temp.set(b[id]), k)
        .lerp(this.temp.set(over).multiplyScalar(0.135 + 0.865 * day), gray)
    blend(u.topColor.value, 1, '#8394aa')
    blend(u.horizon.value, 2, '#bbcbd2')
    blend(this.sun.color, 3, '#efecea')
    u.t.value = t
    u.day.value = day
    u.rain.value = rain
    u.cloud.value = cloud
    this.fog.color.copy(u.horizon.value).multiplyScalar(0.68)
    this.fog.density = 1.32 / range + 0.0015 + 0.028 * mist + 0.006 * rain
    this.sun.intensity = mix(a[4], b[4], k) * (1 - 0.81 * gray)
    this.fill.intensity = (0.41 + day * 1.23) * (1 - gray * 0.32)
    this.fill.color.copy(u.topColor.value).lerp(this.temp.set('#ffeace'), 0.44)
    this.fill.groundColor.set('#695770').lerp(this.temp.set('#aa8666'), day)
    const angle = ((hour - 6.1) * Math.PI) / 12.35
    const dir = u.sun.value
      .set(
        Math.cos(angle) * 0.96,
        Math.max(0.136, Math.abs(Math.sin(angle)) * 0.97),
        0.74 - Math.sin(angle) * 0.51,
      )
      .normalize()
    if (day < 1) dir.lerp(this.dir.set(0.23, 0.39, 1).normalize(), (1 - day) * 0.79).normalize()
    this.sun.target.position.set(
      Math.round(pos.x / 4) * 4,
      Math.round(pos.y / 4) * 4,
      Math.round(pos.z / 4) * 4,
    )
    this.sun.position.copy(this.sun.target.position).addScaledVector(dir, 59)
    renderer.shadowMap.autoUpdate = false
    if (this.frame % 4 === 0) renderer.shadowMap.needsUpdate = true
    this.dome.position.copy(pos)
    camera.getWorldDirection(this.dir)
    this.frame++
    if (
      (this.dir.z > -0.52 || pos.z > 18) &&
      u.reflection.value &&
      (this.frame % this.interval === 0 || Math.abs(hour - this.last) > 0.24) &&
      pos.z > -45
    ) {
      this.last = hour
      const cam = this.mirror
      cam.copy(camera, false)
      cam.position.y = -pos.y
      camera.getWorldDirection(this.dir)
      this.dir.y *= -1
      cam.lookAt(this.dir.add(cam.position))
      cam.updateMatrixWorld()
      u.project.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
      this.lake.visible = false
      const needs = renderer.shadowMap.needsUpdate
      renderer.shadowMap.needsUpdate = false
      const auto = renderer.shadowMap.autoUpdate
      renderer.shadowMap.autoUpdate = false
      const old = renderer.clippingPlanes
      renderer.clippingPlanes = this.clip
      renderer.setRenderTarget(this.rt)
      renderer.render(scene, cam)
      renderer.setRenderTarget(null)
      renderer.clippingPlanes = old
      renderer.shadowMap.autoUpdate = auto
      renderer.shadowMap.needsUpdate = needs
      this.lake.visible = true
    }
  }
  dispose() {
    this.rt.dispose()
    this.sun.shadow.dispose()
  }
}
