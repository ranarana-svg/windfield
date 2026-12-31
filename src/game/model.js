import * as T from 'three'
export const { sin, cos, hypot, exp, max, min, abs } = Math
export const clamp = T.MathUtils.clamp
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
export function builder() {
  const shapes = {
    box: new T.BoxGeometry(),
    ball: new T.SphereGeometry(0.5, 16, 12),
    rock: new T.DodecahedronGeometry(0.55),
    leaf: new T.IcosahedronGeometry(0.57, 1),
    pole: new T.CylinderGeometry(0.5, 0.5, 1, 14),
    cone: new T.ConeGeometry(0.59, 1, 12),
    trunk: new T.CylinderGeometry(0.3, 0.55, 1, 8),
    pyramid: new T.ConeGeometry(0.71, 1, 4).rotateY(Math.PI / 4),
  }
  const mats = new Map()
  function add(g, k, c, x, y, z, w, h = w, d = w, rz = 0, rx = 0, ry = 0) {
    if (!mats.has(c))
      mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.92 }))
    let m = new T.Mesh(shapes[k], mats.get(c))
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    m.rotation.set(rx, ry, rz)
    m.castShadow = m.receiveShadow = true
    g.add(m)
    return m
  }
  return add
}
export function traveler(scene, add) {
  const root = group(scene),
    body = group(root, 0, 0.68),
    head = group(body, 0, 0.91)
  const hair = 0x512d28,
    skin = 0xffc694,
    red = 0xe73529,
    cream = 0xffedc4,
    boot = 0x603329,
    leather = 0xaa5526
  const part = (g, ...args) => add(g, 'ball', ...args)
  part(body, cream, 0, 0.33, 0, 0.66, 0.82, 0.46)
  part(body, 0x263957, 0, 0.02, 0, 0.61, 0.36, 0.44)
  part(body, boot, 0, 0.16, 0, 0.666, 0.13, 0.48)
  part(head, skin, 0, 0.09, 0.04, 0.89, 0.84, 0.83)
  part(head, hair, 0, 0.23, -0.063, 0.99, 0.94, 0.94)
  const eyes = [],
    limbs = [],
    scarf = []
  for (let i = 0; i < 15; i++) {
    let a = (i * 6.28) / 15
    part(
      head,
      i % 3 ? hair : 0x683629,
      sin(a) * 0.385,
      0.18 + 0.14 * cos(a),
      cos(a) * 0.397 - 0.05,
      0.26,
      0.45,
      0.245,
      sin(a) * 0.38,
      0.2 * cos(a),
    )
  }
  for (let s of [-1, 1]) {
    part(head, skin, s * 0.43, 0.02, 0, 0.14, 0.21, 0.15)
    eyes.push(part(head, 0x2d1f24, s * 0.16, 0.07, 0.421, 0.064, 0.115, 0.045))
    part(head, 0xffffff, s * 0.16 + 0.01, 0.09, 0.444, 0.023)
    part(head, 0xef957b, s * 0.238, -0.016, 0.375, 0.104, 0.052, 0.044)
    part(head, hair, s * 0.105, 0.663, 0, 0.14, 0.31, 0.16, -s * 0.87)
    const arm = group(body, s * 0.33, 0.56),
      elbow = group(arm, 0, -0.31)
    part(arm, cream, 0, -0.135, 0, 0.21, 0.39, 0.255, -s * 0.12)
    part(elbow, 0xe6b373, 0, -0.048, 0, 0.195, 0.16, 0.212)
    part(elbow, skin, 0, -0.175, 0, 0.167, 0.236, 0.19)
    const leg = group(body, s * 0.16, 0),
      knee = group(leg, 0, -0.29)
    part(leg, 0x314565, 0, -0.116, 0, 0.29, 0.395, 0.36)
    part(knee, cream, 0, -0.068, 0, 0.205, 0.28, 0.21)
    add(knee, 'pole', boot, 0, -0.203, 0, 0.238, 0.222, 0.25)
    add(knee, 'pole', leather, 0, -0.121, 0, 0.265, 0.069, 0.28)
    part(knee, boot, 0, -0.287, 0.055, 0.264, 0.198, 0.39)
    limbs.push({ arm, elbow, leg, knee, s })
    part(body, boot, 0.245 * s, 0.432, -0.04, 0.094, 0.57, 0.53)
  }
  part(body, red, 0, 0.662, 0, 0.8, 0.24, 0.68)
  part(body, 0xff4831, 0, 0.727, 0, 0.765, 0.172, 0.71, 0.13)
  let link = group(body, 0.29, 0.69, -0.23)
  for (let i = 0; i < 10; i++) {
    link = group(link, 0.105)
    add(link, 'box', i === 8 ? 0xffab59 : red, 0, 0, 0, 0.135, 0.156, 0.044)
    scarf.push(link)
  }
  part(body, leather, 0, 0.33, -0.28, 0.68, 0.641, 0.46)
  add(body, 'box', boot, 0, 0.307, -0.417, 0.495, 0.39, 0.155)
  part(body, 0xc77838, 0, 0.42, -0.49, 0.565, 0.272, 0.119)
  add(body, 'box', 0xffce65, 0, 0.348, -0.553, 0.1, 0.093, 0.027)
  for (let i of [0, -1, 1])
    add(
      body,
      'pole',
      i ? boot : 0x54968a,
      0.224 * i,
      0.581,
      -0.371,
      i ? 0.219 : 0.21,
      i ? 0.054 : 0.706,
      i ? 0.219 : 0.21,
      1.571,
    )
  part(body, 0x74afbc, -0.36, 0.13, -0.167, 0.188, 0.263, 0.164)
  add(body, 'pole', boot, -0.36, 0.268, -0.167, 0.098, 0.08)
  let phase = 0,
    walk = 0
  function animate(t, dt, speed, air, swim, sit, flight, ride) {
    walk = T.MathUtils.damp(walk, min(speed / 4, 1), 12, dt)
    phase += dt * (speed > 6 ? 13 : 8)
    const wave = sin(phase) * walk
    body.position.y = sit
      ? 0.34
      : swim
        ? 0.43 + 0.044 * sin(t * 4)
        : 0.68 + abs(wave) * 0.088 + 0.013 * sin(3 * t)
    if (ride) body.position.y = 1.47 + 0.045 * abs(wave)
    body.rotation.x = flight ? 0.65 : swim ? 1.06 : walk * 0.16
    head.rotation.x = -body.rotation.x * 0.84
    head.rotation.y = 0.12 * sin(t * 1.6) * (1 - walk)
    eyes.forEach((e) => (e.scale.y = t % 3.8 < 0.13 ? 0.012 : 0.115))
    limbs.forEach(({ arm, elbow, leg, knee, s }) => {
      arm.rotation.x = swim ? s * phase : air ? -0.8 : s * wave * 0.86
      arm.rotation.z = s * (air ? 1 : 0.13)
      if (flight) {
        arm.rotation.z = s * 2.35
        arm.rotation.x = -0.25
      }
      elbow.rotation.x = -0.19 - walk * 0.52
      leg.rotation.x = sit ? -1.49 : air ? -0.62 + s * 0.38 : -s * wave * 0.92
      if (flight) leg.rotation.x = 0.24
      leg.rotation.z = ride ? s * 0.65 : 0
      if (ride) leg.rotation.x = -0.64
      knee.rotation.x = sit
        ? 0.28
        : air
          ? 0.86
          : max(0, s * cos(phase)) * walk * 0.92
    })
    scarf.forEach((g, i) => {
      g.rotation.z = i ? 0.09 * sin(5 * t - i * 0.7) : -0.28 + 0.15 * sin(t * 4)
      g.rotation.y = i ? 0.1 * cos(4 * t - i) : 0.44 + 0.51 * walk
    })
  }
  return { root, animate }
}
