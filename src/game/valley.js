import * as T from 'three'
import { group, sin, cos } from './model'
import { height } from './terrain'
import { batch, ring, ivory, teal, gold, wood } from './flight'
export const valleyPlaces = [
  ['灯火镇', 92, 38],
  ['世界之树', -102, 74],
  ['水晶洞', -48, -98],
  ['沉没神殿', 0, -14],
]
export const weather = [
  '晴空',
  '多云',
  '细雨',
  '暴雨',
  '晨雾',
  '飞雪',
  '雨后彩虹',
  '极光',
  '流星雨',
]
const shops = ['面包房', '花店', '图书馆', '旅店', '钟表铺', '茶馆']
export function valley(scene, add, blocks) {
  const town = group(scene),
    water = group(scene),
    people = []
  function box(g, c, x, y, z, w, h, d) {
    add(g, 'box', c, x, y, z, w, h, d)
    blocks.push({ x, y, z, w: w / 2, h: h / 2, d: d / 2 })
  }
  for (let i = 0; i < 6; i++) {
    const x = 92 + (i % 2 ? 10 : -10),
      z = 23 + 15 * Math.floor(i / 2),
      y = height(x, z)
    for (let s of [-1, 1]) {
      box(town, wood, x + s * 4, y + 1, z, 0.35, 8, 8)
      box(town, ivory, x + s * 2.7, y + 1, z + 4, 2.7, 8, 0.35)
      add(town, 'box', gold, x + s * 2.7, y + 2, z + 4.25, 1.35, 1.55, 0.14)
      add(town, 'pole', wood, x + s * 2.7, y + 2, z + 4.38, 0.13, 1.6)
    }
    box(town, ivory, x, y + 1, z - 4, 8, 8, 0.3)
    add(town, 'pyramid', i % 2 ? teal : 0xbc5142, x, y + 7, z, 10, 5, 10)
    add(town, 'box', wood, x + 2, y + 7, z, 1, 6, 1)
    add(town, 'box', wood, x, y + 4, z + 4.3, 3.8, 0.85, 0.23)
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 64
    const ctx = canvas.getContext('2d')
    ctx.font = 'bold 46px serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#ffebb9'
    ctx.fillText(shops[i], 128, 49)
    const sign = new T.Mesh(
      new T.PlaneGeometry(3.35, 0.8),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(canvas),
        transparent: true,
      }),
    )
    sign.position.set(x, y + 4, z + 4.44)
    town.add(sign)
    const counterY = height(x, z - 2) + 0.55
    box(town, wood, x, counterY, z - 2, 5, 1.1, 1.2)
    for (let n = 0; n < 9; n++) {
      const xx = x + n * 0.51 - 2
      if (i === 2)
        add(
          town,
          'box',
          n % 2 ? gold : teal,
          xx,
          counterY + 1,
          z - 2,
          0.35,
          0.92,
          0.62,
        )
      else if (i === 1) {
        add(town, 'pole', teal, xx, counterY + 0.86, z - 2, 0.23, 0.66)
        add(
          town,
          'rock',
          n % 2 ? 0xff8278 : ivory,
          xx,
          counterY + 1.32,
          z - 2,
          0.47,
        )
      } else
        add(
          town,
          'ball',
          i === 0 ? 0xd28237 : ivory,
          xx,
          counterY + 0.69,
          z - 2,
          0.44,
          0.37,
          0.62,
        )
    }
    const g = group(scene)
    add(g, 'trunk', [teal, gold, 0xda5562][i % 3], 0, 0.73, 0, 0.91, 1.34)
    add(g, 'ball', 0xffc397, 0, 1.56, 0, 0.75)
    add(g, 'cone', wood, 0, 1.99, 0, 1, 0.65)
    for (let s of [-1, 1]) add(g, 'ball', wood, s * 0.134, 1.56, 0.34, 0.071)
    people.push({ g, x, z })
  }
  for (let j = 0; j < 57; j++) {
    let z = 12 + j,
      y = height(92, z)
    add(town, 'box', j % 2 ? 0xb7a58d : 0xc2b09e, 92, y, z, 5, 0.24, 1)
    if (j % 8 === 0) {
      add(town, 'pole', wood, 95, y + 1.6, z, 0.16, 4)
      add(town, 'ball', 0xffdb66, 95, y + 3.5, z, 0.9).material.emissive.set(
        0xfb8821,
      )
    }
  }
  const treeY = height(-102, 90)
  for (let j = 0; j < 24; j++) {
    const a = j * 2.4
    if (sin(a) < 0.76)
      add(
        town,
        'trunk',
        wood,
        -102 + 9 * cos(a),
        treeY + 48,
        74 + 9 * sin(a),
        7,
        106,
        7,
      )
    if (j % 2 === 0 && j <= 12) {
      add(town, 'pole', wood, -102, treeY + 8 * j, 74, 19, 0.3)
      for (let k = 0; k < 8; k++)
        add(
          town,
          'ball',
          0xffdb66,
          -102 + 10 * cos(k * 0.78),
          treeY + 8 * j - 1,
          74 + 10 * sin(k * 0.78),
          0.54,
        )
    }
    add(
      town,
      'leaf',
      j % 2 ? 0x4ea772 : 0x88bf4d,
      -102 + 27 * cos(a),
      treeY + 128 + j,
      74 + 27 * sin(a),
      51,
      39,
      47,
    )
    add(
      town,
      'trunk',
      wood,
      -102 + 18 * cos(a),
      treeY + 90,
      74 + 18 * sin(a),
      5,
      50,
      5,
      -0.74 * cos(a),
      0.74 * sin(a),
    )
  }
  const lift = group(scene, -102, treeY, 90)
  add(lift, 'pole', wood, 0, 0, 0, 7, 0.6)
  ring(lift, 0, 0.32, 0, 3.2, gold, true, 0.13)
  ring(lift, 0, 0.33, 0, 2.7, 0xb3ffee, true)
  const lantern = new T.PointLight(0xffcc79, 10, 8)
  lantern.position.set(1, 2.5, 1)
  lift.add(lantern)
  const moon = group(scene)
  for (let i = 0; i < 9; i++) {
    const y = treeY + 98 + Math.min(i, 7) * 0.35
    add(moon, 'box', 0x85e2db, -90 + 4 * i, y - 0.26, 82, 4, 0.52, 4.4)
    ring(moon, -90 + 4 * i, y + 0.04, 82, 1.44, 0xbafff7, true)
  }
  for (let j = 0; j < 8; j++)
    add(
      moon,
      'ball',
      0xffdb66,
      -58 + cos(j * 0.785) * 0.65,
      treeY + 101,
      82 + sin(j * 0.785) * 0.65,
      0.73,
    )
  box(town, wood, -102, treeY + 97.7, 80, 22, 0.6, 13)
  for (let k = 0; k < 8; k++) {
    const x = -111 + k * 2.6
    add(town, 'box', wood, x, treeY + 100, 78, 2.5, 4, 1)
    for (let j = 0; j < 24; j++)
      add(
        town,
        'box',
        [gold, teal, 0xb64c41][j % 3],
        x - 1 + (j % 8) * 0.29,
        treeY + 98.6 + Math.floor(j / 8) * 1.16,
        78.56,
        0.23,
        0.72 + 0.25 * cos(j),
        0.25,
      )
    add(town, 'ball', 0xffdb66, x, treeY + 102.5, 78, 0.58)
  }
  ring(town, -102, treeY + 0.14, 90, 3.8, 0x71fff2, true)
  const turtle = group(scene)
  add(turtle, 'ball', 0x6a9f51, 0, 0, 0, 9, 3, 7)
  add(turtle, 'ball', 0x9aca7a, 5, 0, 0, 2.8, 1.7, 2)
  add(turtle, 'pole', 0x96ba4e, 0, 1.29, 0, 5, 0.5)
  add(turtle, 'trunk', wood, -1, 2.6, 0, 0.34, 2.4)
  add(turtle, 'leaf', 0x41865d, -1, 4, 0, 2.6)
  for (let s of [-1, 1]) {
    add(turtle, 'ball', wood, 5.6, 0.33, s * 0.79, 0.28)
    for (let d of [-1, 1])
      add(turtle, 'ball', 0x519c73, 2 * d, -0.3, 3.6 * s, 1.6, 0.53, 3)
  }
  const deer = group(scene),
    fox = group(scene)
  for (const g of [deer, fox]) {
    add(g, 'ball', ivory, 0, 1, 0, 0.7, 0.76, 1.52)
    add(g, 'trunk', ivory, 0, 1.36, 0.63, 0.54, 1, 0.54, 0, 0.34)
    add(g, 'ball', ivory, 0, 1.8, 0.91, 0.62, 0.56, 0.78)
    for (let s of [-1, 1]) {
      add(g, 'cone', ivory, s * 0.22, 2.13, 0.77, 0.27, 0.54)
      add(g, 'ball', wood, s * 0.21, 1.85, 1.14, 0.085)
      if (g === deer)
        for (let k = 0; k < 3; k++)
          add(
            g,
            'trunk',
            gold,
            s * (0.33 + k * 0.12),
            2.32 + k * 0.1,
            0.66,
            0.08,
            0.91,
            0.08,
            -s * (0.23 + 0.31 * k),
          )
      for (let d of [-1, 1])
        add(g, 'trunk', ivory, s * 0.2, 0.49, d * 0.47, 0.147, 1.02)
    }
  }
  add(
    fox,
    'ball',
    0x79ffff,
    0,
    1.27,
    -0.99,
    0.63,
    0.7,
    1.64,
    0,
    0.55,
  ).material.emissive.set(0x33c6de)
  fox.scale.setScalar(0.52)
  const fish = []
  const lid = new T.Mesh(
    new T.PlaneGeometry(200, 158),
    new T.MeshBasicMaterial({ color: 0x389da9, side: T.BackSide }),
  )
  lid.rotation.x = -Math.PI / 2
  lid.position.set(-10, -0.04, -31)
  water.add(lid)
  add(water, 'rock', 0xffce98, 0, -5, -14, 1.1, 0.56, 0.88)
  for (let j = 0; j < 25; j++) {
    const g = group(water)
    add(g, 'ball', j % 2 ? gold : 0x5cdafa, 0, 0, 0, 0.88, 0.34, 0.22)
    add(g, 'cone', teal, -0.47, 0, 0, 0.47, 0.42, 0.13, -1.57)
    fish.push(g)
  }
  for (let j = 0; j < 14; j++) {
    const x = cos(j * 0.45) * 9,
      z = -14 + sin(j * 0.45) * 9
    add(water, 'pole', 0x8cadab, x, -6, z, 1.4, 6 + sin(j) * 2)
    add(
      water,
      'rock',
      0x4cfde1,
      x,
      -3 + sin(j),
      z,
      0.82,
      1.6,
      0.8,
    ).material.emissive.set(0x24ffcc)
  }
  add(water, 'ball', wood, 12, -6, -5, 4, 3, 12, 1)
  add(water, 'pole', wood, 12, -4, -5, 0.22, 6, 0.22, 0.46)
  for (let j = 0; j < 110; j++) {
    let x = sin(j * 3.1) * 34,
      z = -12 + cos(j * 8) * 31
    add(
      water,
      'cone',
      0x2b956d,
      x,
      height(x, z) + 0.51,
      z,
      0.49,
      2,
      0.56,
      0.27 * sin(j),
    )
  }
  // A covered corridor through the waterfall.
  for (let j = 0; j < 21; j++) {
    const z = -87 - j * 1.35,
      h = height(-48, z)
    for (let s of [-1, 1]) {
      box(town, 0x475066, -48 + 6 * s, h, z, 2, 14, 2)
      add(
        town,
        'rock',
        0x836bfe,
        -48 + s * 4,
        h + 1,
        z,
        1,
        2 + sin(j),
        1,
        0.25 * s,
      ).material.emissive.set(0x6338c7)
    }
    add(town, 'rock', 0x596275, -48, 14 + sin(j) * 0.4, z, 16, 6, 4)
  }
  const caveLight = new T.PointLight(0x72aaff, 23, 10)
  scene.add(caveLight)
  batch(town)
  batch(water)
  const rainGeo = new T.BufferGeometry(),
    pts = new Float32Array(1500 * 3)
  rainGeo.setAttribute('position', new T.BufferAttribute(pts, 3))
  const rain = new T.Points(
    rainGeo,
    new T.PointsMaterial({
      color: 0xddfaff,
      size: 0.088,
      transparent: true,
      opacity: 0.77,
    }),
  )
  rain.frustumCulled = false
  scene.add(rain)
  const rainbow = group(scene, -130, 9, -136)
  ;[0xff977e, 0xffdb96, 0xabebb5, 0x76ceff, 0xd1a2ed].forEach((c, i) =>
    ring(rainbow, 0, 0, 0, 64 + i * 2, c, false, 1),
  )
  const stars = group(scene)
  for (let j = 0; j < 34; j++)
    add(
      stars,
      'box',
      0xfeeb95,
      cos(j) * 120,
      0,
      -85 - j * 4,
      0.16,
      11,
      0.16,
      -0.81,
    )
  const aurora = group(scene)
  for (let i = 0; i < 80; i++) {
    const curtain = add(
      aurora,
      'box',
      i % 2 ? 0x45e6d3 : 0x99fbe4,
      i * 4 - 160,
      90 + 15 * sin(i * 0.27),
      -139 + 20 * cos(i * 0.15),
      4,
      32 + 19 * sin(i * 0.33),
      2,
    )
    curtain.material.transparent = true
    curtain.material.opacity = 0.39
    curtain.material.emissive.set(0x249565)
  }
  batch(stars)
  const train = group(scene)
  for (let j = 0; j < 6; j++) {
    const x = j * 8
    add(train, 'box', teal, x, 0, 0, 7.7, 3, 3)
    add(train, 'box', wood, x, 1.78, 0, 8, 0.6, 3.6)
    for (const s of [-1, 1])
      for (let n = -1; n <= 1; n++) {
        add(train, 'box', 0xffdb66, x + n * 2.35, 0.41, 1.51 * s, 1.6, 1.5, 0.1)
        add(
          train,
          'pole',
          wood,
          x + n * 2.35,
          -1.47,
          1.33 * s,
          1.52,
          0.38,
          1.52,
          0,
          1.57,
        )
      }
  }
  add(train, 'pole', wood, -2, 3, 0, 1.4, 3)
  for (let j = 0; j < 10; j++)
    add(train, 'ball', 0xdfedf4, j * 2, 4 + Math.sqrt(j) * 3, 0, 1 + j * 0.48)
  batch(train)
  function tick(t, b, p, night) {
    moon.visible = night
    const pass = t % 96
    train.visible = pass > 48
    train.position.set(440 - (pass - 48) * 18, 78 + 4 * sin(t * 0.4), -108)
    const w = b.weather
    deer.position.set(-16, height(-16, 53), 53)
    deer.rotation.y = Math.PI
    lift.position.y = treeY + b.lift - 0.3
    turtle.position.set(25 + 17 * sin(t * 0.17), 0.25, -22 + 12 * cos(t * 0.17))
    fox.visible = night
    fox.position.set(-12 - 90 * b.fox, 0, 58 + 32 * b.fox)
    fox.position.y = height(fox.position.x, fox.position.z)
    fox.rotation.y = -1.24
    people.forEach(({ g, x, z }, i) => {
      const f = night ? 0 : 0.68 + 0.25 * sin(t * 0.36 + i)
      g.position.set(
        x + (92 - x) * f,
        0,
        z + (night ? 1 : 6 + cos(t * 0.42 + i) * f),
      )
      g.position.y = height(g.position.x, g.position.z)
      g.rotation.y = sin(t * 0.7 + i)
    })
    fish.forEach((g, i) => {
      const a = t * 0.44 + i
      g.position.set(
        11 * sin(a),
        -3.5 + sin(i * 7 + t),
        -14 + cos(a) * (8 + (i % 6)),
      )
      g.rotation.y = a
    })
    caveLight.position.copy(p)
    caveLight.position.y += 2
    caveLight.visible =
      Math.abs(p.x + 48) < 6 && p.z < -86 && p.z > -116 && p.y < 30
    rain.visible = [2, 3, 5].includes(w) || p.y < -1.2
    rain.position.copy(p)
    if (rain.visible) {
      const bubbles = p.y < -1.2
      rainGeo.setDrawRange(0, bubbles ? 240 : w === 3 ? 1500 : 700)
      for (let i = 0; i < 1500; i++) {
        pts[3 * i] = sin(i * 97) * 15 + sin(t + i)
        pts[3 * i + 1] =
          12 -
          ((i * 13.91 + 10000 + t * (bubbles ? -1 : w === 5 ? 2 : 24)) % 24)
        pts[3 * i + 2] = cos(i * 13.17) * 15
      }
      rainGeo.attributes.position.needsUpdate = true
    }
    rainbow.visible = w === 6
    stars.visible = w === 8
    if (stars.visible)
      stars.children.forEach((m, i) => {
        m.position.y = 150 - ((i * 11 + t * 51) % 140)
        m.position.x = cos(i) * 126 + m.position.y
      })
    aurora.visible = w === 7
    aurora.position.x = 32 * sin(0.22 * t)
  }
  return { tick, people, fox, deer, turtle, lift, treeY }
}
