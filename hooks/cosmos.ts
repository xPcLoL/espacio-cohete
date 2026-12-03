import {
  abs, buffer, clamp, cos, dot, exp, floor, fract, length, max, mix, normalize, picture, pow, shader, sin, size, smoothstep, sqrt, step, time, vec2, vec3, vec4, composer, dt, first, values, min,
} from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

// `flip` changes side at each message sent: that is a launch.
const v = values({ flip: [0, 1] })

// x: seconds since the launch, y: the side `flip` was on.
const clock: Buffer = buffer({ size: [1, 1], float: 32, filter: 'nearest' }, () => {
  const was = clock.at(vec2(0, 0))
  const side = step(0.5, v.flip)
  if (first) return vec4(99, side, 0, 1)
  return vec4(abs(side - was.y) > 0.5 ? 0.0 : min(was.x + dt, 99), side, 0, 1)
})

// The last good place of the prompt box.
const held: Buffer = buffer({ size: [1, 1], float: 32, filter: 'nearest' }, () => {
  const was = held.at(vec2(0, 0))
  const good = composer.z - composer.x > 0.12 && composer.w > composer.y && composer.w > 0.02
  if (first) return good ? composer : vec4(0.342, 0.048, 0.849, 0.103)
  return good ? composer : was
})

//GLSL
function hash1(p: vec2): number {
  const q: vec3 = vec3(fract(vec3(p.x, p.y, p.x) * 0.1031))
  const k: number = dot(q, vec3(q.yzx + 33.33))
  return fract((q.x + q.y + 2.0 * k) * (q.z + k))
}
function hash3(p: vec3): number {
  const q: vec3 = vec3(fract(p * 0.1031))
  const k: number = dot(q, vec3(q.zyx + 31.32))
  return fract((q.x + q.y + 2.0 * k) * (q.z + k))
}
function noise2(p: vec2): number {
  const i: vec2 = vec2(floor(p))
  const f: vec2 = vec2(fract(p))
  const u: vec2 = vec2(f * f * (3.0 - 2.0 * f))
  const a: number = mix(hash1(i), hash1(vec2(i + vec2(1.0, 0.0))), u.x)
  const b: number = mix(hash1(vec2(i + vec2(0.0, 1.0))), hash1(vec2(i + vec2(1.0, 1.0))), u.x)
  return mix(a, b, u.y)
}
function noise3(p: vec3): number {
  const i: vec3 = vec3(floor(p))
  const f: vec3 = vec3(fract(p))
  const u: vec3 = vec3(f * f * (3.0 - 2.0 * f))
  const a: number = mix(hash3(i), hash3(vec3(i + vec3(1.0, 0.0, 0.0))), u.x)
  const b: number = mix(hash3(vec3(i + vec3(0.0, 1.0, 0.0))), hash3(vec3(i + vec3(1.0, 1.0, 0.0))), u.x)
  const c: number = mix(hash3(vec3(i + vec3(0.0, 0.0, 1.0))), hash3(vec3(i + vec3(1.0, 0.0, 1.0))), u.x)
  const d: number = mix(hash3(vec3(i + vec3(0.0, 1.0, 1.0))), hash3(vec3(i + vec3(1.0, 1.0, 1.0))), u.x)
  return mix(mix(a, b, u.y), mix(c, d, u.y), u.z)
}
function fbm2(p0: vec2): number {
  let p: vec2 = p0
  let s: number = 0.0
  let a: number = 0.5
  for (let i = 0; i < 4; i++) {
    s = s + a * noise2(p)
    p = vec2(vec2(p.x * 1.6 + p.y * 1.2, p.y * 1.6 - p.x * 1.2) + 17.3)
    a = a * 0.5
  }
  return s
}
function fbm3(p0: vec3): number {
  let p: vec3 = p0
  let s: number = 0.0
  let a: number = 0.5
  for (let i = 0; i < 5; i++) {
    s = s + a * noise3(p)
    p = vec3(p * 2.03 + 11.7)
    a = a * 0.5
  }
  return s
}
function stars(q: vec2, cell: number, odds: number, rad: number): vec3 {
  const g: vec2 = vec2(floor(q / cell))
  const h: number = hash1(g)
  const c: vec2 = vec2((g + 0.2 + 0.6 * vec2(hash1(vec2(g + 7.1)), hash1(vec2(g + 3.7)))) * cell)
  const d: number = length(q - c)
  const on: number = step(odds, h)
  const warm: number = hash1(vec2(g + 19.9))
  const tint: vec3 = vec3(mix(vec3(0.65, 0.8, 1.0), vec3(1.0, 0.82, 0.62), warm))
  return vec3(tint * (on * (exp(-d * d / (rad * rad)) + 0.12 * exp(-d / (rad * 2.2)))))
}

// The deep sky, painted once.
function deep(q: vec2, w: number, h: number): vec3 {
  const p: vec2 = vec2(q / 620.0)
  const w1: vec2 = vec2(fbm2(vec2(p + 3.1)), fbm2(vec2(p + vec2(8.3, 2.8))))
  const n1: number = fbm2(vec2(p * 1.3 + w1 * 1.9))
  const n2: number = fbm2(vec2(p * 1.9 + w1 * 2.4 + 21.0))
  const n3: number = fbm2(vec2(p * 3.2 - w1 * 1.6 + 40.0))
  const gas: number = smoothstep(0.36, 0.82, n1)
  const gas2: number = smoothstep(0.42, 0.8, n2)
  const dust: number = smoothstep(0.42, 0.72, n3)
  const side: number = clamp(q.x / w, 0.0, 1.0)
  let c: vec3 = vec3(mix(vec3(0.028, 0.03, 0.085), vec3(0.05, 0.028, 0.1), q.y / h))
  const hueA: vec3 = vec3(mix(vec3(0.62, 0.2, 0.95), vec3(0.12, 0.5, 0.95), smoothstep(0.1, 0.9, side + (w1.x - 0.5))))
  const hueB: vec3 = vec3(mix(vec3(0.98, 0.28, 0.5), vec3(0.1, 0.85, 0.8), smoothstep(0.2, 0.95, side + (w1.y - 0.5) * 1.4)))
  c = vec3(c + hueA * gas * 0.2)
  c = vec3(c + hueB * gas2 * gas * 0.16)
  c = vec3(c + vec3(1.0, 0.72, 0.42) * pow(gas * gas2, 3.0) * 0.1)
  c = vec3(c * (1.0 - 0.72 * dust * (1.0 - 0.4 * gas2)))
  // The Milky Way, from the lower left to the upper right.
  const band: number = exp(-pow((q.y - h * 0.52 - (q.x - w * 0.5) * 0.42 + (w1.x - 0.5) * 260.0) / (h * 0.17), 2.0))
  c = vec3(c + vec3(0.55, 0.5, 0.72) * band * (0.04 + 0.2 * n2 * n2))
  c = vec3(c + stars(q, 15.0, 0.86 - 0.16 * band, 0.8) * (0.3 + band * 0.25))
  c = vec3(c + stars(vec2(q + 300.0), 34.0, 0.74, 1.0) * 0.75)
  c = vec3(c + stars(vec2(q + 900.0), 80.0, 0.66, 1.4))
  c = vec3(c + stars(vec2(q + 1500.0), 210.0, 0.6, 1.9) * 1.2)
  return c
}

function spike(d: vec2, r: number): number {
  return exp(-length(d) / (r * 0.3)) + 0.6 * exp(-abs(d.x) / r) * exp(-abs(d.y) / 1.1) + 0.6 * exp(-abs(d.y) / r) * exp(-abs(d.x) / 1.1)
}

// Earth's ground: rgb, and land in alpha. Read once into a map that scrolls.
function ground(uv: vec2): vec4 {
  // A cylinder of noise, so the map wraps left to right.
  const a: number = uv.x * 6.2831853
  const n: vec3 = vec3(cos(a) * 2.6, uv.y * 5.2, sin(a) * 2.6)
  const e: number = fbm3(vec3(n + 4.0)) + 0.22 * (noise3(vec3(n * 0.6 + 9.0)) - 0.5)
  const land: number = smoothstep(0.505, 0.525, e)
  const wet: number = fbm3(vec3(n * 2.2 + 30.0))
  const hill: number = smoothstep(0.55, 0.74, e)
  let soil: vec3 = vec3(mix(vec3(0.13, 0.34, 0.12), vec3(0.62, 0.49, 0.27), smoothstep(0.44, 0.6, wet)))
  soil = vec3(mix(soil, vec3(0.42, 0.34, 0.26), hill))
  soil = vec3(mix(soil, vec3(0.95, 0.97, 1.0), smoothstep(0.69, 0.76, e)))
  const shelf: number = smoothstep(0.4, 0.51, e)
  const sea: vec3 = vec3(mix(vec3(0.015, 0.09, 0.27), vec3(0.05, 0.42, 0.56), pow(shelf, 2.0)))
  return vec4(vec3(mix(sea, soil, land)), land)
}
function sky(uv: vec2): vec4 {
  const a: number = uv.x * 6.2831853
  const n: vec3 = vec3(cos(a) * 3.4, uv.y * 8.0, sin(a) * 3.4)
  const w1: number = fbm3(vec3(n + 70.0))
  const c: number = smoothstep(0.48, 0.74, fbm3(vec3(n * 1.5 + w1 * 1.7)))
  const town: number = step(0.86, hash1(vec2(floor(uv * vec2(1500.0, 750.0))))) * smoothstep(0.5, 0.68, noise3(vec3(n * 4.0 + 5.0)))
  return vec4(c, town, w1, 1.0)
}

function moonAt(d: vec2, r: number): vec4 {
  const c: vec2 = vec2(d / r)
  const l: number = length(c)
  const z: number = sqrt(max(0.0, 1.0 - l * l))
  const n: vec3 = vec3(c.x, c.y, z)
  const seas: number = smoothstep(0.42, 0.62, noise3(vec3(n * 1.9 + 5.0)) * 0.65 + noise3(vec3(n * 4.5)) * 0.35)
  const grain: number = noise3(vec3(n * 14.0)) * 0.6 + noise3(vec3(n * 32.0)) * 0.4
  let k: number = 0.0
  let rim: number = 0.0
  for (let i = 0; i < 12; i++) {
    const at: vec2 = vec2((vec2(hash1(vec2(k, 2.0)), hash1(vec2(k, 9.0))) - 0.5) * 1.7)
    const cr: number = 0.05 + 0.11 * hash1(vec2(k, 5.0))
    const cd: vec2 = vec2((c - at) / cr)
    const cl: number = length(cd)
    const face: number = dot(cd, vec2(0.77, -0.64))
    rim = rim + exp(-pow((cl - 0.95) / 0.2, 2.0)) * face * -0.14 - 0.07 * (1.0 - smoothstep(0.6, 0.95, cl))
    k = k + 1.0
  }
  const light: number = smoothstep(-0.2, 0.7, dot(n, vec3(normalize(vec3(-0.55, 0.45, 0.7)))))
  const a: number = 1.0 - smoothstep(0.93, 1.02, l)
  const tone: number = 1.0 - 0.26 * seas + 0.1 * (grain - 0.5) + rim * 0.55
  return vec4(vec3(vec3(0.98, 0.97, 0.94) * (tone * (0.22 + 1.1 * light) * a)), a)
}

function meteor(q: vec2, w: number, h: number, t: number, every: number, seed: number): vec3 {
  const k: number = floor(t / every)
  const f: number = fract(t / every) * every
  const a: vec2 = vec2((0.15 + 0.95 * hash1(vec2(k, seed))) * w, (0.6 + 0.45 * hash1(vec2(k, seed + 3.0))) * h)
  const dir: vec2 = vec2(normalize(vec2(-0.9 - hash1(vec2(k, seed + 5.0)) * 0.4, -0.42)))
  const head: vec2 = vec2(a + dir * f * 620.0)
  const d: vec2 = vec2(q - head)
  const along: number = -dot(d, dir)
  const across: number = abs(d.x * dir.y - d.y * dir.x)
  const tail: number = step(0.0, along) * exp(-max(along, 0.0) / 110.0) * exp(-across * across / (1.0 + max(along, 0.0) * 0.008))
  const alive: number = smoothstep(0.0, 0.25, f) * (1.0 - smoothstep(1.1, 1.8, f))
  const tint: vec3 = vec3(mix(vec3(0.5, 0.85, 1.0), vec3(1.0, 0.8, 0.55), hash1(vec2(k, seed + 8.0))))
  return vec3((tint * tail * 1.1 + vec3(1.0, 1.0, 1.0) * exp(-dot(d, d) / 7.0)) * alive)
}

//END

//GLSL
function still(q: vec2, w: number, h: number): vec3 {
  const t: number = 0.0
  const box: vec4 = vec4(0.342, 0.048, 0.849, 0.103)
  let c: vec3 = vec3(deep(q, w, h))
  // Giant stars, breathing slowly.
  c = vec3(c + vec3(0.7, 0.85, 1.0) * spike(vec2(q - vec2(0.3 * w, 0.9 * h)), 24.0 + 5.0 * sin(t * 0.7)))
  const m: vec4 = moonAt(vec2(q - vec2(0.922 * w, 0.75 * h)), 0.046 * w)
  const ml: number = length(q - vec2(0.922 * w, 0.75 * h)) / (0.046 * w)
  const mo: number = max(ml - 0.95, 0.0)
  c = vec3(c + vec3(0.95, 0.96, 1.0) * exp(-mo * 7.0) * 0.6 + vec3(0.66, 0.78, 1.0) * exp(-mo * 1.9) * 0.34 + vec3(0.4, 0.55, 1.0) * exp(-mo * 0.75) * 0.13)
  c = vec3(c * (1.0 - m.w) + m.rgb + vec3(0.8, 0.88, 1.0) * m.w * 0.1)

  // Earth, its limb just over the prompt box.
  const top: number = clamp(box.w * h + 78.0, 0.15 * h, 0.22 * h)
  const mid: vec2 = vec2(0.595 * w, top - 0.82 * w)
  const rr: vec2 = vec2((q - mid) / (0.82 * w))
  const l: number = length(rr)
  const alt: number = (l - 1.0) * 0.82 * w
  const sun: vec3 = vec3(normalize(vec3(0.62, 0.62, 0.22)))
  const z: number = sqrt(max(0.0, 1.0 - l * l))
  const n: vec3 = vec3(rr.x, rr.y, z)
  const face: vec2 = vec2(rr.x * 0.34 + t * 0.0011, 0.5 + z * 0.62)
  const g: vec4 = ground(vec2(face.x, face.y))
  const s: vec4 = sky(face)
  const sh: vec4 = vec4(s.z * 0.4, 0.0, 0.0, 0.0)
  const day: number = smoothstep(-0.15, 0.75, dot(n, sun))
  let e: vec3 = vec3(g.rgb * (1.0 - 0.55 * sh.x))
  e = vec3(mix(e, vec3(0.95, 0.97, 1.0), s.x * 0.9))
  e = vec3(e * (0.1 + 1.25 * day))
  const gl: number = pow(max(0.0, 1.0 - length(vec2(rr - vec2(0.36, 0.91)) ) * 4.0), 2.0)
  e = vec3(e + vec3(1.0, 0.9, 0.7) * gl * (1.0 - g.w) * (1.0 - s.x) * 0.5)
  e = vec3(e + vec3(1.0, 0.72, 0.32) * s.y * g.w * (1.0 - s.x) * (1.0 - smoothstep(0.2, 0.75, day)) * 1.6)
  const fres: number = pow(1.0 - z, 3.0)
  e = vec3(mix(e, vec3(0.3, 0.62, 1.0) * (0.25 + 0.95 * day), clamp(fres * 0.85, 0.0, 1.0)))
  const hazeDay: number = 0.4 + 0.75 * smoothstep(-0.6, 0.6, rr.x)
  let airC: vec3 = vec3(vec3(0.25, 0.58, 1.0) * exp(-max(alt, 0.0) / 30.0) * 0.8 + vec3(0.6, 0.88, 1.0) * exp(-max(alt, 0.0) / 6.0) * 0.9)
  airC = vec3(airC * hazeDay)
  // Sunrise on the right shoulder.
  const sp: vec2 = vec2(mid + vec2(0.545, 0.8385) * 0.82 * w)
  const sd: vec2 = vec2(q - sp)
  const sl: number = length(sd)
  const flare: vec3 = vec3(vec3(1.0, 0.95, 0.85) * exp(-sl * sl / 500.0) * 1.6 + vec3(1.0, 0.62, 0.28) * exp(-sl / 75.0) * 0.75 + vec3(1.0, 0.5, 0.3) * exp(-sl / 240.0) * 0.28 + vec3(0.7, 0.85, 1.0) * exp(-abs(sd.y) / 2.2) * exp(-abs(sd.x) / 190.0) * 0.5)
  const solid: number = 1.0 - smoothstep(-1.2, 0.6, alt)
  c = vec3(mix(vec3(c + airC + flare), vec3(e + flare * 0.35), solid))

  // Dim behind the words: soft shadow on the column over the prompt box.
  const col: number = smoothstep(box.x * w - 130.0, box.x * w + 30.0, q.x) * (1.0 - smoothstep(box.z * w - 30.0, box.z * w + 130.0, q.x))
  c = vec3(1.0 - exp(-c * 1.25))
  c = vec3(c * (1.0 - 0.6 * col * smoothstep(top - 20.0, top + 160.0, q.y)))

  return c
}

// Bright stars that breathe slowly, each on its own beat.
function twinkle(q: vec2, t: number, cell: number): vec3 {
  const g: vec2 = vec2(floor(q / cell))
  const on: number = step(0.45, hash1(g))
  const c: vec2 = vec2((g + 0.2 + 0.6 * vec2(hash1(vec2(g + 7.1)), hash1(vec2(g + 3.7)))) * cell)
  const beat: number = 0.5 + 0.5 * sin(t * (0.9 + 0.8 * hash1(vec2(g + 5.0))) + 40.0 * hash1(vec2(g + 2.0)))
  const big: number = 5.0 + 9.0 * pow(hash1(vec2(g + 13.0)), 3.0)
  const tint: vec3 = vec3(mix(vec3(0.68, 0.84, 1.0), vec3(1.0, 0.88, 0.72), hash1(vec2(g + 19.9))))
  return vec3(tint * (on * spike(vec2(q - c), big) * (0.15 + 0.85 * beat)))
}
// Height climbed after `s` seconds.
function climb(s: number): number {
  return 158.4 * pow(max(s - 0.45, 0.0), 2.1)
}
function span(x: number, a: number, b: number): number {
  return step(a, x) * step(x, b + 0.5)
}
function rocket(d: vec2): vec4 {
  const x: number = floor(d.x / 7.2 + 5.5)
  const y: number = 15.0 - floor(d.y / 6.34)
  const body: number = max(max(span(y, 3.0, 4.0) * span(x, 3.0, 7.0), span(y, 5.0, 13.0) * span(x, 2.0, 8.0)), max(span(y, 0.0, 0.0) * span(x, 5.0, 5.0), span(y, 1.0, 2.0) * span(x, 4.0, 6.0)))
  const fin: number = max(max(span(y, 11.0, 13.0) * span(x, 1.0, 9.0), span(y, 12.0, 14.0) * max(span(x, 0.0, 1.0), span(x, 9.0, 10.0))), max(span(y, 15.0, 15.0) * max(span(x, 0.0, 0.0), span(x, 10.0, 10.0)), span(y, 13.0, 13.0) * span(x, 0.0, 10.0)))
  const pipe: number = span(y, 14.0, 15.0) * span(x, 4.0, 6.0)
  const hull: number = span(y, 4.0, 12.0) * span(x, 2.0, 8.0) * body
  const dark: number = max(step(7.0, x) * step(y, 3.5), step(8.0, x))
  let c: vec3 = vec3(mix(vec3(0.93, 0.29, 0.26), vec3(0.73, 0.18, 0.23), dark))
  c = vec3(mix(c, vec3(mix(vec3(0.96, 0.97, 1.0), vec3(0.73, 0.77, 0.88), max(step(8.0, x), step(7.0, x) * step(y, 4.5)))), hull))
  c = vec3(mix(c, vec3(0.19, 0.32, 0.56), span(y, 6.0, 8.0) * span(x, 4.0, 6.0)))
  c = vec3(mix(c, vec3(0.44, 0.82, 1.0), span(y, 7.0, 7.0) * span(x, 5.0, 5.0)))
  c = vec3(mix(c, vec3(0.29, 0.32, 0.44), pipe))
  const a: number = max(max(body, fin), pipe)
  const f: number = step(d.y, 0.0) * (1.0 - a)
  const ax: number = abs(d.x)
  const f1: number = f * step(ax, 13.7) * step(-21.0, d.y)
  const f2: number = f * step(ax, 8.6) * step(-32.0, d.y)
  const f3: number = f * step(ax, 4.0) * step(-38.0, d.y)
  c = vec3(mix(vec3(mix(vec3(mix(c, vec3(1.0, 0.48, 0.18), f1)), vec3(1.0, 0.69, 0.23), f2)), vec3(1.0, 0.95, 0.74), f3))
  return vec4(c, max(a, max(f1, max(f2, f3))))
}
// Smoke where the rocket has been: `s` seconds since it passed this height.
function trail(q0: vec2, age: number): vec4 {
  const q: vec2 = vec2(floor(q0 / 6.0) * 6.0)
  const s: number = age - 0.45 - pow(max(q.y, 0.0) / 158.4, 0.476)
  const puff: number = noise2(vec2(q.x * 0.02 + 9.0, (q.y + 10.0 * s) / 27.0))
  const lean: number = (noise2(vec2(3.0, q.y / 70.0)) - 0.5) * (14.0 + 12.0 * s)
  const r: number = (9.0 + 15.0 * sqrt(max(s, 0.0))) * (0.55 + 0.9 * puff) * (1.0 - smoothstep(1.0, 2.6, s))
  const a: number = step(0.02, s) * step(0.0, q.y) * step(abs(q.x - lean), r)
  const tone: vec3 = vec3(mix(vec3(0.94, 0.96, 1.0), vec3(0.56, 0.6, 0.72), smoothstep(0.5, 1.8, s)))
  return vec4(vec3(mix(vec3(1.0, 0.71, 0.37), tone, smoothstep(0.1, 0.35, s))), a * 0.92 * (1.0 - smoothstep(1.4, 2.5, s)))
}
// The burst along the ground at lift-off.
function burst(q0: vec2, age: number): vec4 {
  const q: vec2 = vec2(floor(q0 / 6.0) * 6.0)
  const puff: number = noise2(vec2(q.x / 19.0 + 5.0, q.y / 21.0 - age * 0.8))
  const wide: number = 120.0 * (1.0 - exp(-age * 2.2))
  const tall: number = (13.0 + 7.0 * age) * (0.35 + 1.3 * puff) * sqrt(max(0.0, 1.0 - pow(abs(q.x) / max(wide, 1.0), 2.0)))
  const a: number = step(abs(q.y - 6.0 - 5.0 * age), tall) * smoothstep(0.1, 0.3, age) * (1.0 - smoothstep(1.6, 3.2, age))
  return vec4(vec3(mix(vec3(0.66, 0.71, 0.84), vec3(0.96, 0.97, 1.0), smoothstep(0.3, 0.65, puff))), a * 0.92)
}
function flight(c0: vec3, q: vec2, w: number, h: number, box: vec4, age: number): vec3 {
  if (age > 7.0) return c0
  const d: vec2 = vec2(q - vec2(box.z * w - 34.0, box.w * h - 8.0))
  if (abs(d.x) > 135.0) return c0
  const up: number = climb(age) + 14.0 - 150.0 * (1.0 - smoothstep(0.0, 0.5, age))
  const sm: vec4 = trail(d, age)
  const bu: vec4 = burst(d, age)
  const rk: vec4 = rocket(vec2(d - vec2(0.0, up)))
  const c: vec3 = vec3(mix(vec3(mix(c0, sm.rgb, sm.w)), bu.rgb, bu.w))
  return vec3(mix(c, rk.rgb, rk.w))
}
function live(c0: vec3, q: vec2, w: number, h: number, t: number): vec3 {
  const up: number = smoothstep(0.22, 0.34, q.y / h)
  const mid: number = exp(-pow((q.x / w - 0.6) / 0.24, 4.0))
  const far: number = smoothstep(1.0, 1.6, length(q - vec2(0.922 * w, 0.75 * h)) / (0.046 * w))
  const m: vec3 = vec3(meteor(q, w, h, t, 4.1, 1.0) + meteor(q, w, h, t + 2.1, 6.7, 20.0))
  return vec3(c0 + m * up + twinkle(q, t, 118.0) * (up * far * (1.0 - 0.6 * mid)))
}
//END

const painting = buffer({ once: true, scale: 1 }, p => vec4(still(p.point, size.x, size.y), 1))
const show = picture(p => vec4(flight(live(painting.sample(p.uv).rgb, p.point, size.x, size.y, time), p.point, size.x, size.y, held.at(vec2(0, 0)), clock.at(vec2(0, 0)).x), 1))

export default shader({ fps: 30, passes: [painting, clock, held, show] })
