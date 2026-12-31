import * as T from 'three'
import { clamp, hypot, abs, min, max, sin, cos } from './model'
import { heavens, wings, islands } from './flight'
import { valley, valleyPlaces } from './valley'

export const clues = [
  '靠近风车的底座，按 F 让围巾唤风。扇叶转动后往北走。',
  '西边的镜子能转动。让金光照到东边的水晶。',
  '钟楼守夜人留下了一句话，长针朝上时，北风会醒来。',
  '从石块西侧靠近，沿金环的方向推动它。',
  '穿过金色圆环下的门，在蓝色水晶旁聆听回声。',
]
export function adventure(scene, add, root, ui, blocks, notice) {
  const p = root.position,
    sky = heavens(scene, add),
    ground = valley(scene, add, blocks)
  const unfold = wings(root, add)
  let b,
    deck = -1,
    flight = false,
    carry = null,
    wind = null,
    coast = 0,
    ride = false,
    action = '',
    steer = 0
  const pulse = new T.Mesh(
    new T.TorusGeometry(1, 0.03, 6, 56),
    new T.MeshBasicMaterial({ color: 0xbffff7, transparent: true }),
  )
  pulse.rotation.x = Math.PI / 2
  scene.add(pulse)
  let power = 0
  const haze = new T.Color(0x8996a9),
    aqua = new T.Color(0x08738a)
  const near = (x, z, r = 3) => hypot(p.x - x, p.z - z) < r
  const near3 = (g) => p.distanceTo(g.position) < 3.6
  const night = () => ui.hour < 6 || ui.hour > 18
  const mark = (name) => {
    if (!ui.seen.includes(name)) {
      ui.seen.push(name)
      notice(name)
    }
  }
  const boats = [sky.body, ground.turtle, ground.lift]
  const previous = new T.Vector3()
  function reset(data) {
    ui.book = {
      seals: [],
      mirror: 6,
      clock: 8,
      block: 0,
      open: 0,
      lift: 0,
      up: false,
      fox: 0,
      weather: 0,
      timer: 85,
      age: 0,
      blue: false,
      photos: [],
      notes: [],
      ...data.book,
    }
    b = ui.book
    ride = !!data.book?.ride
    flight = !!data.book?.flight
    carry = null
    wind = null
    coast = 0
    deck = -1
    steer = 0
    action = ''
    power = 0
    ui.hint = ''
    ui.prompt = ''
    ui.notice = ''
    tick(0, false)
  }
  function note(s) {
    if (!b.notes.includes(s)) b.notes.push(s)
    notice(s)
  }
  function seal(i) {
    if (b.seals.includes(i)) return
    b.seals.push(i)
    note(
      [
        '风车重新转动，北侧升起风柱',
        '镜中晨光唤醒了北风',
        '午夜钟声在云海回荡',
        '鲸歌港的浮石归位了',
      ][i],
    )
  }
  function interact(k) {
    if (k === 'KeyF') {
      power = 1
      pulse.position.copy(p)
      pulse.position.y += 1
      if (deck === 0 && near(7, -21, 6)) seal(0)
      else if (near(-102, 90, 6)) b.up = false
      else notice('围巾指向风的来处')
      return
    }
    if (!action) return
    switch (action) {
      case '转动镜面':
        b.mirror = (b.mirror + 1) % 8
        if (b.mirror === 2) seal(1)
        break
      case '拨动时针':
        b.clock = (b.clock + 1) % 12
        if (!b.clock) seal(2)
        break
      case '推动浮石':
        b.block = clamp(b.block + (p.x <= b.block + 0.4 ? 1 : -1) * 1.5, -6, 6)
        if (b.block === 6) seal(3)
        break
      case '触碰记忆水晶':
        b.blue = true
        mark('天青翼')
        note('最后一艘飞船化成了鲸，守候归来的旅人。')
        break
      case '升降树梯':
        b.up = !b.up
        break
      case '骑上白鹿':
        ride = true
        break
      case '离开白鹿':
        ride = false
        break
      case '与镇民交谈':
        note(
          [
            '鲸歌港的金环在石块东边。',
            '瀑布后有条水晶小径。',
            '白鹿等在山坡西侧。',
            '狐狸只在夜里出来。',
            '飞过钟楼前，先让指针朝上。',
            '顺着湖底的鱼群，能找到旧神殿。',
          ][ground.people.findIndex((v) => near3(v.g))],
        )
        break
      case '拾取贝壳':
        note('航海日志 · 湖底曾经是天空城的港口。')
        mark('螺纹贝壳')
        break
      case '阅读洞壁':
        note('石刻 · 树下的圆盘能把旅人送上树冠。')
        mark('月辉石刻')
        break
      case '翻阅藏书':
        note('树冠手记 · 入夜后，沿发光的浮石向东走。')
        break
      case '收集月桂':
        mark('月桂花')
        note('一枚会发光的种子，藏在夜色里。')
        break
    }
  }
  function tick(dt, active) {
    if (active) {
      power = max(0, power - dt * 1.35)
      b.age += dt
      b.timer -= dt
      if (b.timer <= 0) {
        b.weather =
          b.weather === 2 || b.weather === 3
            ? 6
            : night()
              ? 7 + Math.floor(Math.random() * 2)
              : Math.floor(Math.random() * 6)
        b.timer = 55 + Math.random() * 65
      }
      if (night() && ground.fox.position.distanceTo(p) < 8)
        b.fox = min(1, b.fox + dt * 0.036)
      if (b.seals.length === 4) b.open = min(7, b.open + dt * 4)
      b.lift = clamp(b.lift + dt * (b.up ? 10 : -10), 0, 98)
    }
    if (carry) previous.copy(carry.position)
    pulse.visible = power > 0
    pulse.scale.setScalar(0.3 + 7 * (1 - power))
    pulse.material.opacity = power
    sky.tick(b.age, b)
    ground.tick(b.age, b, p, night())
    if (carry && active) p.add(carry.position).sub(previous)
    if (ride) {
      ground.deer.position.copy(p)
      ground.deer.rotation.y = root.rotation.y
    }
  }
  function surface(x, y, z) {
    let h = sky.surface(x, y, z)
    if (
      night() &&
      abs(z - 82) < 2.2 &&
      x > -92 &&
      x < -54 &&
      y > ground.treeY + 97
    ) {
      const top =
        ground.treeY + 98 + Math.min(7, Math.floor((x + 92) / 4)) * 0.35
      if (y > top - 0.8) h = max(h, top)
    }
    for (const obj of [ground.turtle, ground.lift]) {
      const q = obj.position,
        isLift = obj === ground.lift
      const top = q.y + (isLift ? 0.3 : 1.54)
      if (y >= top - 0.64 && hypot(x - q.x, z - q.z) < (isLift ? 3.5 : 2.5))
        h = max(h, top)
    }
    return h
  }
  function fly(dt, v, keys, yaw, pitch) {
    steer = Number(keys.has('KeyD')) - Number(keys.has('KeyA'))
    coast = max(0, coast - dt)
    if (!wind && !coast)
      wind = sky.wind.find(
        (w) =>
          w.g.visible &&
          near(0, w.z, 5.25) &&
          p.y > w.bottom - 2 &&
          p.y < w.top - 1,
      )
    if (wind) {
      if (keys.has('KeyS')) {
        wind = null
        coast = 2
      } else if (p.y >= wind.top - 0.03) {
        p.y = wind.top
        wind = null
        coast = 1.1
      } else {
        v.set(-p.x * 4, 0, (wind.z - p.z) * 4)
        return min(22, (wind.top - p.y) / dt)
      }
    }
    const dive = clamp(pitch - 0.15, -0.5, 1)
    const speed = keys.has('KeyS') ? 5 : keys.has('KeyW') ? 17 : 13
    v.set(
      -sin(yaw) + steer * cos(yaw) * 0.72,
      0,
      -cos(yaw) - steer * sin(yaw) * 0.72,
    )
      .normalize()
      .multiplyScalar(speed + dive * 6)
    return -speed * (0.178 + max(0, dive) * 0.52 + min(0, dive) * 0.09)
  }
  function after(dt, air, swim, sailing) {
    if (!air) {
      flight = false
      wind = null
    }
    if (air || swim || sailing) ride = false
    carry = null
    deck = -1
    action = ''
    if (!air && !swim && !sailing) {
      deck = sky.decks.findIndex(
        (d) => near(0, d.z, d.r) && abs(p.y - d.g.position.y) < 0.45,
      )
      if (deck >= 0) {
        carry = sky.decks[deck].g
        mark(islands[deck])
      } else if (
        abs(p.x) < 2.5 &&
        p.z > -206 &&
        p.z < -195 &&
        abs(p.y - sky.decks[3].g.position.y) < 0.45
      ) {
        deck = 3
        carry = sky.decks[3].g
      }
      for (let obj of boats) {
        const q = obj.position,
          lift = obj === ground.lift,
          whale = obj === sky.body
        if (
          near(q.x, q.z, lift ? 3.5 : whale ? 5 : 2.5) &&
          abs(p.y - q.y - (lift ? 0.3 : whale ? 7.05 : 1.54)) < 0.32
        ) {
          carry = obj
          if (lift) action = '升降树梯'
          else mark(whale ? '云海巨鲸' : '苔背陆龟')
        }
      }
      if (deck === 1 && near(-4, -86) && !b.seals.includes(1))
        action = '转动镜面'
      if (deck === 2 && near(-7, -154, 5) && !b.seals.includes(2))
        action = '拨动时针'
      if (deck === 3 && near(b.block, -222) && !b.seals.includes(3))
        action = '推动浮石'
      if (deck === 4 && near(0, -303, 4)) action = '触碰记忆水晶'
      if (near3(ground.deer)) action = '骑上白鹿'
      if (ride) action = '离开白鹿'
      if (ground.people.some((v) => near3(v.g))) action = '与镇民交谈'
      if (near(-48, -106, 5)) action = '阅读洞壁'
      if (p.y > 98 && near(-102, 80, 7)) action = '翻阅藏书'
      if (night() && p.y > 98 && near(-57, 82, 3)) action = '收集月桂'
    }
    if (swim && p.y < -3 && near(0, -14, 6)) action = '拾取贝壳'
    if (p.y < 80) {
      valleyPlaces.forEach(([name, x, z], i) => {
        if (near(x, z, [19, 23, 9, 10][i]) && (i !== 3 || p.y < -2)) mark(name)
      })
      if (night() && ground.fox.position.distanceTo(p) < 8) mark('月光狐狸')
      if (near(22, 123, 14)) mark('金盏花')
      if (near(-30, -40, 6)) mark('星落树')
    }
    if (ride) mark('森林白鹿')
    if (carry === sky.body) ui.hint = '云鲸巡游　跳起后按空格离开鲸背'
    else if (near(-102, 90, 6) && p.y < 10 && !action) ui.hint = '按 F 唤回树梯'
    else if (deck === 3 && p.z > -214)
      ui.hint = '云鲸每 48 秒在南侧栈桥停靠一次'
    else if (deck >= 0 && b.seals.includes(deck))
      ui.hint = '北侧风柱已开启　跳起后再按空格'
    else
      ui.hint = wind
        ? '乘风上升　N 对准航路　S 离开气流'
        : flight
          ? '滑翔　A / D 转向　低头俯冲　空格收翼'
          : swim
            ? 'C 下潜　空格上浮'
            : deck >= 0
              ? clues[deck]
              : air
                ? '空格展开滑翔翼'
                : near(0, 42, 9)
                  ? '连按两次空格，乘风升空'
                  : ''
    ui.altitude = Math.round(p.y)
    return action
  }
  function render(dt, cam) {
    unfold(dt, flight, steer, b.blue)
    const underwater = clamp(-cam.position.y * 1.6, 0, 1)
    const fog = scene.fog
    if (b.weather === 4) fog.density *= 3
    if ([1, 2, 3].includes(b.weather)) fog.color.lerp(haze, 0.67)
    fog.color.lerp(aqua, underwater)
    fog.density += underwater * 0.051
  }
  return {
    reset,
    tick,
    render,
    after,
    surface,
    fly,
    interact,
    get flight() {
      return flight
    },
    get ride() {
      return ride
    },
    get lifting() {
      return !!wind
    },
    get onWhale() {
      return carry === sky.body
    },
    toggle() {
      flight = !flight
      wind = null
      coast = 0
    },
    save() {
      return { ...b, ride, flight }
    },
  }
}
