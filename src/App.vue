<script setup>
import { onMounted, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { start } from './game/game'
import { places } from './game/world'
import { islands } from './game/flight'
import { clues } from './game/adventure'
import { valleyPlaces, weather } from './game/valley'
const atlas = [...places, ...valleyPlaces]
const fieldGuide = {
  云海巨鲸: '每隔 48 秒停靠鲸歌港南侧栈桥，停留 8 秒。',
  月光狐狸: '夜里循着蓝色尾光走。你落后时，它会停下来等。',
  森林白鹿: '山坡西侧的长角旅伴。按 E 骑乘或下鹿。',
  苔背陆龟: '在翡翠湖东边划水，背上的草坪可以落脚。',
  星落树: '湖心岛上唯一的一棵树，远远看去像一把伞。',
  金盏花: '南方山谷的金色小花，花瓣藏在长草中。',
  月桂花: '月光铺出的小径尽头，有一朵夜里才开的花。',
}
import { height, trail } from './game/terrain'
function paintMap(el) {
  if (!el) return
  const ctx = el.getContext('2d')
  for (let i = 0; i < 360; i++)
    for (let j = 0; j < 360; j++) {
      const x = i - 180,
        z = j - 180,
        y = height(x, z)
      ctx.fillStyle =
        y < 0
          ? 'hsl(184 46% ' + (59 + y) + '%)'
          : y < 1.6
            ? '#ebd495'
            : z > 28 && z < 160 && Math.abs(x - trail(z)) < 1.7
              ? '#e7c576'
              : 'hsl(' +
                (114 - y * 1.6) +
                ' 30% ' +
                (54 +
                  y * 0.7 +
                  (height(x + 1, z) - y) * 9 -
                  (y % 5 < 0.38 ? 4 : 0)) +
                '%)'
      ctx.fillRect(i, j, 1, 1)
    }
  ctx.fillStyle = '#77583d'
  ctx.fillRect(225, 87, 2, 55)
  ctx.fillRect(179, 204, 3, 11)
}
const canvas = ref()
const u = reactive({
  mode: 'menu',
  saved: !!localStorage.windfield1,
  hidden: false,
  hour: 10,
  heading: 0,
  seen: [],
  config: {
    level: 1,
    grass: 1,
    range: 1,
    shadows: true,
    sensitivity: 1,
    volume: 0.28,
    cycle: true,
    ...JSON.parse(localStorage.windfieldSettings || '{}'),
  },
})
const cfg = u.config
let game
watch(cfg, () => (localStorage.windfieldSettings = JSON.stringify(cfg)))
function settings() {
  u.back = u.mode
  game.mode('settings')
}
function preset() {
  cfg.grass = [0.38, 1, 1.56][cfg.level]
  cfg.range = [0.6, 1, 1.5][cfg.level]
  cfg.shadows = cfg.level > 0
}
onMounted(() => (game = start(canvas.value, u)))
onBeforeUnmount(() => game.dispose())
</script>

<template>
  <canvas ref="canvas"></canvas>
  <main v-if="u.mode === 'menu'">
    <section>
      <svg
        class="crest"
        viewBox="0 0 230 58"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
      >
        <path
          d="M1 47h64l26-17 13 7 15-14 40 24h70M80 47l25-11m4 10 18-17m-31 18h43m-31 6h13"
        />
        <circle cx="115" cy="21" r="10" fill="currentColor" stroke="none" />
        <path
          v-for="i in 11"
          :key="i"
          d="M115 7V2"
          :transform="'rotate(' + (i * 18 - 108) + ' 115 21)'"
        />
      </svg>
      <h1>风之原野</h1>
      <div class="english">失落的天空之境</div>
      <nav>
        <button v-if="u.saved" class="primary" @click="game.play(true)">
          继续旅行
        </button>
        <button
          :class="{ primary: !u.saved }"
          @click="u.saved ? game.mode('confirm') : game.play(false)"
        >
          <svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M3 22 9 12l8-6-7 8-1 4c7 0 11-7 12-16C7 3 6 9 7 14L2 21z"
            /></svg
          >开始旅行
        </button>
        <button @click="settings">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            width="21"
            height="21"
          >
            <path d="M2 7h6m4 0h10M2 17h11m4 0h5" />
            <circle cx="10" cy="7" r="2.6" />
            <circle cx="15" cy="17" r="2.6" /></svg
          >游戏设置
        </button>
      </nav>
    </section>
    <small>✧　WINDFIELD　·　THE LOST SKY</small>
  </main>
  <template v-else-if="['play', 'photo'].includes(u.mode)">
    <div class="hud" v-if="!u.hidden">
      <div class="compass">
        ─　{{
          ['北', '东北', '东', '东南', '南', '西南', '西', '西北'][
            ((Math.round(u.heading / 45) % 8) + 8) % 8
          ]
        }}　─
      </div>
      <div class="travel">
        ✧　{{ weather[u.book.weather] }}　·　{{ u.altitude }} m　　J 手册
      </div>
      <div class="place" v-if="u.notice">{{ u.notice }}</div>
      <div class="hint" v-if="u.mode === 'photo'">
        自由拍照　WASD 移动　空格 / C 升降　Enter 保存照片　H 隐藏界面　P 返回
      </div>
      <div class="hint" v-else-if="u.prompt">E　{{ u.prompt }}</div>
      <div class="hint" v-else-if="u.hint">{{ u.hint }}</div>
      <div v-else class="hint">
        WASD 移动　Shift 奔跑　双击空格滑翔　点击转动视角　M 地图　Esc 菜单
      </div>
    </div>
  </template>
  <div v-else class="overlay">
    <article class="journal" v-if="u.mode === 'journal'">
      <div class="folio">W I N D F I E L D　 /　旅 行 手 记</div>
      <h2>风从哪里来</h2>
      <p>
        从风语草原朝北走，找到盘旋的金叶，连按两次空格。按 N 对准北方，松开方向键，布翼会带你飞向第一座岛。
      </p>
      <h3>云上航路　{{ u.book.seals.length }} / 4</h3>
      <div v-for="(name, i) in islands" class="route">
        <strong>{{ u.book.seals.includes(i) ? '◆' : '◇' }} {{ name }}</strong
        ><span>{{
          u.seen.includes(name) || i === 0 || u.book.seals.includes(i - 1)
            ? clues[i]
            : '云雾深处，尚未抵达'
        }}</span>
      </div>
      <h3>原野见闻</h3>
      <p>
        {{
          u.seen.filter((name) => !fieldGuide[name]).join('　·　') ||
          '等待第一场相遇'
        }}
      </p>
      <h3>动植物图鉴</h3>
      <div
        v-for="name in u.seen.filter((name) => fieldGuide[name])"
        class="route"
      >
        <strong>{{ name }}</strong
        >{{ fieldGuide[name] }}
      </div>
      <p v-if="!u.seen.some((name) => fieldGuide[name])">
        走近花草，或试着结识林间的动物。
      </p>
      <p v-for="line in u.book.notes">✧ {{ line }}</p>
      <p>
        按 C
        潜入翡翠湖，空格上浮。夜里去山坡西边找狐狸。遇到白鹿、树梯或镇民时按 E
        互动。
      </p>
      <label
        >天空气象<select v-model="u.book.weather" @change="u.book.timer = 90">
          <option v-for="(w, i) in weather" :value="i">{{ w }}</option>
        </select></label
      >
      <label v-if="u.seen.includes('天青翼')"
        >天青翼<input type="checkbox" v-model="u.book.blue"
      /></label>
      <h3>沿途照片</h3>
      <p v-if="!u.book.photos.length">
        按 P 自由取景，Enter 保存。这里收录最近六张。
      </p>
      <img v-for="src in u.book.photos" :src="src" alt="旅行照片" />
      <button @click="game.mode('play')">合上手册　J</button>
    </article>
    <article v-else-if="u.mode === 'pause'">
      <h2>旅途小憩</h2>
      <p>
        鼠标滚轮调整距离，E 互动，C 坐下<br />P 拍照，H 隐藏界面，M 查看地图
      </p>
      <button class="primary" @click="game.mode('play')">继续旅行</button>
      <button @click="game.mode('journal')">旅行手册</button>
      <button @click="settings">游戏设置</button>
      <button @click="game.home()">保存并返回主页</button>
    </article>
    <article v-else-if="u.mode === 'confirm'">
      <h2>重新出发</h2>
      <p>开始新旅行会覆盖上次的存档。</p>
      <button @click="game.play(false)">开始新旅行</button
      ><button @click="game.mode('menu')">取消</button>
    </article>
    <article v-else-if="u.mode === 'settings'">
      <h2>游戏设置</h2>
      <label
        >画质<select v-model="cfg.level" @change="preset">
          <option v-for="(q, i) in ['低', '中', '高']" :value="i">
            {{ q }}
          </option>
        </select></label
      >
      <label
        v-for="[key, name, limit] in [
          ['grass', '草地密度', 2],
          ['range', '渲染距离', 1.6],
          ['sensitivity', '视角灵敏度', 2],
          ['volume', '环境音量', 1],
        ]"
        >{{ name
        }}<input
          type="range"
          :min="key === 'volume' ? 0 : 0.1"
          :max="limit"
          step=".05"
          v-model.number="cfg[key]"
      /></label>
      <label>实时阴影<input type="checkbox" v-model="cfg.shadows" /></label>
      <label>昼夜循环<input type="checkbox" v-model="cfg.cycle" /></label>
      <label
        >时间　{{ Math.floor(u.hour) }} 时<input
          type="range"
          min="0"
          max="23.99"
          step=".1"
          v-model.number="u.hour"
      /></label>
      <button class="primary" @click="game.mode(u.back)">返回</button>
    </article>
    <article v-else class="map">
      <h2>原野地图</h2>
      <div class="atlas">
        <canvas :ref="paintMap" width="360" height="360"></canvas
        ><b
          v-for="[name, x, z] in atlas"
          :style="{ left: 50 + x / 3.6 + '%', top: 50 + z / 3.6 + '%' }"
          >{{ u.seen.includes(name) ? '◆' : '◇' }} {{ name }}</b
        >
        <i
          :style="{
            left: Math.min(99, Math.max(1, 50 + u.x / 3.6)) + '%',
            top: Math.min(99, Math.max(1, 50 + u.z / 3.6)) + '%',
            transform: 'rotate(' + u.heading + 'deg)',
          }"
          >▲</i
        >
      </div>
      <p>
        核心区域　北 ↑　已发现
        {{ atlas.filter(([name]) => u.seen.includes(name)).length }} /
        {{ atlas.length }}　坐标 {{ Math.round(u.x) }}, {{ Math.round(u.z) }}
      </p>
      <button @click="game.mode('play')">返回旅行</button>
    </article>
  </div>
</template>
