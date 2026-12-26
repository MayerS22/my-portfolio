import {
  BoxGeometry, BufferGeometry, CylinderGeometry, EdgesGeometry, ExtrudeGeometry,
  Matrix4, Shape, SphereGeometry, TorusGeometry, Vector3, type BufferAttribute,
} from 'three'
import { SIGNATURE } from './fonts'

/** Every shape is the same number of dots, so any shape can turn into any other. */
export type Cloud = { position: Float32Array; normal: Float32Array; /** Own colour per dot (rgba, 0 alpha = the page's ink). */ color?: Uint8Array }

export const SHAPES = ['signature', 'laptop', 'browser', 'servers', 'database', 'queensoft', 'flame', 'cmf', 'msp', 'university', 'globe', 'seal', 'field'] as const
export type ShapeName = (typeof SHAPES)[number]

export const SIGNATURE_WIDTH = 2.85

/** A piece of a model. `weight` scales its share of the dots, `edge` is how many of those draw its outline. */
type Part = { geo: BufferGeometry; weight?: number; edge?: number; shade?: number; tint: string }

const rand = (() => {
  let s = 1234567
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
})()

const at = (g: BufferGeometry, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  if (rz) g.rotateZ(rz)
  if (rx) g.rotateX(rx)
  if (ry) g.rotateY(ry)
  return g.translate(x, y, z)
}
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => at(new BoxGeometry(w, h, d), x, y, z)
const ball = (r: number, x = 0, y = 0, z = 0) => at(new SphereGeometry(r, 20, 14), x, y, z)
const rod = (a: Vector3, b: Vector3, r = 0.012) => {
  const g = new CylinderGeometry(r, r, a.distanceTo(b), 6, 1, true).rotateX(Math.PI / 2)
  const m = new Matrix4().lookAt(a, b, new Vector3(0, 1, 0.001)).setPosition(a.clone().add(b).multiplyScalar(0.5))
  return g.applyMatrix4(m)
}

/** '#rrggbb' to bytes. Mid-tones only: the same colour has to read on the dark and on the light page. */
const rgb = (hex: string) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16))
/** Desert sand, from amber to terracotta: the signature and the dunes behind the lists. */
const DUNE = [rgb('#e3a63c'), rgb('#cf5f2c')]
const dune = (t: number) => DUNE[0].map((v, k) => v + (DUNE[1][k] - v) * Math.min(1, Math.max(0, t + (rand() - 0.5) * 0.3)))

/** Picks items with a probability proportional to their size. */
function picker(sizes: number[]) {
  const sums: number[] = []
  let total = 0
  for (const s of sizes) sums.push((total += s))
  return {
    total,
    pick: () => {
      const r = rand() * total
      let lo = 0
      let hi = sums.length - 1
      while (lo < hi) {
        const mid = (lo + hi) >> 1
        if (sums[mid] < r) lo = mid + 1
        else hi = mid
      }
      return lo
    },
  }
}

/** Scatters `count` dots over the surfaces and along the edges of a model, then fits it to the stage. */
function sample(parts: Part[], count: number, fit = 1.32): Cloud {
  const position = new Float32Array(count * 4)
  const normal = new Float32Array(count * 3)
  const color = new Uint8Array(count * 4)
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), n = new Vector3(), p = new Vector3()

  const pieces = parts.map(({ geo, weight = 1, edge = 0.4, shade = 1, tint }) => {
    const flat = geo.index ? geo.toNonIndexed() : geo
    const pos = flat.attributes.position as BufferAttribute
    const nor = flat.attributes.normal as BufferAttribute
    const areas: number[] = []
    for (let i = 0; i < pos.count; i += 3) {
      a.fromBufferAttribute(pos, i); b.fromBufferAttribute(pos, i + 1); c.fromBufferAttribute(pos, i + 2)
      areas.push(b.sub(a).cross(c.sub(a)).length() / 2)
    }
    const line = new EdgesGeometry(geo, 28).attributes.position as BufferAttribute
    const lengths: number[] = []
    for (let i = 0; i < line.count; i += 2) lengths.push(a.fromBufferAttribute(line, i).distanceTo(b.fromBufferAttribute(line, i + 1)))
    geo.computeBoundingBox()
    const mid = geo.boundingBox!.getCenter(new Vector3())
    const faces = picker(areas)
    return { pos, nor, line, faces, lines: picker(lengths), mid, shade, tint: rgb(tint), edge: lengths.length ? edge : 0, size: Math.sqrt(faces.total) * weight }
  })
  const choose = picker(pieces.map((x) => x.size))

  for (let i = 0; i < count; i++) {
    const s = pieces[choose.pick()]
    let shade: number
    if (rand() < s.edge) {
      const e = s.lines.pick() * 2
      p.fromBufferAttribute(s.line, e).lerp(a.fromBufferAttribute(s.line, e + 1), rand())
      n.copy(p).sub(s.mid).normalize()
      shade = 1
    } else {
      const f = s.faces.pick() * 3
      let u = rand(), v = rand()
      if (u + v > 1) { u = 1 - u; v = 1 - v }
      a.fromBufferAttribute(s.pos, f); b.fromBufferAttribute(s.pos, f + 1).sub(a); c.fromBufferAttribute(s.pos, f + 2).sub(a)
      p.copy(a).addScaledVector(b, u).addScaledVector(c, v)
      n.fromBufferAttribute(s.nor, f)
      // Baked key light from the upper left.
      shade = 0.3 + 0.75 * Math.max(0, n.x * -0.45 + n.y * 0.62 + n.z * 0.64)
    }
    position.set([p.x, p.y, p.z, shade * s.shade], i * 4)
    normal.set([n.x, n.y, n.z], i * 3)
    color.set([...s.tint, 255], i * 4)
  }

  // Centre and scale into a box of ±fit.
  const min = new Vector3(Infinity, Infinity, Infinity)
  const max = min.clone().negate()
  for (let i = 0; i < count; i++) { p.fromArray(position, i * 4); min.min(p); max.max(p) }
  const mid = min.clone().add(max).multiplyScalar(0.5)
  const k = (fit * 2) / Math.max(max.x - min.x, max.y - min.y, max.z - min.z)
  for (let i = 0; i < count; i++) {
    position[i * 4] = (position[i * 4] - mid.x) * k
    position[i * 4 + 1] = (position[i * 4 + 1] - mid.y) * k
    position[i * 4 + 2] = (position[i * 4 + 2] - mid.z) * k
  }
  parts.forEach((x) => x.geo.dispose())
  return { position, normal, color }
}

/** A handwritten signature: dots scattered over the ink of the drawn text. The stage blows them in and moves them like sand. */
function signature(count: number): Cloud {
  const w = 1500, h = 760
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.font = `400 430px ${SIGNATURE}`
  ctx.textAlign = 'center'
  ctx.fillText('Mayer Frieg', w / 2, h / 2 + 155)
  const { data } = ctx.getImageData(0, 0, w, h)
  const ink: number[] = []
  for (let k = 0; k < w * h; k++) if (data[k * 4 + 3] > 127) ink.push(k)
  const position = new Float32Array(count * 4)
  const color = new Uint8Array(count * 4)
  for (let i = 0; i < count; i++) {
    const k = ink[Math.floor(rand() * ink.length)] ?? 0
    const x = ((k % w) + rand()) / w - 0.5
    const y = 0.5 - (Math.floor(k / w) + rand()) / h
    position.set([x * SIGNATURE_WIDTH, y * SIGNATURE_WIDTH * (h / w), Math.sin(x * 7) * 0.14 + (rand() - 0.5) * 0.05, 0.6 + rand() * 0.4], i * 4)
    color.set([...dune(x + 0.5), 255], i * 4)
  }
  return { position, normal: new Float32Array(count * 3), color }
}

/**
 * Logos drawn in their own colours: file in `public/images`, height in the scene,
 * and `life`, how the sand moves (1 flame, 2 ring, 3 heartbeat, 4 ripple, 5 for detailed emblems: still, evenly laid, deep colours lifted, 6 the globe; see `alive` in scene.ts).
 */
export const LOGOS: Partial<Record<ShapeName, { file: string; tall: number; life: number }>> = {
  queensoft: { file: 'logos/queensoft-mark', tall: 2.5, life: 2 },
  flame: { file: 'logos/safetyzone-flame', tall: 2.75, life: 1 },
  cmf: { file: 'logos/cmf-mark', tall: 2.3, life: 3 },
  msp: { file: 'logos/msp-mark', tall: 2.25, life: 4 },
  globe: { file: 'stage/land', tall: 2.5, life: 6 },
  university: { file: 'logos/ain-shams', tall: 2.5, life: 5 },
}
export type Logos = Partial<Record<ShapeName, ImageData | null>>

/** A logo as sand, in its own colours, with a little body to it. */
function logoSand(count: number, logo: ImageData | null | undefined, tall: number): Cloud {
  if (!logo) return sample([{ geo: ball(1), tint: '#cf5f2c' }], count)
  const { width: w, height: h, data } = logo
  const ink: number[] = []
  for (let k = 0; k < w * h; k++) if (data[k * 4 + 3] > 127) ink.push(k)
  const position = new Float32Array(count * 4)
  const color = new Uint8Array(count * 4)
  for (let i = 0; i < count; i++) {
    const k = ink[Math.floor(rand() * ink.length)]
    const x = (((k % w) + rand()) / h - w / h / 2) * tall
    const y = (0.5 - (Math.floor(k / w) + rand()) / h) * tall
    const blue = data[k * 4 + 2] > data[k * 4]
    position.set([x, y, 0.35 * Math.cos(x * 1.5) + (blue ? 0.14 : -0.06) + (rand() - 0.5) * 0.1, 1], i * 4)
    color.set([data[k * 4], data[k * 4 + 1], data[k * 4 + 2], 255], i * 4)
  }
  return { position, normal: new Float32Array(count * 3), color }
}

/** A detailed emblem: grains laid evenly, one per cell of a fine grid, so thin lines and lettering stay sharp. The small shake hides the grid. */
function emblem(count: number, logo: ImageData | null | undefined, tall: number): Cloud {
  if (!logo) return sample([{ geo: ball(1), tint: '#cf5f2c' }], count)
  const { width: w, height: h, data } = logo
  let area = 0
  for (let k = 3; k < data.length; k += 4) if (data[k] > 127) area++
  let cells: [number, number, number][] = []
  for (let step = Math.sqrt(area / count); ; step *= 1.004) {
    cells = []
    for (let row = 0; row * step < h; row++) {
      // Every other row is shifted by half a cell, like packed sand.
      for (let x = (row % 2) * step * 0.5; x < w; x += step) {
        const y = row * step
        const k = Math.floor(y) * w + Math.floor(x)
        if (data[k * 4 + 3] > 127) cells.push([x + (rand() - 0.5) * step * 0.55, y + (rand() - 0.5) * step * 0.55, k])
      }
    }
    if (cells.length <= count) break
  }
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[cells[i], cells[j]] = [cells[j], cells[i]]
  }
  const position = new Float32Array(count * 4)
  const color = new Uint8Array(count * 4)
  for (let i = 0; i < count; i++) {
    const [px, py, k] = cells[i % cells.length]
    const x = (px / h - w / h / 2) * tall
    position.set([x, (0.5 - py / h) * tall, 0.2 * Math.cos(x * 1.5), 1], i * 4)
    color.set([data[k * 4], data[k * 4 + 1], data[k * 4 + 2], 255], i * 4)
  }
  return { position, normal: new Float32Array(count * 3), color }
}

const GLOBE = 1.2
/** Unit vector of a place, with Cairo's meridian facing the viewer. */
const place = (lat: number, lon: number) => {
  const a = (lat * Math.PI) / 180
  const o = ((lon - 31.24) * Math.PI) / 180
  return new Vector3(Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o))
}
/** Montréal, New York, London, Berlin, Dubai, Lagos, Singapore, Cape Town */
const CITIES = [[45.5, -73.6], [40.7, -74], [51.5, -0.1], [52.5, 13.4], [25.2, 55.3], [6.5, 3.4], [1.35, 103.8], [-33.9, 18.4]]

const EARTH = { sea: rgb('#1f86dc'), forest: rgb('#2f9e4f'), grass: rgb('#6fae3a'), desert: rgb('#dda243'), ice: rgb('#8fc3e0'), route: rgb('#ff8a1f'), cairo: rgb('#e5322d') }
/** Ground colour of a place, in broad strokes: ice, deserts, forest, grassland. */
function ground(lat: number, lon: number) {
  const la = lat + (rand() - 0.5) * 7
  const lo = lon + (rand() - 0.5) * 7
  if (la > 70 || la < -62 || (la > 61 && lo > -55 && lo < -20)) return EARTH.ice
  const desert =
    (la > 15 && la < 33 && lo > -17 && lo < 60) || (la > 24 && la < 45 && lo > 52 && lo < 73) || (la > 37 && la < 46 && lo > 75 && lo < 110) ||
    (la > -31 && la < -19 && lo > 118 && lo < 143) || (la > -29 && la < -17 && lo > 12 && lo < 24) || (la > 25 && la < 38 && lo > -117 && lo < -103)
  if (desert) return EARTH.desert
  return Math.abs(la) < 12 || la > 48 ? EARTH.forest : EARTH.grass
}

/** The earth in sand (`land`: an equirectangular mask), a beacon over Cairo and routes from there to the world. */
function globe(count: number, land: ImageData | null | undefined): Cloud {
  if (!land) return sample([{ geo: ball(1), tint: '#cf5f2c' }], count)
  const position = new Float32Array(count * 4)
  const normal = new Float32Array(count * 3)
  const color = new Uint8Array(count * 4)
  let i = 0
  const put = (v: Vector3, r: number, shade: number, tint: number[]) => {
    if (i >= count) return
    position.set([v.x * r, v.y * r, v.z * r, shade], i * 4)
    normal.set([v.x, v.y, v.z], i * 3)
    color.set([...tint, 255], i * 4)
    i++
  }
  const cairo = place(30.04, 31.24)
  const v = new Vector3()

  // Routes: great circles that rise with their length.
  const perRoute = Math.floor((count * 0.13) / CITIES.length)
  for (const [lat, lon] of CITIES) {
    const city = place(lat, lon)
    const angle = cairo.angleTo(city)
    for (let k = 0; k < perRoute; k++) {
      const t = rand()
      v.copy(cairo).multiplyScalar(Math.sin((1 - t) * angle)).addScaledVector(city, Math.sin(t * angle)).normalize()
      put(v, GLOBE * (1.012 + Math.sin(t * Math.PI) * angle * 0.17) + (rand() - 0.5) * 0.008, 1, EARTH.route)
    }
    for (let k = 0; k < count * 0.0015; k++) put(v.copy(city).addScaledVector(new Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5), 0.045).normalize(), GLOBE * 1.012, 1, EARTH.route)
  }
  for (let k = 0; k < count * 0.012; k++) put(cairo, GLOBE * (1 + rand() * 0.24), 1, EARTH.cairo)

  // Land and sea on an even spiral, so coastlines stay sharp.
  const left = count - i
  const total = Math.round((left * 0.72) / 0.29)
  const sea = (left * 0.28) / (total * 0.71)
  for (let k = 0; k < total; k++) {
    const y = 1 - ((k + 0.5) / total) * 2
    const a = k * 2.399963 + (rand() - 0.5) * 0.004
    const ring = Math.sqrt(1 - y * y)
    v.set(Math.sin(a) * ring, y, Math.cos(a) * ring)
    const lon = Math.atan2(v.x, v.z) / (Math.PI * 2) + 31.24 / 360 + 0.5
    const px = Math.floor((lon - Math.floor(lon)) * land.width)
    const py = Math.min(land.height - 1, Math.floor((0.5 - Math.asin(y) / Math.PI) * land.height))
    if (land.data[(py * land.width + px) * 4 + 3] > 127) put(v, GLOBE, 0.75 + rand() * 0.25, ground((Math.asin(y) * 180) / Math.PI, (lon - Math.floor(lon)) * 360 - 180))
    else if (rand() < sea) put(v, GLOBE, 0.6, EARTH.sea)
  }
  while (i < count) put(cairo, GLOBE * (1 + rand() * 0.24), 0.5, EARTH.cairo)
  return { position, normal, color }
}

function field(count: number): Cloud {
  const position = new Float32Array(count * 4)
  const color = new Uint8Array(count * 4)
  const cols = Math.round(Math.sqrt(count * 2.2))
  const rows = Math.floor(count / cols)
  for (let i = 0; i < count; i++) {
    const x = ((i % cols) / (cols - 1) - 0.5) * 11
    const z = (Math.floor(i / cols) / rows) * 7.5 - 4.6
    position.set([x, -1.35, z, 0.5], i * 4)
    color.set([...dune(x / 11 + 0.5), 255], i * 4)
  }
  return { position, normal: new Float32Array(count * 3), color }
}

function model(name: ShapeName): Part[] {
  switch (name) {
    case 'laptop': {
      // The desk: an open laptop with code on screen, and coffee.
      const hinge = (geo: BufferGeometry) => at(geo, 0, -0.66, -0.42, -0.2)
      const stroke = (x1: number, y1: number, x2: number, y2: number, tint = '#12a5c4'): Part => ({
        geo: hinge(rod(new Vector3(x1, y1, 0.07), new Vector3(x2, y2, 0.07), 0.035)), edge: 0, weight: 2.6, tint,
      })
      const parts: Part[] = [
        { geo: box(2.5, 0.08, 1.5, 0, -0.72, 0.34), edge: 0.5, shade: 0.55, tint: '#7f97b2' },
        { geo: hinge(box(2.5, 1.62, 0.06, 0, 0.84, 0)), edge: 0.6, shade: 0.5, tint: '#7f97b2' },
        { geo: hinge(box(2.3, 1.42, 0.02, 0, 0.84, 0.04)), edge: 0.8, shade: 0.35, tint: '#3f7fe0' },
        { geo: box(0.7, 0.01, 0.4, 0, -0.67, 0.84), edge: 0.8, tint: '#7f97b2' },
        // </>
        stroke(-0.42, 1.2, -0.8, 0.86), stroke(-0.8, 0.86, -0.42, 0.52),
        stroke(0.42, 1.2, 0.8, 0.86), stroke(0.8, 0.86, 0.42, 0.52),
        stroke(0.16, 1.3, -0.16, 0.42, '#f0891f'),
        // Coffee
        { geo: at(new CylinderGeometry(0.25, 0.21, 0.52, 40, 1, true), 1.68, -0.5, 0.55), edge: 0.3, weight: 1.4, tint: '#dd5a3a' },
        { geo: at(new TorusGeometry(0.25, 0.018, 8, 60), 1.68, -0.24, 0.55, Math.PI / 2), edge: 0, weight: 2, tint: '#a8602f' },
        { geo: at(new TorusGeometry(0.13, 0.028, 8, 40), 1.95, -0.49, 0.55), edge: 0, weight: 1.6, tint: '#dd5a3a' },
      ]
      for (let row = 0; row < 4; row++) {
        for (let k = 0; k < 12; k++) parts.push({ geo: box(0.145, 0.03, 0.125, -1.0 + k * 0.182, -0.665, -0.17 + row * 0.18), edge: 0.5, weight: 1.3, tint: '#5f7fb0' })
      }
      return parts
    }
    case 'browser': {
      const parts: Part[] = [
        { geo: box(2.6, 1.75, 0.08), edge: 0.55, shade: 0.6, tint: '#6d8bb5' },
        { geo: box(2.6, 0.2, 0.1, 0, 0.78, 0.02), edge: 0.6, tint: '#4d74b8' },
        { geo: box(0.5, 1.3, 0.05, -0.98, -0.02, 0.14), edge: 0.5, tint: '#8a5cd6' },
        { geo: box(1.72, 0.55, 0.05, 0.32, 0.33, 0.24), edge: 0.45, tint: '#1e90e8' },
      ]
      for (let i = 0; i < 3; i++) {
        parts.push({ geo: ball(0.035, -1.2 + i * 0.11, 0.78, 0.09), weight: 2, tint: ['#f0503f', '#eeaa22', '#2fae4e'][i] })
        parts.push({ geo: box(0.5, 0.58, 0.05, -0.29 + i * 0.61, -0.4, 0.34 + i * 0.07), edge: 0.5, tint: ['#f0891f', '#22a866', '#e0457b'][i] })
      }
      for (let i = 0; i < 5; i++) parts.push({ geo: box(0.34 - (i % 3) * 0.07, 0.035, 0.02, -1.02 - (i % 3) * 0.035, 0.45 - i * 0.17, 0.19), edge: 0.2, tint: '#8a5cd6' })
      return parts
    }
    case 'servers': {
      const parts: Part[] = []
      for (let i = 0; i < 4; i++) {
        const y = 0.84 - i * 0.56
        parts.push({ geo: box(1.7, 0.44, 1.2, 0, y, 0), edge: 0.45, shade: 0.8, tint: '#5580b8' })
        for (let k = 0; k < 7; k++) parts.push({ geo: box(0.03, 0.24, 0.02, -0.1 + k * 0.12, y, 0.62), edge: 0.5, tint: '#12a5c4' })
        for (let k = 0; k < 3; k++) parts.push({ geo: ball(0.04, -0.68 + k * 0.14, y, 0.62), weight: 2.4, tint: ['#27b34f', '#eea21c', '#ec4636'][k] })
      }
      return parts
    }
    case 'database': {
      const parts: Part[] = [0.5, 0, -0.5].map((y, i) => ({ geo: at(new CylinderGeometry(0.62, 0.62, 0.4, 48), 0, y, 0), edge: 0.35, tint: ['#2f86e0', '#1fa58a', '#7a5ad8'][i] }))
      const nodes = Array.from({ length: 9 }, (_, i) => {
        const a = i * 2.4
        return new Vector3(Math.cos(a) * (1.15 + (i % 3) * 0.1), 0.95 - i * 0.235, Math.sin(a) * 1.05)
      })
      nodes.forEach((n, i) => {
        parts.push({ geo: ball(0.075, n.x, n.y, n.z), weight: 1.8, tint: '#f0891f' })
        parts.push({ geo: rod(n, nodes[(i + 1) % nodes.length]), edge: 0, weight: 1.2, tint: '#e3a63c' })
        parts.push({ geo: rod(n, new Vector3(0, n.y * 0.7, 0)), edge: 0, weight: 0.8, shade: 0.7, tint: '#7f97b2' })
      })
      return parts
    }
    case 'seal': {
      // An award rosette: scalloped rim, star, two ribbons.
      const rim = new Shape()
      const teeth = 20
      for (let i = 0; i <= teeth * 8; i++) {
        const a = (i / (teeth * 8)) * Math.PI * 2
        const r = 0.92 + Math.abs(Math.sin((a * teeth) / 2)) * 0.1
        if (i) rim.lineTo(Math.cos(a) * r, Math.sin(a) * r)
        else rim.moveTo(r, 0)
      }
      const star = new Shape()
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI / 2 + (i / 10) * Math.PI * 2
        const r = i % 2 ? 0.2 : 0.47
        if (i) star.lineTo(Math.cos(a) * r, Math.sin(a) * r)
        else star.moveTo(Math.cos(a) * r, Math.sin(a) * r)
      }
      const ribbon = (k: 1 | -1) => {
        const s = new Shape()
        s.moveTo(k * 0.2, -0.95).lineTo(k * 0.72, -0.66).lineTo(k * 0.86, -1.75).lineTo(k * 0.55, -1.52).lineTo(k * 0.3, -1.82).lineTo(k * 0.2, -0.95)
        return new ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }).translate(0, 0, -0.16)
      }
      const plate = (s: Shape, depth: number, z: number) => new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, z)
      return [
        { geo: plate(rim, 0.14, -0.07), edge: 0.35, shade: 0.85, weight: 1.6, tint: '#e3a11d' },
        { geo: at(new TorusGeometry(0.7, 0.025, 8, 100), 0, 0, 0.1), edge: 0, weight: 2.4, tint: '#b86f10' },
        { geo: plate(star, 0.1, 0.1), edge: 0.45, weight: 2.4, shade: 1.2, tint: '#d8322f' },
        { geo: ribbon(1), edge: 0.5, shade: 0.9, tint: '#2b6fd6' }, { geo: ribbon(-1), edge: 0.5, shade: 0.9, tint: '#2b6fd6' },
      ]
    }
    default:
      return [{ geo: ball(1), tint: '#cf5f2c' }]
  }
}

export function buildShape(name: ShapeName, count: number, logos: Logos): Cloud {
  if (name === 'globe') return globe(count, logos.globe)
  const logo = LOGOS[name]
  if (logo) return (logo.life === 5 ? emblem : logoSand)(count, logos[name], logo.tall)
  if (name === 'signature') return signature(count)
  if (name === 'field') return field(count)
  return sample(model(name), count)
}
