import {
  BufferAttribute, BufferGeometry, Color, MathUtils, PerspectiveCamera, Points, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { buildShape, LOGOS, SIGNATURE_WIDTH, type Logos, type ShapeName } from './shapes'

export type Side = 'left' | 'right' | 'center'
/** One chapter of the page: which object, which half of the screen, how loud. */
export type Beat = { shape: ShapeName; side: Side; dim: number }

const FOV = 35
const CAMERA_Z = 7

const vertexShader = /* glsl */ `
  attribute vec4 posA; attribute vec4 posB; attribute vec3 norA; attribute vec3 norB; attribute vec4 seed; attribute vec4 colA; attribute vec4 colB;
  uniform float uMix, uTime, uSize, uIntro; uniform vec2 uYaw, uPitch, uScale, uDim, uWave, uPointer, uSand, uLife; uniform float uSettle, uGust, uNight; uniform vec3 uAtA, uAtB;
  varying float vAlpha; varying vec4 vInk;

  mat3 turn(float yaw, float pitch){
    float c = cos(yaw), s = sin(yaw), d = cos(pitch), e = sin(pitch);
    return mat3(c, s * e, -s * d, 0.0, d, e, s, -c * e, c * d);
  }
  // The signature is sand: it blows in from the right, ripples like cloth, and now and then a gust lifts some grains.
  vec4 sand(vec4 p, float on){
    if (on < 0.5) return p;
    float along = p.x / ${SIGNATURE_WIDTH.toFixed(2)} + 0.5;
    float away = 1.0 - smoothstep(0.0, 1.0, clamp(uSettle * 1.75 - along * 0.45 - seed.w * 0.3, 0.0, 1.0));
    float d = (along + (seed.z - 0.5) * 0.22 - uGust) / 0.15;
    float gust = exp(-d * d);
    float lift = gust * (0.05 + 0.95 * seed.x * seed.x * seed.x);
    vec3 q = p.xyz;
    q.y += sin(q.x * 2.3 - uTime * 1.15) * 0.045;
    q.z += sin(q.x * 1.7 - uTime * 0.9) * 0.12;
    q += lift * vec3(0.6, 0.16 + 0.34 * sin(seed.y * 6.283 + uTime * 1.6), (seed.z - 0.5) * 0.9);
    float fly = away * away;
    q += fly * vec3(1.6 + 2.6 * seed.x, sin(q.x * 1.6 + uTime * 1.4 + seed.y * 2.2) * 0.75 + (seed.y - 0.5) * 0.9, (seed.z - 0.5) * 2.2);
    return vec4(q, p.w * mix(1.0, 0.55, away) * (1.0 + gust * 0.5));
  }
  // How each logo moves. The flame sways more towards its tip, and a few grains leave it as sparks.
  vec4 alive(vec4 p, float on){
    if (on < 0.5) return p;
    if (on > 5.5) {
      // The globe: rings run out from Cairo over the ground, and light travels along the routes.
      float r = length(p.xyz);
      float far = acos(clamp(dot(p.xyz / r, vec3(0.0, 0.5006, 0.8657)), -1.0, 1.0));
      if (r > 1.21) {
        float t = fract(far * 0.55 - uTime * 0.22 + 0.5);
        p.w *= 0.28 + 1.1 * smoothstep(0.55, 1.0, t);
      } else {
        float ring = far * 3.2 - uTime * 0.55;
        float front = exp(-pow((fract(ring) - 0.5) / 0.09, 2.0)) * exp(-far * 2.6);
        p.xyz *= 1.0 + front * 0.035;
        p.w += front * 0.7;
      }
      return p;
    }
    if (on > 4.5) return p;
    if (on > 3.5) {
      // A slow ripple from the middle outwards.
      float r = length(p.xy);
      p.z += sin(r * 4.0 - uTime * 1.5) * 0.07;
      if (seed.x > 0.96) p.xy += vec2(sin(uTime * 0.7 + seed.y * 40.0), cos(uTime * 0.6 + seed.z * 40.0)) * 0.12;
      return p;
    }
    if (on > 2.5) {
      // CMF: a heartbeat, two beats and a rest.
      float t = fract(uTime * 0.75);
      float beat = exp(-pow((t - 0.12) / 0.06, 2.0)) + 0.6 * exp(-pow((t - 0.34) / 0.07, 2.0));
      p.xyz *= 1.0 + beat * (0.045 + step(0.95, seed.x) * seed.y * 0.22);
      return p;
    }
    if (on > 1.5) {
      // QueenSoft: the ring breathes while some grains keep circling it.
      float a = atan(p.y, p.x);
      float r = length(p.xy);
      r *= 1.0 + sin(uTime * 1.3 - a * 2.0) * 0.012;
      if (seed.x > 0.9) {
        a -= uTime * (0.18 + seed.z * 0.4);
        r = mix(r, 1.12 + (seed.y - 0.5) * 0.34, 0.8);
        p.w *= 0.75;
      }
      return vec4(cos(a) * r, sin(a) * r, p.z, p.w);
    }
    float up = clamp(p.y / 2.75 + 0.5, 0.0, 1.0);
    p.x += up * up * (sin(uTime * 1.5 - p.y * 1.7) * 0.075 + sin(uTime * 2.7 - p.y * 3.1) * 0.028);
    p.y += up * sin(uTime * 2.1 + p.x * 2.0) * 0.025;
    if (seed.x > 0.965) {
      float t = fract(uTime * (0.1 + seed.z * 0.12) + seed.y);
      p.y += t * 1.3;
      p.x += sin(t * 7.0 + seed.y * 30.0) * 0.16 * t;
      p.w *= 1.0 - t;
    }
    return p;
  }
  vec3 place(vec4 p, float wave, float yaw, float pitch, float scale, vec3 at){
    vec3 q = p.xyz;
    q.y += wave * (sin(q.x * 1.1 + uTime * 0.5) * 0.16 + sin(q.z * 1.7 - uTime * 0.35 + q.x * 0.4) * 0.12);
    return turn(yaw, pitch) * q * scale + at;
  }
  float light(float shade, vec3 n, mat3 r){
    float facing = dot(n, n) < 0.01 ? 1.0 : smoothstep(-0.25, 0.35, (r * n).z);
    return shade * mix(0.07, 1.0, facing);
  }

  void main(){
    // Each dot leaves and lands at its own moment, on a wide soft arc.
    float m = smoothstep(0.0, 1.0, clamp((uMix - seed.w * 0.32) / 0.68, 0.0, 1.0));
    vec4 pa = alive(sand(posA, uSand.x), uLife.x);
    vec4 pb = alive(sand(posB, uSand.y), uLife.y);
    vec3 a = place(pa, uWave.x, uYaw.x, uPitch.x, uScale.x, uAtA);
    vec3 b = place(pb, uWave.y, uYaw.y, uPitch.y, uScale.y, uAtB);
    vec3 p = mix(a, b, m);
    float arc = sin(m * 3.14159265);
    vec3 drift = seed.xyz - 0.5;
    p += arc * (drift * vec3(1.5, 1.3, 1.6) + 0.22 * vec3(sin(p.y * 2.6 + uTime * 0.4), cos(p.x * 2.2), sin(p.x * 1.8 + p.y)));
    p += drift * (1.0 - uIntro) * (1.0 - uIntro) * 7.0 * (1.0 - uSand.x);
    // Emblems (life 5) hold still and use grains of one size.
    float even = mix(step(4.5, uLife.x), step(4.5, uLife.y), m);
    p += drift * 0.012 * (1.0 - even) * sin(uTime * 0.9 + seed.w * 40.0);

    vec4 view = viewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * view;
    // Dots part softly around the pointer.
    vec2 away = clip.xy / clip.w - uPointer;
    away.x *= projectionMatrix[1][1] / projectionMatrix[0][0];
    float near = exp(-dot(away, away) * 26.0);
    view.xy += normalize(away + 1e-4) * near * 0.09;
    gl_Position = projectionMatrix * view;

    // Logos are solid: see-through grains would let the page wash their colours out.
    vec2 isLogo = step(0.5, uLife) * step(uLife, vec2(5.5));
    float logo = mix(isLogo.x, isLogo.y, m);
    // Coloured models need solid grains, or their colours turn pastel on the white page and dull on the dark one.
    float tinted = mix(colA.a, colB.a, m) * (1.0 - logo);
    pa.w = mix(pa.w, sqrt(max(pa.w, 0.0)), tinted);
    pb.w = mix(pb.w, sqrt(max(pb.w, 0.0)), tinted);
    float la = light(pa.w, norA, turn(uYaw.x, uPitch.x)) * uDim.x;
    float lb = light(pb.w, norB, turn(uYaw.y, uPitch.y)) * uDim.y;
    float depthFade = smoothstep(-13.5, -8.0, view.z);
    vAlpha = mix(la, lb, m) * mix(1.0, 0.6, arc) * uIntro * mix(mix(depthFade, 1.0, 0.25), 1.0, logo);
    // The university's deep purple and green are lifted, its pale parts stay cream. Same colours in both themes.
    vec2 high = vec2(max(colA.r, max(colA.g, colA.b)), max(colB.r, max(colB.g, colB.b)));
    vec2 lift = 1.0 + step(4.5, uLife) * step(uLife, vec2(5.5)) * (1.0 - smoothstep(0.7, 0.85, high)) * 0.9;
    vInk = mix(vec4(min(colA.rgb * lift.x, 1.0), colA.a), vec4(min(colB.rgb * lift.y, 1.0), colB.a), m);
    // A white page glares through the gaps, so logo grains are larger there.
    gl_PointSize = uSize * mix(1.0, mix(mix(1.9, 1.5, even), 1.15, uNight), logo) * (1.0 + tinted * mix(0.4, 0.25, uNight)) * mix(0.65 + seed.x * 0.7, 1.25, even * step(max(uLife.x, uLife.y), 5.5)) * (${CAMERA_Z.toFixed(1)} / -view.z);
  }`

const fragmentShader = /* glsl */ `
  uniform vec3 uInk; uniform float uNight; varying float vAlpha; varying vec4 vInk;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    float a = vAlpha * (1.0 - smoothstep(0.34, 0.5, d));
    if (a < 0.01) discard;
    // Near-black logo parts would vanish on the dark page, and white ones on the light page: both take the page's ink. Deep reds stay red.
    float lum = dot(vInk.rgb, vec3(0.2126, 0.7152, 0.0722));
    float high = max(vInk.r, max(vInk.g, vInk.b));
    float low = min(vInk.r, min(vInk.g, vInk.b));
    float dark = (1.0 - smoothstep(0.125, 0.15, lum)) * (1.0 - step(0.1, vInk.r - max(vInk.g, vInk.b)));
    float white = smoothstep(0.9, 0.95, low) * (1.0 - step(0.04, high - low));
    float own = vInk.a * (1.0 - mix(white, dark, uNight));
    gl_FragColor = vec4(mix(uInk, vInk.rgb / max(vInk.a, 0.001), own), a);
  }`

/** One cloud of dots, one draw call. Shapes live on the GPU, so a morph only moves a few uniforms. */
export class DotStage {
  private renderer: WebGLRenderer
  private scene = new Scene()
  private camera = new PerspectiveCamera(FOV, 1, 0.1, 40)
  private geometry = new BufferGeometry()
  private material: ShaderMaterial
  private buffers = new Map<ShapeName, { position: BufferAttribute; normal: BufferAttribute; color: BufferAttribute }>()
  /** Shared by every shape without colours of its own. */
  private plain: BufferAttribute
  private beats: Beat[] = []
  private bound = -1
  private halfW = 1
  private halfH = 1

  constructor(canvas: HTMLCanvasElement, private count: number, private logos: Logos) {
    this.plain = new BufferAttribute(new Uint8Array(count * 4), 4, true)
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' })
    this.camera.position.z = CAMERA_Z
    const seed = new Float32Array(count * 4)
    for (let i = 0; i < seed.length; i++) seed[i] = Math.random()
    this.geometry.setAttribute('seed', new BufferAttribute(seed, 4))
    this.geometry.setDrawRange(0, count)
    const two = () => ({ value: new Vector2(1, 1) })
    this.material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uMix: { value: 0 }, uTime: { value: 0 }, uSize: { value: 2 }, uIntro: { value: 0 },
        uYaw: two(), uPitch: two(), uScale: two(), uDim: two(), uWave: two(), uSand: two(), uLife: two(), uNight: { value: 1 }, uSettle: { value: 1 }, uGust: { value: 9 },
        uPointer: { value: new Vector2(9, 9) }, uAtA: { value: new Vector3() }, uAtB: { value: new Vector3() },
        uInk: { value: new Color('#ffffff') },
      },
    })
    const points = new Points(this.geometry, this.material)
    points.frustumCulled = false
    this.scene.add(points)
    this.setTheme()
    this.resize()
  }

  /** Builds a shape once. Called ahead of time, one per idle slot, so scrolling never waits for it. */
  prepare(name: ShapeName) {
    let b = this.buffers.get(name)
    if (!b) {
      const cloud = buildShape(name, this.count, this.logos)
      b = { position: new BufferAttribute(cloud.position, 4), normal: new BufferAttribute(cloud.normal, 3), color: cloud.color ? new BufferAttribute(cloud.color, 4, true) : this.plain }
      this.buffers.set(name, b)
    }
    return b
  }

  /** Builds a shape and uploads it with an empty draw, so its first appearance costs nothing. */
  warm(name: ShapeName) {
    if (this.buffers.has(name)) return
    const b = this.prepare(name)
    const g = new BufferGeometry()
    for (const key of ['posA', 'posB']) g.setAttribute(key, b.position)
    for (const key of ['norA', 'norB']) g.setAttribute(key, b.normal)
    for (const key of ['colA', 'colB']) g.setAttribute(key, b.color)
    g.setAttribute('seed', this.geometry.attributes.seed)
    g.setDrawRange(0, 1)
    const probe = new Points(g, this.material)
    probe.frustumCulled = false
    const scene = new Scene()
    scene.add(probe)
    this.renderer.autoClear = false
    this.renderer.render(scene, this.camera)
    this.renderer.autoClear = true
  }

  setTheme() {
    const ink = getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim() || '#ffffff'
    this.material.uniforms.uInk.value = new Color().setStyle(ink, 'srgb-linear')
    this.material.uniforms.uNight.value = document.documentElement.dataset.theme === 'light' ? 0 : 1
  }

  resize() {
    const { clientWidth, clientHeight } = this.renderer.domElement
    const w = clientWidth || window.innerWidth
    const h = clientHeight || window.innerHeight
    const ratio = Math.min(window.devicePixelRatio, 1.5)
    this.renderer.setPixelRatio(ratio)
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.halfH = Math.tan(MathUtils.degToRad(FOV / 2)) * CAMERA_Z
    this.halfW = this.halfH * this.camera.aspect
    this.material.uniforms.uSize.value = ratio * MathUtils.clamp(h / 500, 1.45, 2.4)
  }

  setBeats(beats: Beat[]) {
    this.beats = beats
    this.bound = -1
  }

  /** Where an object stands and how big it is: beside the copy on wide screens, above it on phones. */
  private frame(beat: Beat, at: Vector3) {
    if (beat.shape === 'field') { at.set(0, 0, 0); return 1 }
    if (this.halfW > this.halfH * 1.15) {
      const x = beat.side === 'center' ? 0 : this.halfW * 0.47 * (beat.side === 'left' ? -1 : 1)
      at.set(x, 0, 0)
      return Math.min(1.12, (this.halfW * 0.44) / 1.32)
    }
    at.set(0, this.halfH * 0.44, 0)
    return Math.min((this.halfW * 0.8) / 1.32, (this.halfH * 0.42) / 1.32)
  }

  /** `playhead`: 2.4 means 40% of the way from chapter 2 to 3. `local`: scroll progress inside the chapter. */
  render(playhead: number, local: number, time: number, intro: number, pointer: Vector2) {
    const last = this.beats.length - 1
    if (last < 0) return
    const i = MathUtils.clamp(Math.floor(playhead), 0, Math.max(0, last - 1))
    const from = this.beats[i]
    const to = this.beats[Math.min(i + 1, last)]
    if (this.bound !== i) {
      const a = this.prepare(from.shape)
      const b = this.prepare(to.shape)
      this.geometry.setAttribute('posA', a.position)
      this.geometry.setAttribute('norA', a.normal)
      this.geometry.setAttribute('posB', b.position)
      this.geometry.setAttribute('norB', b.normal)
      this.geometry.setAttribute('colA', a.color)
      this.geometry.setAttribute('colB', b.color)
      this.bound = i
    }
    const u = this.material.uniforms
    const swing = (beat: Beat, progress: number) => {
      if (beat.shape === 'field') return 0
      if (beat.shape === 'signature') return -0.1 + Math.sin(time * 0.4) * 0.14
      if (beat.shape === 'globe') return -0.05 + Math.sin(time * 0.22) * 0.5
      const reach = LOGOS[beat.shape] ? 0.3 : 0.42
      return Math.sin(time * 0.32) * reach * 0.6 + (progress - 0.5) * reach * 2 - (beat.side === 'left' ? -0.18 : 0.18)
    }
    const pitch = (beat: Beat) => (beat.shape === 'globe' ? 0.34 : beat.shape === 'field' ? 0.06 : beat.shape === 'signature' || LOGOS[beat.shape] ? 0.06 : 0.2)
    const mix = MathUtils.clamp(playhead - i, 0, 1)
    u.uMix.value = mix
    u.uYaw.value.set(swing(from, mix > 0.5 ? 1 : local), swing(to, mix > 0.5 ? local : 0))
    u.uPitch.value.set(pitch(from), pitch(to))
    u.uScale.value.set(this.frame(from, u.uAtA.value), this.frame(to, u.uAtB.value))
    u.uDim.value.set(from.dim, to.dim)
    u.uWave.value.set(from.shape === 'field' ? 1 : 0, to.shape === 'field' ? 1 : 0)
    u.uSand.value.set(from.shape === 'signature' ? 1 : 0, to.shape === 'signature' ? 1 : 0)
    const life = (beat: Beat) => LOGOS[beat.shape]?.life ?? 0
    u.uLife.value.set(life(from), life(to))
    // `time` never moves under reduced motion: the signature is simply there.
    u.uSettle.value = time === 0 ? 1 : MathUtils.clamp((time - 0.05) / 1.55, 0, 1)
    // A gust crosses in three seconds, every eight.
    u.uGust.value = time < 5.5 ? 9 : (((time - 5.5) % 8) / 3) * 1.7 - 0.35
    u.uTime.value = time
    u.uIntro.value = intro
    u.uPointer.value.copy(pointer)
    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    this.geometry.dispose()
    this.material.dispose()
    this.renderer.dispose()
  }
}
