import * as T from 'three'
import {
  builder,
  traveler,
  clamp,
  sin,
  cos,
  hypot,
  abs,
  max,
  min,
} from './model'
import { terrain, meadow, height } from './terrain'
import { world, places } from './world'
import { environment } from './sky'
import { adventure } from './adventure'

export function start(canvas, ui) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(54, 1, 0.08, 1600)
  const add = builder(),
    { root, animate } = traveler(scene, add),
    p = root.position
  const u = { hero: { value: p }, time: { value: 0 } }
  const sky = environment(scene, add, u)
  const updateTerrain = terrain(scene)
  const grass = meadow(scene, u),
    land = world(scene, add, u)
  const quest = adventure(scene, add, root, ui, land.blocks, notice)
  const cells = new Map()
  const key = (x, z) => Math.floor(x / 10) + ',' + Math.floor(z / 10)
  for (let b of land.blocks) {
    for (let x = b.x - b.w - 1; x < b.x + b.w + 11; x += 10)
      for (let z = b.z - b.d - 1; z < b.z + b.d + 11; z += 10) {
        let k = key(x, z)
        if (!cells.has(k)) cells.set(k, [])
        cells.get(k).push(b)
      }
  }
  function floor(x, y, z, cam = false) {
    let ground = max(height(x, z), quest.surface(x, y, z))
    for (let b of cells.get(key(x, z)) || []) {
      const r = cam ? 0.15 : 0.31
      if (
        abs(x - b.x) < b.w + r &&
        abs(z - b.z) < b.d + r &&
        y + (cam ? 0.1 : 1.75) > b.y - b.h
      )
        ground = max(ground, b.y + b.h)
    }
    return ground
  }
  let yaw = 0,
    pitch = 0.23,
    dist = 6.9,
    vy = 0,
    air = false,
    sit = false,
    swim = false,
    sailing = false,
    lit = false
  let t = 0,
    last = 0,
    frame,
    saveAt = 0,
    titleEnd = 0,
    action = '',
    area = '',
    drag = false,
    quality = ''
  let session = false,
    bench = false,
    follow = 7.6
  const keys = new Set(),
    velocity = new T.Vector3(),
    aim = new T.Vector3(),
    offset = new T.Vector3(),
    photo = new T.Vector3()
  const abort = new AbortController()
  const on = (el, event, fn) =>
    el.addEventListener(event, fn, { signal: abort.signal })
  const config = ui.config
  const resize = () => {
    renderer.setPixelRatio(min(devicePixelRatio, [0.82, 1, 1.6][config.level]))
    renderer.setSize(innerWidth, innerHeight, false)
    renderer.shadowMap.enabled = config.shadows
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  on(window, 'resize', resize)
  function reset(data = {}) {
    p.set(data.x ?? 0, data.y ?? height(0, 58), data.z ?? 58)
    root.rotation.y = Math.PI
    velocity.set(0, 0, 0)
    yaw = data.yaw ?? 0
    pitch = 0.115
    dist = 7.6
    vy = 0
    air = sit = swim = false
    lit = data.lit ?? false
    ui.hour = data.hour ?? 10
    ui.seen = data.seen ?? []
    sailing = data.sailing ?? false
    land.boat.position.set(data.bx ?? 0, 0, data.bz ?? 21)
    area = ''
    action = ''
    ui.hidden = false
    bench = false
    quest.reset(data)
  }
  reset()
  function save() {
    if (!session) return
    localStorage.setItem(
      'windfield1',
      JSON.stringify({
        x: p.x,
        y: p.y,
        z: p.z,
        yaw,
        hour: ui.hour,
        seen: ui.seen,
        book: quest.save(),
        lit,
        sailing,
        bx: land.boat.position.x,
        bz: land.boat.position.z,
      }),
    )
    ui.saved = true
  }
  function play(resume) {
    reset(resume ? JSON.parse(localStorage.getItem('windfield1')) || {} : {})
    session = true
    ui.mode = 'play'
    save()
    sound()
  }
  let ctx, gain
  function sound() {
    if (ctx) return ctx.resume()
    ctx = new AudioContext()
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate),
      samples = buffer.getChannelData(0)
    for (let i = 1; i < samples.length; i++)
      samples[i] = 0.965 * samples[i - 1] + 0.035 * (Math.random() * 2 - 1)
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true
    gain = ctx.createGain()
    gain.gain.value = 0
    src.connect(gain).connect(ctx.destination)
    src.start()
  }
  function notice(title) {
    ui.notice = title
    titleEnd = t + 3
  }
  function interact() {
    if (action === '坐上长椅' || action === '起身') {
      bench = !bench
      sit = bench
      if (bench) {
        p.set(-4, height(-4, 56) + 0.37, 56)
        root.rotation.y = Math.PI
      }
    }
    if (action === '登船') {
      sailing = true
      sit = false
      p.copy(land.boat.position)
      p.y = 0.62
    }
    if (action === '离船') {
      for (const [x, z] of [
        [2, 0],
        [-2, 0],
        [0, 2.8],
        [0, -2.8],
      ]) {
        if (floor(p.x + x, p.y, p.z + z) < 1.1) {
          p.x += x
          p.z += z
          sailing = false
          air = true
          break
        }
      }
    }
    if (action === '点燃营火' || action === '熄灭营火') lit = !lit
    if (action === '阅读石碑') notice('风会记住每一位远行的人')
    quest.interact('KeyE')
  }
  function mode(next) {
    if (next === 'photo') {
      photo.copy(camera.position)
      ui.hidden = false
    }
    if (next !== 'play' && next !== 'photo') document.exitPointerLock?.()
    keys.clear()
    ui.mode = next
  }
  on(window, 'keydown', (e) => {
    if (e.repeat || ui.mode === 'menu') return
    if (ui.mode === 'settings' || ui.mode === 'confirm') {
      if (e.code === 'Escape') mode(ui.mode === 'settings' ? ui.back : 'menu')
      return
    }
    const k = e.code
    if (k === 'KeyJ' && ['play', 'journal'].includes(ui.mode)) {
      mode(ui.mode === 'play' ? 'journal' : 'play')
      return
    }
    if (k === 'Escape') {
      mode(ui.mode === 'play' ? 'pause' : 'play')
      return
    }
    if (k === 'KeyM' && ['play', 'map'].includes(ui.mode)) {
      mode(ui.mode === 'map' ? 'play' : 'map')
      return
    }
    if (!['play', 'photo'].includes(ui.mode)) return
    keys.add(k)
    if (k === 'KeyP') mode(ui.mode === 'play' ? 'photo' : 'play')
    if (k === 'KeyH') ui.hidden = !ui.hidden
    if (k === 'Enter' && ui.mode === 'photo') {
      renderer.render(scene, camera)
      const link = document.createElement('a')
      link.download = 'Windfield-' + Date.now() + '.png'
      link.href = canvas.toDataURL('image/png')
      const thumb = document.createElement('canvas')
      thumb.width = 240
      thumb.height = 144
      thumb.getContext('2d').drawImage(canvas, 0, 0, 240, 144)
      ui.book.photos.unshift(thumb.toDataURL('image/jpeg', 0.78))
      ui.book.photos.splice(6)
      link.click()
    }
    if (ui.mode === 'photo') return
    if (k === 'KeyC' && !air && !swim && !sailing && !quest.ride) {
      sit = !sit
      bench = false
    }
    if (k === 'KeyF') quest.interact(k)
    if (k === 'KeyN') {
      yaw = 0
      pitch = 0.115
    }
    if (k === 'Space' && air && !swim && !sailing) {
      quest.toggle()
      vy = 0
    } else if (k === 'Space' && !air && !swim && !sailing) {
      bench = sit = false
      vy = 7.6
      air = true
    }
    if (k === 'KeyE') interact()
  })
  on(window, 'keyup', (e) => keys.delete(e.code))
  on(window, 'blur', () => {
    keys.clear()
    drag = false
    save()
  })
  on(document, 'pointerlockchange', () => {
    if (!document.pointerLockElement && ui.mode === 'play') mode('pause')
  })
  on(window, 'pagehide', save)
  on(canvas, 'pointerdown', () => {
    if (['photo', 'play'].includes(ui.mode)) {
      drag = true
      canvas.requestPointerLock?.()?.catch(() => {})
    }
  })
  on(window, 'pointerup', () => (drag = false))
  on(window, 'mousemove', (e) => {
    if (!drag && document.pointerLockElement !== canvas) return
    yaw -= e.movementX * 0.003 * config.sensitivity
    pitch = clamp(pitch + e.movementY * 0.003 * config.sensitivity, -0.97, 1.32)
  })
  on(canvas, 'wheel', (e) => {
    dist = clamp(dist + e.deltaY * 0.006, 2.4, 15)
  })
  function step(dt) {
    const input = (k) => Number(keys.has(k)),
      forward = input('KeyW') - input('KeyS'),
      side = input('KeyD') - input('KeyA')
    const v = new T.Vector3(side, 0, -forward)
      .normalize()
      .applyAxisAngle(new T.Vector3(0, 1, 0), yaw)
    if (ui.mode === 'photo') {
      v.y = input('Space') - input('KeyC')
      photo.addScaledVector(v, dt * 12)
      photo.y = max(height(photo.x, photo.z) + 0.4, photo.y)
      return
    }
    const speed = quest.ride
      ? 16
      : sailing
        ? 10
        : swim
          ? 4
          : keys.has('ShiftLeft') || keys.has('ShiftRight')
            ? 10
            : 4.7
    if (quest.flight) {
      vy = quest.fly(dt, v, keys, yaw, pitch)
      velocity.lerp(v, 1 - expDecay(dt))
    } else velocity.lerp(v.multiplyScalar(speed), 1 - expDecay(dt))
    if ((forward || side || quest.flight) && !quest.lifting) {
      sit = bench = false
      const turn = Math.atan2(velocity.x, velocity.z) - root.rotation.y
      root.rotation.y += Math.atan2(sin(turn), cos(turn)) * min(1, dt * 14)
    }
    for (let axis of ['x', 'z']) {
      let before = p[axis]
      p[axis] = clamp(before + velocity[axis] * dt, -980, 980)
      if (
        floor(p.x, p.y, p.z) >
        (sailing ? -0.32 : p.y + (swim ? 1.4 : quest.ride ? 0.95 : 0.56))
      )
        p[axis] = before
    }
    const ground = floor(p.x, p.y, p.z)
    if (bench) {
      p.y = height(-4, 56) + 0.37
      vy = 0
    } else if (sailing) {
      p.y = 0.62
      land.boat.position.set(p.x, 0, p.z)
      land.boat.rotation.y = root.rotation.y
      air = swim = false
      vy = 0
    } else {
      if (!quest.flight) vy -= 20 * dt
      if (swim) vy = 4 * (input('Space') - input('KeyC'))
      p.y += vy * dt
      swim = ground < -0.5 && (swim || p.y <= -0.5)
      if (swim) {
        p.y = clamp(p.y, ground, -0.5)
        vy = 0
        air = false
      } else if (p.y <= ground || (!air && p.y < ground + 0.48)) {
        p.y = ground
        vy = 0
        air = false
      } else air = true
    }
    action = sailing
      ? '离船'
      : hypot(p.x - land.boat.position.x, p.z - land.boat.position.z) < 4
        ? '登船'
        : hypot(p.x - 5, p.z - 55) < 3
          ? lit
            ? '熄灭营火'
            : '点燃营火'
          : hypot(p.x - 135, p.z + 48) < 4
            ? '阅读石碑'
            : ''
    if (hypot(p.x + 4, p.z - 56) < 1.9) action = bench ? '起身' : '坐上长椅'
    if (p.y > 65 || p.y < -1.5) action = ''
    ui.prompt = quest.after(dt, air, swim, sailing) || action
    const place =
      places.find(
        ([, x, z], i) =>
          hypot(x - p.x, z - p.z) < [17, 24, 10, 30, 15, 12, 17, 14, 26][i],
      ) ||
      ((swim || sailing) && places[1])
    if (p.y < 65 && p.y > -1.5 && place && area !== place[0]) {
      area = place[0]
      notice(area)
      if (!ui.seen.includes(area)) ui.seen.push(area)
    }
    if (t > saveAt) {
      saveAt = t + 6
      save()
    }
  }
  function expDecay(dt) {
    return Math.exp(-dt * 12)
  }
  function draw(ms) {
    const dt = min(0.05, (ms - last) / 1000)
    last = ms
    const menu =
      ui.mode === 'menu' || (ui.mode === 'settings' && ui.back === 'menu')
    const active = ui.mode === 'play' || ui.mode === 'photo'
    if (quality !== [config.level, config.shadows].join()) {
      resize()
      quality = [config.level, config.shadows].join()
    }
    if (gain) gain.gain.value = active ? config.volume * 0.49 : 0
    if (menu || active) t += dt
    quest.tick(menu || ui.mode === 'play' ? dt : 0, ui.mode === 'play' || menu)
    if (active) {
      if (config.cycle) ui.hour = (ui.hour + dt * 0.026) % 24
      step(dt)
    }
    u.time.value = t
    if (t > titleEnd) ui.notice = ''
    const angle = menu ? 0.032 * sin(t * 0.17) : yaw
    const tilt = menu
      ? 0.065
      : quest.onWhale && ui.mode === 'play'
        ? pitch + 0.22
        : pitch
    offset.set(sin(angle) * cos(tilt), sin(tilt), cos(angle) * cos(tilt))
    root.visible = ui.mode !== 'photo'
    if (!root.visible) {
      camera.position.copy(photo)
      aim.copy(photo).sub(offset)
    } else {
      aim.copy(p)
      aim.y += swim ? 1.02 : menu ? 2.45 : min(2.08, 1.05 + dist * 0.14)
      if (menu) aim.x -= min(1.72, 1.38 * camera.aspect)
      let length = menu
        ? 7.2
        : quest.onWhale
          ? dist + 16
          : quest.flight
            ? dist + 3
            : dist
      for (let r = 0.45; r < length; r += 0.18) {
        const x = aim.x + r * offset.x,
          z = aim.z + r * offset.z,
          y = aim.y + r * offset.y
        if (y < max(swim ? -20 : 0, floor(x, y, z, true)) + 0.15) {
          length = r - 0.16
          break
        }
      }
      follow = menu
        ? length
        : min(length, T.MathUtils.damp(follow, length, 8, dt))
      camera.position.copy(aim).addScaledVector(offset, follow)
    }
    camera.lookAt(aim)
    const fov = T.MathUtils.damp(camera.fov, quest.flight ? 69 : 54, 5, dt)
    if (abs(camera.fov - fov) > 0.0001) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    animate(
      t,
      active || menu ? dt : 0,
      menu ? 0 : velocity.length(),
      air,
      swim,
      sit || sailing,
      quest.flight,
      quest.ride,
    )
    updateTerrain(camera.position, config.range)
    grass(p.x, p.z, config.grass)
    const daylight = sky(camera, ui.hour, t, config.range, ui.book.weather)
    land.update(t, lit, config.range, daylight)
    quest.render(dt, camera)
    ui.x = p.x
    ui.z = p.z
    ui.heading = (-yaw * 180) / Math.PI
    renderer.render(scene, camera)
    frame = requestAnimationFrame(draw)
  }
  frame = requestAnimationFrame(draw)
  return {
    play,
    save,
    mode,
    home() {
      save()
      session = false
      reset()
      mode('menu')
    },
    dispose() {
      cancelAnimationFrame(frame)
      abort.abort()
      ctx?.close()
      scene.traverse((m) => {
        m.geometry?.dispose()
        m.material?.map?.dispose()
        m.material?.dispose()
        if (m.isInstancedMesh) m.dispose()
        m.shadow?.dispose()
      })
      renderer.dispose()
    },
  }
}
