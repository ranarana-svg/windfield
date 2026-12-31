import * as T from 'three'
import { group, cos, sin, hypot, clamp } from './model'
import { height } from './terrain'

export const islands = ['风车岛', '花园岛', '钟楼岛', '鲸歌港', '天空主城']
export const gold = 0xefad46,
  ivory = 0xffeed0,
  teal = 0x187687,
  wood = 0x794133
export function ring(g, x, y, z, r, color, flat = false, width = 0.065) {
  const m = new T.Mesh(
    new T.TorusGeometry(r, width, 6, 56),
    new T.MeshBasicMaterial({ color }),
  )
  m.position.set(x, y, z)
  if (flat) m.rotation.x = Math.PI / 2
  g.add(m)
  return m
}
// Only batch rigid children. Moving parts keep their own transforms.
export function batch(g) {
  const sets = new Map()
  for (const m of [...g.children]) {
    if (!m.isMesh || !m.material.isMeshStandardMaterial) continue
    if (!sets.has(m.geometry)) sets.set(m.geometry, [])
    sets.get(m.geometry).push(m)
  }
  const mat = new T.MeshStandardMaterial({ roughness: 0.91 })
  for (const [geo, list] of sets) {
    if (list.length < 3) continue
    const inst = new T.InstancedMesh(geo, mat, list.length)
    list.forEach((v, i) => {
      v.updateMatrix()
      inst.setMatrixAt(i, v.matrix)
      inst.setColorAt(i, v.material.color)
      g.remove(v)
    })
    inst.receiveShadow = inst.castShadow = true
    g.add(inst)
  }
}
export function wings(root, add) {
  const frame = group(root, 0, 1.67, -0.32)
  const sails = new T.MeshStandardMaterial({ color: ivory, side: T.DoubleSide })
  for (const s of [-1, 1]) {
    const wing = group(frame)
    wing.scale.x = s
    const pts = []
    for (let i = 0; i < 6; i++) {
      const a = i / 6,
        b = (i + 1) / 6
      const front = (f) => [f * 3.4, 0.48 * sin(f * 2.7), 0.67 - f * f * 1.4]
      const back = (f) => [f * 3.4, 0.27 * sin(f * 2.7), -1.08 + f * 0.42]
      pts.push(
        ...front(a),
        ...back(a),
        ...front(b),
        ...front(b),
        ...back(a),
        ...back(b),
      )
      const v = new T.Vector3(...front(a)),
        w = new T.Vector3(...back(a))
      const rib = add(
        wing,
        'pole',
        gold,
        ...v.clone().lerp(w, 0.5).toArray(),
        0.042,
        v.distanceTo(w),
      )
      rib.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        v.sub(w).normalize(),
      )
      const edge = new T.Vector3(...front(b)),
        start = new T.Vector3(...front(a))
      const bar = add(
        wing,
        'pole',
        wood,
        ...start.clone().lerp(edge, 0.5).toArray(),
        0.085,
        start.distanceTo(edge) + 0.035,
      )
      bar.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        edge.sub(start).normalize(),
      )
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    geo.computeVertexNormals()
    wing.add(new T.Mesh(geo, sails))
    add(wing, 'box', teal, 1.68, 0.37, -0.31, 0.45, 0.05, 0.45, 0, 0.1, 0.79)
    add(wing, 'pole', wood, 0.54, -0.22, 0.13, 0.057, 1, 0.057, -0.36)
    add(wing, 'box', 0xe53525, 3.21, 0.13, -1.34, 0.14, 0.05, 1.36, 0, -0.18)
  }
  add(frame, 'rock', gold, 0, 0, -0.53, 0.39)
  let spread = 0
  return (dt, open, bank, blue) => {
    spread = T.MathUtils.damp(spread, open ? 1 : 0, 10, dt)
    frame.scale.set(
      0.074 + 0.926 * spread,
      0.44 + 0.56 * spread,
      0.31 + 0.69 * spread,
    )
    frame.rotation.x = (1 - spread) * 1.53
    frame.position.y = 1.09 + 0.61 * spread
    frame.position.z = -0.52 + 0.22 * spread
    root.rotation.z = T.MathUtils.damp(
      root.rotation.z,
      open ? bank * 0.34 : 0,
      7,
      dt,
    )
    sails.color.set(blue ? 0x92eef6 : ivory)
  }
}

function whaleModel(scene, add) {
  const g = group(scene),
    blue = 0x5ca7c5
  add(g, 'ball', 0xb7e6ea, 0, 0, 0, 42, 14, 18)
  add(g, 'ball', 0xfff9e4, 0, -2.16, 0, 40, 11, 17)
  add(g, 'ball', blue, -10, 1, 0, 24, 12, 17)
  const tail = group(g, 15)
  add(tail, 'ball', 0x82c9de, 6, 0, 0, 24, 8, 11)
  for (let s of [-1, 1]) {
    add(tail, 'ball', blue, 18, 0, s * 6, 7, 1.3, 17, 0, 0.14 * s, 0.59 * s)
    add(g, 'ball', 0x82c9de, -2, -2, s * 13, 8, 1.7, 21, 0, 0.18 * s, 0.72 * s)
    add(g, 'ball', 0x142946, -13, -0.65, s * 7.04, 1.6)
    add(g, 'ball', 0xffffff, -13.3, -0.4, s * 7.69, 0.45)
    for (let j = 0; j < 13; j++)
      add(
        g,
        'rock',
        0xffe6a3,
        -11 + j * 1.9,
        1.8 + sin(j) * 0.7,
        s * 8 * Math.sqrt(1 - ((-11 + j * 1.9) / 21) ** 2),
        0.68,
      )
  }
  const deck = group(g, 0, 6.8)
  add(deck, 'pole', wood, 0, 0, 0, 10, 0.5)
  ring(deck, 0, 0.28, 0, 4.7, gold, true, 0.15)
  ring(deck, 0, 0.29, 0, 3.1, 0xacefff, true)
  batch(g)
  return { g, tail }
}

export function heavens(scene, add) {
  const decks = [],
    wind = []
  const whale = whaleModel(scene, add)
  const rotor = group(scene),
    hand = group(scene),
    mirror = group(scene),
    ray = group(scene)
  const beam = add(ray, 'box', 0xffe580, 0, 0, 4, 0.09, 0.09, 8)
  beam.material.emissive.set(0xffcc34)
  const stone = add(scene, 'rock', 0x787086, 0, 0, 0, 1.5)
  const gate = add(scene, 'box', teal, 0, 0, 0, 6, 7, 1)
  for (let i = 0; i < 5; i++) {
    const z = -18 - i * 68,
      y = 106 + 32 * i,
      r = i === 4 ? 25 : 17
    const g = group(scene, 0, y, z)
    decks.push({ g, z, y, r, name: islands[i] })
    add(g, 'pole', 0x84b84e, 0, -0.57, 0, r * 2, 1.14)
    add(g, 'cone', 0x716681, 0, -11, 0, r * 1.54, 20, r * 1.54, Math.PI)
    for (let j = 0; j < 24; j++) {
      const a = j * 2.4,
        x = cos(a) * (r - 3),
        b = sin(a) * (r - 3)
      add(g, 'rock', j % 2 ? 0x817780 : 0x9a8b86, x, -5, b, 6, 6 + (j % 6), 6)
      add(g, 'trunk', 0x599552, x * 1.17, -8, b * 1.17, 0.23, 9 + (j % 8))
      add(
        g,
        'rock',
        j % 3 ? 0x867581 : 0x675674,
        x * 0.46,
        -12,
        b * 0.46,
        9,
        10 + (j % 10),
        9,
      )
      if (Math.abs(x) > 8) {
        add(g, 'rock', j % 2 ? 0xffabac : 0x589f51, x, 1, b, 3, 2 + (j % 3), 3)
        if (j % 3 === 0) add(g, 'rock', 0x80e8ec, x, 3, b, 1.5, 6, 1.5)
      }
    }
    const waterfall = new T.Mesh(
      new T.PlaneGeometry(3, 36, 1, 16),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        uniforms: { time: { value: 0 } },
        vertexShader: `varying vec2 v;void main(){v=uv;vec3 p=position;p.x+=1.3*(1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
        fragmentShader: `varying vec2 v;uniform float time;void main(){float a=sin(43.*v.x+sin(7.*v.y+time*3.));gl_FragColor=vec4(.57+.17*a,.92,1.,smoothstep(.0,.72,v.y)*(.63+.18*a));}`,
      }),
    )
    waterfall.position.set(-r - 1, -17.9, 0)
    g.add(waterfall)
    decks[i].fall = waterfall
    for (let j = 0; j < 8; j++)
      add(
        g,
        'rock',
        0x928494,
        (j % 2 ? 1 : -1) * (r + 2 + 5 * cos(3 * j + i)),
        -8 - j * 2,
        cos(j) * 14,
        1 + (j % 3),
      )
    for (let j = 0; j < 190; j++) {
      const a = 2.4 * j,
        x = (5 + (j % 11)) * cos(a),
        b = (5 + (j % 11)) * sin(a)
      if (Math.abs(x) < 2) continue
      add(g, 'cone', 0x589845, x, 0.24, b, 0.16, 0.57, 0.17, 0.42 * sin(j))
      add(g, 'rock', j % 3 ? 0xffefb5 : 0xff9b68, x, 0.52, b, 0.29, 0.21, 0.29)
    }
    for (let j = 0; j < 12; j++)
      add(
        g,
        'box',
        ivory,
        4.35 * cos(j * 0.524),
        0.025,
        4.35 * sin(j * 0.524),
        0.38,
        0.05,
        0.38,
        0,
        0,
        0.785,
      )
    ring(g, 0, 0.06, 0, 5, gold, true)
    if (i === 0) {
      add(g, 'trunk', ivory, 7, 6, -3, 6, 12)
      add(g, 'cone', teal, 7, 14, -3, 6, 5)
      rotor.position.set(7, 10, 0.5)
      g.add(rotor)
      for (let n = 0; n < 4; n++) {
        const arm = group(rotor)
        arm.rotation.z = n * 1.571
        add(arm, 'box', wood, 0, 3, 0, 0.22, 6, 0.22)
        add(arm, 'box', ivory, 0.62, 3.9, 0, 1.22, 4, 0.16)
        add(arm, 'box', gold, 0.62, 5.6, 0.1, 1.22, 0.36, 0.13)
      }
      add(rotor, 'ball', gold, 0, 0, 0.22, 1.3)
    }
    if (i === 1) {
      for (let j = 0; j < 70; j++)
        add(
          g,
          'rock',
          [0xff8d84, ivory, 0xd193ed][j % 3],
          8 + sin(j * 3) * 4,
          0.27,
          cos(j) * 9,
          0.84,
          0.64,
          0.84,
        )
      for (let j = -2; j <= 2; j++) ring(g, 8, 0, j * 2, 4, ivory, false, 0.12)
      g.add(mirror, ray)
      mirror.position.set(-4, 1.5, 0)
      ray.position.copy(mirror.position)
      add(mirror, 'box', gold, 0, 0, 0, 2.4, 3, 0.32)
      add(mirror, 'box', 0x8ce3ed, 0, 0, 0.19, 2, 2.5, 0.15)
      add(g, 'rock', 0x58cbc9, 4, 1.5, 0, 1.3, 3, 1.3)
    }
    if (i === 2) {
      add(g, 'box', ivory, -7, 8, -3, 6, 16, 6)
      add(g, 'pyramid', teal, -7, 20, -3, 8, 8, 8)
      ring(g, -7, 11, 0.16, 2.72, gold, false, 0.22)
      hand.position.set(-7, 11, 0.24)
      g.add(hand)
      add(hand, 'box', teal, 0, 1, 0, 0.19, 2, 0.19)
      for (let j = 0; j < 12; j++)
        add(
          g,
          'box',
          wood,
          -7 + 2.25 * sin(j * 0.524),
          11 + 2.25 * cos(j * 0.524),
          0.14,
          0.18,
          0.38,
          0.12,
          -j * 0.524,
        )
    }
    if (i === 3) {
      add(g, 'box', wood, 0, -0.25, 21, 5, 0.5, 12)
      for (let k = 0; k < 8; k++)
        for (let s of [-1, 1])
          add(g, 'pole', gold, 2.4 * s, 0, 16 + k * 1.4, 0.15, 1.8)
      ring(g, 6, 0.1, 0, 1.2, 0xffcf52, true, 0.17)
      for (let s of [-1, 1]) add(g, 'pole', ivory, s * 9, 4, -3, 1.6, 8)
    }
    if (i === 4) {
      for (let s of [-1, 1])
        for (let n = 0; n < 5; n++) {
          let h = 11 + n * 3
          add(g, 'pole', ivory, s * (7 + (n % 2) * 4), h / 2, 13 - n * 6, 5, h)
          add(g, 'cone', teal, s * (7 + (n % 2) * 4), h + 4, 13 - n * 6, 6, 9)
          add(g, 'pole', gold, s * (7 + (n % 2) * 4), h, 13 - n * 6, 5.6, 0.58)
        }
      ring(g, 0, 8, -5, 4, gold, false, 0.3)
      add(g, 'rock', 0x58e6ee, 0, 4.4, -13, 2.4, 4, 2.4).material.emissive.set(
        0x167682,
      )
      for (let j = 0; j < 3; j++)
        ring(g, 0, 0.1 + j * 0.35, -13, 3 - j * 0.5, gold, true, 0.1)
      for (const s of [-1, 1]) add(g, 'box', ivory, s * 4.4, 4, -5, 3, 8, 2)
    }
    batch(g)
    if (i === 3) g.add(stone)
    if (i === 4) g.add(gate)
    if (i < 4) wind.push({ z: z - 11, bottom: y, top: y + 43 })
  }
  wind.unshift({ z: 42, bottom: height(0, 42), top: 117 })
  for (const w of wind) {
    const g = group(scene, 0, w.bottom, w.z)
    w.g = g
    ring(g, 0, 0.23, 0, 4.6, 0x82fff0, true, 0.13)
    const lines = []
    for (let j = 0; j < 4; j++)
      for (let n = 0; n < 148; n++) {
        const a = j * 1.57 + n * 0.092
        lines.push(
          new T.Vector3(
            4.2 * cos(a),
            (n * (w.top - w.bottom)) / 148,
            4.2 * sin(a),
          ),
        )
      }
    for (let j = 0; j < 4; j++)
      g.add(
        new T.Line(
          new T.BufferGeometry().setFromPoints(
            lines.slice(j * 148, j * 148 + 148),
          ),
          new T.LineBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.39,
          }),
        ),
      )
    for (let j = 0; j < 95; j++)
      add(
        g,
        'rock',
        j % 2 ? 0xffde76 : 0xbffff8,
        4 * cos(j),
        (j * (w.top - w.bottom)) / 95,
        4 * sin(j),
        0.13,
        0.53,
        0.27,
        0.54,
      )
    batch(g)
  }
  const body = whale.g
  function tick(t, book) {
    const a = 2 * Math.PI * clamp(((t % 48) - 8) / 40, 0, 1)
    body.position.set(
      -82 * sin(a),
      194.95 + 20 * (1 - cos(a)),
      -222 + 30 * cos(a),
    )
    whale.tail.rotation.z = 0.19 * sin(t * 1.6)
    decks.forEach(({ g, y, fall }, i) => {
      g.position.y = y + 0.32 * sin(t * 0.71 + i)
      fall.material.uniforms.time.value = t
    })
    wind.forEach(({ g }, i) => {
      g.rotation.y = t * 1.3
      g.visible = !i || book.seals.includes(i - 1)
    })
    rotor.rotation.z = book.seals.includes(0) ? -t * 1.9 : 0
    mirror.rotation.y = ray.rotation.y = (book.mirror * Math.PI) / 4
    hand.rotation.z = (-book.clock * Math.PI) / 6
    stone.position.set(book.block, 0.7, 0)
    gate.position.set(0, 3.5 + book.open, -5)
  }
  function surface(x, y, z) {
    for (const d of decks)
      if (
        y >= d.g.position.y - 1 &&
        (hypot(x, z - d.z) < d.r - 0.26 ||
          (d === decks[3] && Math.abs(x) < 2.5 && z > d.z && z < d.z + 27))
      ) {
        if (d === decks[0] && hypot(x - 7, z - d.z + 3) < 2.65)
          return d.g.position.y + 12
        if (
          d === decks[2] &&
          Math.abs(x + 7) < 3.15 &&
          Math.abs(z - d.z + 3) < 3.15
        )
          return d.g.position.y + 16
        if (
          d === decks[4] &&
          Math.abs(z - d.z + 5) < 0.95 &&
          ((Math.abs(x) < 3 && gate.position.y < 6) ||
            (Math.abs(x) >= 3 && Math.abs(x) < 6))
        )
          return d.g.position.y + 7
        return d.g.position.y
      }
    const q = body.position
    if (y > q.y + 6 && hypot(x - q.x, z - q.z) < 5) return q.y + 7.05
    return -Infinity
  }
  return { wind, decks, body, tick, surface }
}
