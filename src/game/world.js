import * as T from 'three'
import { group, cos, sin, abs, hypot, max, min } from './model'
import { height, trail } from './terrain'
export const places = [
  ['风语草原', 0, 58],
  ['翡翠湖', -10, -20],
  ['星落岛', -30, -40],
  ['晨曦城堡', 46, -123],
  ['迷雾森林', -125, 4],
  ['林间小屋', -116, 18],
  ['远古遗迹', 135, -48],
  ['云涧瀑布', -48, -96],
  ['花海山谷', 22, 123],
]
export function world(scene, add, u) {
  const staticRoot = new T.Group(),
    blocks = [],
    flags = [],
    animals = [],
    windows = []
  let seed = 127
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const wood = 0x72432e,
    stone = 0xdcc6ac,
    roof = 0x36538a
  const put = (...args) => add(staticRoot, ...args)
  function solid(k, c, x, y, z, w, h, d = w) {
    const mesh = put(k, c, x, y, z, w, h, d)
    blocks.push({ x, y, z, w: w / 2, h: h / 2, d: d / 2 })
    return mesh
  }
  function tree(x, z, s, pine = false) {
    const y = height(x, z)
    solid('trunk', wood, x, y + 2 * s, z, 0.77 * s, 5.6 * s)
    if (pine) {
      for (let j = 0; j < 3; j++)
        put(
          'cone',
          [0x246956, 0x33835c, 0x529e5b][j],
          x,
          y + (3 + j * 1.6) * s,
          z,
          (4 - j * 0.85) * s,
          4.4 * s,
          (4 - j * 0.85) * s,
        )
      return
    }
    for (let i = 0; i < 9; i++) {
      let a = i * 2.39,
        b = s * (i < 6 ? 1.83 : 0.76)
      if (i < 6)
        put(
          'trunk',
          wood,
          x + sin(a) * s * 0.83,
          y + s * 3.23,
          z + cos(a) * s * 0.83,
          0.34 * s,
          3 * s,
          0.36 * s,
          -sin(a) * 0.84,
          cos(a) * 0.84,
        )
      put(
        'leaf',
        [0x388950, 0x62a538, 0x97be39, 0x79b733][Math.floor(rnd() * 4)],
        x + b * sin(a),
        y + s * (4.15 + i * 0.26),
        z + b * cos(a),
        3.7 * s,
        3 * s,
        3.8 * s,
        a,
      )
    }
  }
  tree(-8.6, 54, 1.6)
  tree(14, 48, 1)
  tree(-30, -40, 0.88)
  for (let i = 0; i < 1950; i++) {
    let x = i < 200 ? -125 + rnd() * 65 - 32 : (rnd() - 0.5) * 1400,
      z = i < 200 ? rnd() * 80 - 40 : (rnd() - 0.5) * 1400
    if (i >= 200 && i < 640) {
      x = rnd() * 390 - 195
      z = rnd() * 350 - 175
    }
    if (
      hypot(x + 30, z + 40) < 15 ||
      hypot(x - 92, z - 38) < 34 ||
      hypot(x + 102, z - 74) < 26 ||
      hypot(x + 48, z + 101) < 21 ||
      height(x, z) < 1.4 ||
      hypot(x - 46, z + 123) < 39 ||
      (abs(x + 116) < 10 && abs(z - 18) < 10) ||
      (abs(x) < 27 && z > 27 && z < 78) ||
      hypot(x - 135, z + 48) < 17 ||
      abs(x - trail(z)) < 3
    )
      continue
    tree(x, z, 0.58 + rnd() * 1.34, rnd() < 0.66)
  }
  for (let i = 0; i < 670; i++) {
    let x = rnd() * 350 - 175,
      z = rnd() * 320 - 160,
      s = 0.36 + rnd() * 2.9
    if (
      hypot(x - 92, z - 38) < 34 ||
      hypot(x + 102, z - 74) < 26 ||
      hypot(x + 48, z + 101) < 21 ||
      hypot(x - 46, z + 123) < 34 ||
      (abs(x) < 15 && z > 25 && z < 74)
    )
      continue
    solid(
      'rock',
      rnd() < 0.5 ? 0x879291 : 0x75837e,
      x,
      height(x, z),
      z,
      s,
      s * 0.86,
      s,
    )
  }
  for (let i = 0; i < 2200; i++) {
    let x = (rnd() - 0.5) * 34,
      z = 61 - rnd() * 23
    if (i > 820) {
      x = rnd() * 110 - 55
      z = 90 + rnd() * 50
    }
    if (abs(x - trail(z)) < 2 || hypot(x, z - 58) < 0.88) continue
    let h = 0.24 + rnd() * 0.44,
      y = height(x, z),
      c = [0xfffdfa, 0xffcb25, 0xed7262, 0xb089ff, 0xffffee][i % 5]
    put('pole', 0x5ca131, x, y + h / 2, z, 0.022, h)
    for (let a = 0; a < 3; a++)
      put('rock', c, x, y + h, z, 0.235, 0.061, 0.084, 0, 0.32, a * 1.047)
    put('rock', 0xffaf03, x, y + h + 0.036, z, 0.081)
  }
  // Castle walls, gatehouse and lookout
  function flag(x, y, z) {
    put('pole', wood, x, y + 2, z, 0.14, 5)
    const geo = new T.PlaneGeometry(4, 2, 12, 2).translate(2, 0, 0)
    const m = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({ color: 0xe83229, side: T.DoubleSide }),
    )
    m.position.set(x, y + 3.46, z)
    flags.push(m)
    scene.add(m)
  }
  function tower(x, z, h, r) {
    solid('pole', stone, x, 24 + h / 2, z, r, h)
    for (let a of [0.13, 0.76, 0.98])
      put('pole', 0xba9d85, x, 24 + h * a, z, r + 0.6, 0.75)
    for (let j = 0; j < 8; j++) {
      let a = (j * Math.PI) / 4
      put(
        'box',
        0x3c4656,
        x + sin(a) * r * 0.495,
        24 + h * 0.85,
        z + cos(a) * r * 0.495,
        0.77,
        2.4,
        0.42,
        0,
        0,
        a,
      )
    }
    put('cone', roof, x, 24 + h + r * 0.79, z, r * 1.31, r * 1.62, r * 1.31)
    flag(x, 24 + h + r * 1.59, z)
  }
  for (let s of [-1, 1]) {
    solid('box', stone, 46 + 20 * s, 29, -123, 2, 11, 38)
    solid('box', stone, 46 + 12 * s, 29, -103, 16, 11, 2)
    tower(46 + 20 * s, -103, 16, 7)
    tower(46 + 20 * s, -143, 21, 8)
    tower(46 + 6 * s, -103, 13, 5)
    for (let i = 0; i < 12; i++) {
      put('box', stone, 46 + s * 20, 35, -105 - i * 3, 2, 2, 1.68)
      put('box', stone, 46 + s * (5 + i * 1.27), 35, -103, 0.82, 2, 2)
    }
  }
  solid('box', stone, 46, 29, -143, 40, 11, 2)
  solid('box', stone, 46, 34, -103, 8, 6, 2)
  for (let s of [-1, 1])
    put('box', stone, 46 + 3 * s, 30.65, -103, 3, 2, 2, -s * 0.7)
  tower(37, -132, 34, 9)
  tower(55, -135, 27, 8)
  for (let side of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const x = 46 + side * (8 + j * 2.7)
      put('box', 0xc2a083, x, 28, -101.86, 0.42, 8, 0.35)
      const pane = add(
        scene,
        'box',
        0x514138,
        x + side * 1.35,
        30,
        -101.96,
        0.68,
        2,
        0.28,
      )
      windows.push(pane)
    }
    put('box', 0xa92f36, 46 + side * 6, 33, -100.45, 1.56, 6, 0.22)
    put('box', 0xffd268, 46 + side * 6, 33, -100.28, 0.68, 0.68, 0.14, 0.785)
  }
  // Walkway descending to the lake, with rails and stone piers
  for (let i = 0; i < 83; i++) {
    const z = -92 + i * 0.643,
      y = 24 - i * 0.291
    solid('box', 0xb47546, 46, y - 0.21, z, 5, 0.42, 0.626)
    for (let side of [-1, 1]) {
      const x = 46 + side * 2.42
      solid('box', wood, x, y + 0.74, z, 0.16, 0.18, 0.71).rotation.x =
        Math.atan2(0.291, 0.643)
      if (i % 5 === 0) solid('pole', wood, x, y - 3, z, 0.29, 8)
      if (i % 15 === 0) put('pole', 0xb1a395, x, y / 2 - 3, z, 0.98, y + 5)
    }
  }
  solid('box', stone, 46, 30, -136, 10, 12, 9)
  for (let i = 0; i < 40; i++)
    solid(
      'box',
      0xc7ab92,
      46,
      24 + i * 0.15,
      -112 - i * 0.5,
      4,
      0.6 + i * 0.3,
      0.5,
    )
  flag(49, 36, -138)
  // Dock, boat, cabin and ruins
  for (let i = 0; i < 20; i++)
    solid('box', 0xab6d3e, 0, 0.67, 34 - i * 0.54, 3.6, 0.24, 0.52)
  for (let s of [-1, 1])
    for (let i = 0; i < 4; i++)
      solid('pole', wood, s * 1.8, -1, 34 - i * 3.33, 0.26, 5)
  const boat = group(scene, 0, 0, 21)
  add(boat, 'ball', wood, 0, 0.12, 0, 2.5, 0.83, 5)
  add(boat, 'ball', 0xca8b4e, 0, 0.38, 0, 2.3, 0.44, 4.8)
  for (let z of [-1, 1]) add(boat, 'box', wood, 0, 0.6, z, 2, 0.14, 0.42)
  let h = height(-116, 18) + 1
  solid('box', wood, -116, h - 2, 18, 9, 4, 8)
  for (let s of [-1, 1]) {
    solid('box', 0xb87642, -116 + 4 * s, h + 2, 18, 0.5, 4, 8)
    solid('box', 0xb87642, -116 + 2.7 * s, h + 2, 22, 3, 4, 0.5)
  }
  solid('box', wood, -116, h + 2, 14, 8, 4, 0.5)
  for (let i = 0; i < 8; i++)
    solid('box', wood, -116, h - 0.18 - i * 0.28, 22 + i * 0.38, 3, 0.36, 0.38)
  put('pyramid', 0x8e3727, -116, h + 5.68, 18, 10, 4, 10)
  for (let i = 0; i < 12; i++) {
    const x = 135 + 11 * sin(i * 0.524),
      z = -48 + 11 * cos(i * 0.524)
    solid('pole', 0xaba493, x, height(x, z), z, 2, 5 + rnd() * 12)
  }
  solid('rock', 0x627584, 135, height(135, -48) + 1, -48, 3, 5, 2)
  const rune = add(
    scene,
    'box',
    0x49ffdb,
    135,
    height(135, -48) + 1.8,
    -46.92,
    0.52,
    0.52,
    0.09,
    0.78,
  )
  rune.material.emissive.set(0x33eac6)
  // Covered passage behind the ruins
  for (let j = 0; j < 12; j++) {
    const z = -60 - j * 1.36
    const cave = height(135, z)
    for (const s of [-1, 1])
      solid('rock', 0x47535c, 135 + s * 3.5, cave, z, 3, 11, 3.8)
    solid('box', 0x43535b, 135, cave + 4.5, z, 8, 2, 1.5)
    put('rock', 0x6a795d, 135, cave + 6, z, 10, 4, 4)
  }
  const gem = add(
    scene,
    'rock',
    0x69edc1,
    135,
    height(135, -73) + 0.84,
    -73,
    0.68,
    1.75,
    0.68,
  )
  gem.material.emissive.set(0x2cd89c)
  gem.add(new T.PointLight(0x5effca, 9, 7))
  // Bench facing the water
  const by = height(-4, 56)
  for (let s of [-1, 1])
    put('box', wood, -4 + s * 0.83, by + 0.21, 56, 0.15, 0.61, 0.45)
  put('box', 0x9b5631, -4, by + 0.48, 56, 2.38, 0.13, 0.62)
  put('box', wood, -4, by + 0.9, 56.31, 2.38, 0.37, 0.11)
  for (let i = 0; i < 21; i++) {
    const x = -48 + 15 * cos(i * 2.4),
      z = -105 + rnd() * 8
    if (abs(x + 48) > 11)
      solid('rock', 0x627982, x, 6, z, 14, 25 + rnd() * 16, 16)
  }
  const falls = add(scene, 'box', 0x8fe6fa, -48, 11, -85, 9, 25, 3)
  const spray = group(scene)
  for (let i = 0; i < 52; i++)
    add(
      spray,
      'rock',
      0xd1ffff,
      -53 + 10 * rnd(),
      rnd() * 22,
      -83.3,
      0.16,
      1 + 3 * rnd(),
      0.18,
    )
  for (let i = 0; i < 150; i++) {
    const a = rnd() * 6.28,
      x = -10 + 73 * cos(a),
      z = -31 + 65 * sin(a),
      y = height(x, z)
    if (y > 1 || y < -0.55 || abs(x) < 4) continue
    for (let j = 0; j < 6; j++)
      put(
        'cone',
        0x769733,
        x + rnd(),
        y + 0.31,
        z + rnd(),
        0.14,
        0.91 + rnd(),
        0.15,
        rnd() - 0.5,
      )
  }
  for (let i = 0; i < 48; i++)
    put('rock', 0xd8ffff, -48 + rnd() * 12 - 6, 1 + rnd(), -87 + rnd() * 3, 2)
  const fire = add(
    scene,
    'cone',
    0xff7c1b,
    5,
    height(5, 55) + 0.51,
    55,
    0.63,
    1,
  )
  fire.material.emissive.set(0xff6000)
  const glow = new T.PointLight(0xff871e, 6, 8)
  fire.add(glow)
  for (let i = 0; i < 9; i++)
    put(
      'rock',
      0x726057,
      5 + 0.62 * sin(i * 0.7),
      height(5, 55),
      55 + 0.62 * cos(i * 0.7),
      0.38,
    )
  for (let i = 0; i < 24; i++) {
    const g = group(scene)
    for (let s of [-1, 1])
      add(
        g,
        'rock',
        i < 16 ? 0xffba24 : 0x25445c,
        s * 0.1,
        0,
        0,
        0.23,
        0.034,
        0.16,
      )
    animals.push(g)
  }
  // Batch repeated scenery by shape and region.
  const batches = new Map()
  staticRoot.children.forEach((m) => {
    let key = [
      m.geometry.id,
      Math.floor(m.position.x / 180),
      Math.floor(m.position.z / 180),
    ].join()
    if (!batches.has(key)) batches.set(key, [])
    batches.get(key).push(m)
  })
  const material = new T.MeshStandardMaterial({ roughness: 1 })
  const meshes = []
  for (let list of batches.values()) {
    let m = new T.InstancedMesh(list[0].geometry, material, list.length)
    list.forEach((v, i) => {
      v.updateMatrix()
      m.setMatrixAt(i, v.matrix)
      m.setColorAt(i, v.material.color)
    })
    m.castShadow = m.receiveShadow = true
    m.computeBoundingSphere()
    scene.add(m)
    meshes.push(m)
  }
  const motes = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.042),
    new T.MeshBasicMaterial({ color: 0xfffa8a }),
    85,
  )
  motes.frustumCulled = false
  scene.add(motes)
  const matrix = new T.Matrix4()
  const deer = []
  for (let i = 0; i < 5; i++) {
    const g = group(scene)
    add(g, 'ball', 0xb57745, 0, 1, 0, 0.58, 0.67, 1.27)
    add(g, 'trunk', 0xb57745, 0, 1.45, 0.49, 0.35, 0.91, 0.35, 0, 0.39)
    add(g, 'ball', 0xc68753, 0, 1.84, 0.77, 0.41, 0.42, 0.68)
    add(g, 'ball', 0x302021, 0, 1.82, 1.1, 0.14)
    for (const s of [-1, 1]) {
      add(g, 'ball', 0xb57745, 0.2 * s, 2.04, 0.66, 0.12, 0.36, 0.18, -s * 0.76)
      add(g, 'ball', 0x302021, s * 0.184, 1.89, 0.84, 0.079)
      for (const d of [-1, 1])
        add(g, 'trunk', 0x855235, s * 0.17, 0.49, d * 0.38, 0.126, 1.04, 0.15)
    }
    deer.push(g)
  }
  return {
    blocks,
    boat,
    update(t, lit, far, daylight) {
      windows[0].material.emissive.set(0xffaf39).multiplyScalar(1 - daylight)
      motes.visible = daylight < 0.6
      if (motes.visible)
        for (let i = 0; i < motes.count; i++) {
          const x = u.hero.value.x + 14 * sin(i * 7.7 + t * 0.042),
            z = u.hero.value.z + 14 * cos(i * 36.46 + t * 0.067)
          motes.setMatrixAt(
            i,
            matrix.makeTranslation(
              x,
              max(0, height(x, z)) + 1.6 + sin(t + i),
              z,
            ),
          )
        }
      motes.instanceMatrix.needsUpdate = true
      spray.children.forEach(
        (v, i) => (v.position.y = 22 - ((t * 12 + i * 11.37) % 22)),
      )
      deer.forEach((g, i) => {
        const a = t * 0.22 + i,
          x = -107 + cos(a) * 4 - i * 5,
          z = 6 + sin(a) * 4 - i * 3
        g.position.set(x, height(x, z), z)
        g.rotation.y = -a
        for (let j = 0; j < 4; j++)
          g.children[5 + j + (j >= 2 ? 2 : 0)].rotation.x =
            sin(t * 5) * [1, -1, -1, 1][j] * 0.27
      })
      meshes.forEach(
        (m) =>
          (m.visible =
            m.boundingSphere.distanceToPoint(u.hero.value) < far * 520),
      )
      fire.visible = lit
      fire.scale.y = 0.98 + 0.16 * sin(t * 16)
      boat.rotation.z = 0.04 * sin(t * 2)
      falls.scale.x = 9 + 0.36 * sin(t * 4)
      flags.forEach((f) => {
        let p = f.geometry.attributes.position
        for (let i = 0; i < p.count; i++)
          p.setZ(i, p.getX(i) * 0.19 * sin(t * 4 - p.getX(i) * 2))
        p.needsUpdate = true
      })
      animals.forEach((g, i) => {
        let bird = i >= 16,
          a = t * (bird ? 0.19 : 0.68) + i * 2.4,
          x = cos(a) * (bird ? 55 : 7),
          z = bird ? -45 + 15 * sin(a) : 55 + sin(a * 0.4) * 4
        g.position.set(
          x,
          bird ? 29 + 3 * cos(a * 3) : height(x, z) + 1 + 0.6 * sin(3 * a),
          z,
        )
        g.scale.setScalar(bird ? 6 : 0.73)
        g.rotation.y = a
        g.children.forEach(
          (v, j) =>
            (v.rotation.z = (j ? 1 : -1) * sin(t * (bird ? 5 : 15) + i)),
        )
      })
    },
  }
}
