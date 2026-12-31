import * as T from 'three'
import { sin, cos, hypot, exp, max, min, abs, clamp } from './model.js'
export const trail = (z) =>
  9 + 9 * sin(z * 0.12) + 40 * exp(-((z + 15) ** 2) / 1800)
export function height(x, z) {
  const lake =
    hypot((x + 10) * 0.89, z + 31) + 2 * sin(x * 0.13) + sin(z * 0.23)
  const hill = exp(-((x - 46) ** 2 + (z + 123) ** 2) / 2900)
  const r = hypot(x, z)
  const hills =
    5 +
    3 * sin(0.048 * x + 0.032 * z) +
    2 * cos(0.087 * z) +
    1.4 * sin(x * 0.112 - z * 0.05) +
    0.26 * sin(x * 0.39 + z * 0.24)
  const rise = 15 * exp(-((z - 65) ** 2 + x * x * 0.28) / 600)
  const outer = max(0, r - 145)
  let y =
    hills +
    rise +
    hill * 21 +
    min(1, outer / 200) *
      (30 +
        18 * sin(x * 0.026) * cos(0.023 * z) +
        11 * cos(x * 0.014 + z * 0.03) +
        7 * sin(x * 0.046 + z * 0.052)) +
    max(0, max(abs(x), abs(z)) - 865) * 0.75
  y = min(max(y, 1.9), (lake - 65) * 0.58)
  y = max(
    y,
    -8 + sin(x * 0.23) * cos(z * 0.2),
    6 - hypot(x + 30, z + 40) * 0.68,
  )
  const flat = clamp((hypot(x - 46, z + 123) - 31) / 18, 0, 1)
  y +=
    (15 + 0.025 * (z - 58) - y) * clamp((14 - hypot(x * 0.7, z - 59)) / 7, 0, 1)
  return 24 * (1 - flat) + y * flat
}
export function terrain(scene) {
  const tiles = []
  let mat = new T.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
  })
  const c = new T.Color(),
    green = new T.Color(0x439a51),
    path = new T.Color(0xe4bd7c)
  for (let i = -5; i < 5; i++)
    for (let j = -5; j < 5; j++) {
      const n = max(abs(i + 0.5), abs(j + 0.5)) < 1 ? 200 : 50
      const geo = new T.PlaneGeometry(200, 200, n, n).rotateX(-Math.PI / 2)
      const p = geo.attributes.position,
        colors = []
      for (let a = 0; a < p.count; a++) {
        const x = p.getX(a) + 200 * i + 100,
          z = p.getZ(a) + 200 * j + 100,
          y = height(x, z)
        p.setY(a, y)
        c.set(
          y < -0.4
            ? 0x57b8ae
            : y < 1.6
              ? 0xf9dc98
              : y > 93
                ? 0xf3fbff
                : y > 59
                  ? 0x87909b
                  : 0x96c749,
        )
        if (y >= 1.6 && y < 59) {
          c.lerp(
            green,
            0.32 + 0.19 * sin(x * 0.25 + z * 0.17) + 0.13 * cos(z * 0.53),
          )
          if (z > 28 && z < 160)
            c.lerp(path, clamp(2.42 - abs(x - trail(z)), 0, 1))
        }
        if (abs(x + 48) < 6 && z < -86 && z > -116) c.set(0x474365)
        c.multiplyScalar(0.94 + Math.random() * 0.09)
        colors.push(c.r, c.g, c.b)
      }
      geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      geo.computeVertexNormals()
      let m = new T.Mesh(geo, mat)
      m.position.set(200 * i + 100, 0, 200 * j + 100)
      m.receiveShadow = true
      scene.add(m)
      tiles.push(m)
    }
  return (position, range) => {
    for (const tile of tiles) {
      tile.visible = tile.position.distanceTo(position) < 160 + range * 700
    }
  }
}
export function meadow(scene, uniforms) {
  const g = new T.PlaneGeometry(1, 1, 1, 2).translate(0, 0.5, 0)
  for (let i = 0; i < 6; i++)
    g.attributes.position.setX(
      i,
      g.attributes.position.getX(i) * [0.02, 0.02, 0.67, 0.67, 1, 1][i],
    )
  const mat = new T.MeshLambertMaterial({
    side: T.DoubleSide,
    vertexColors: false,
  })
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms)
    s.vertexShader =
      'uniform float time; uniform vec3 hero; varying float tip;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
 vec3 transformed=position;
 tip=uv.y;
 vec3 place=instanceMatrix[3].xyz+modelMatrix[3].xyz;
 vec2 delta=place.xz-hero.xz;
 transformed.x+=tip*tip*(.65*sin(time*2.+place.x*.5+place.z*.34)+.5+.25*cos(time*4.+place.z*2.));
 transformed.z+=tip*.55*(1.-smoothstep(0.,1.1,length(delta)));
 transformed.y*=1.-smoothstep(24.,35.,length(delta));
 `,
      )
    s.fragmentShader =
      'varying float tip;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n diffuseColor.rgb*=.5+tip*.85;',
      )
  }
  const chunks = new Map(),
    obj = new T.Object3D(),
    col = new T.Color()
  let key = ''
  return (x, z, density) => {
    const X = Math.round(x / 12),
      Z = Math.round(z / 12)
    if (key === [X, Z, density].join()) return
    key = [X, Z, density].join()
    for (let [k, m] of chunks)
      if (
        abs(m.position.x - X * 12) > 36 ||
        abs(m.position.z - Z * 12) > 36 ||
        m.userData.d !== density
      ) {
        scene.remove(m)
        m.dispose()
        chunks.delete(k)
      }
    for (let i = X - 3; i <= X + 3; i++)
      for (let j = Z - 3; j <= Z + 3; j++) {
        let k = i + ',' + j
        if (chunks.has(k)) continue
        let count = Math.floor(density * 1550),
          m = new T.InstancedMesh(g, mat, count)
        m.position.set(i * 12, 0, j * 12)
        m.userData.d = density
        m.receiveShadow = true
        let n = 0
        for (let a = 0; a < count; a++) {
          let u = Math.random() * 12 - 6,
            v = Math.random() * 12 - 6,
            b = u + i * 12,
            f = v + j * 12,
            h = height(b, f)
          if (
            h < 1.44 ||
            h > 60 ||
            (abs(b + 48) < 6 && f < -86 && f > -116) ||
            (abs(b - 92) < 15 && f > 12 && f < 69) ||
            (f > 28 && f < 160 && abs(b - trail(f)) < 2) ||
            hypot(b - 46, f + 123) < 30
          )
            continue
          obj.position.set(u, h - 0.065, v)
          obj.rotation.set(0, Math.random() * 6, 0.44 - Math.random() * 0.88)
          obj.scale.set(
            0.054 + 0.074 * Math.random(),
            0.17 + Math.random() * 0.34,
            0.26,
          )
          obj.updateMatrix()
          m.setMatrixAt(n, obj.matrix)
          m.setColorAt(
            n++,
            col.setHSL(
              0.215 + 0.042 * sin(b * 0.3 + f * 0.23) + Math.random() * 0.034,
              0.66,
              0.29 + Math.random() * 0.27,
            ),
          )
        }
        m.count = n
        m.computeBoundingSphere()
        scene.add(m)
        chunks.set(k, m)
      }
    for (const m of chunks.values()) {
      if (m.userData.capacity === undefined) m.userData.capacity = m.count
      const distance = hypot(m.position.x - x, m.position.z - z)
      m.count = Math.floor(
        m.userData.capacity * (distance > 30 ? 0.18 : distance > 20 ? 0.48 : 1),
      )
    }
  }
}
