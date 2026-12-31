import * as T from 'three'
import { sin, cos, clamp, group, max } from './model'
import { Water } from 'three/examples/jsm/objects/Water.js'
export function environment(scene, add, u) {
  const sun = new T.DirectionalLight(0xffedcb, 2),
    ambient = new T.HemisphereLight(0xfffaff, 0xffdbab, 1.56)
  scene.add(sun, sun.target, ambient)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -28,
    right: 28,
    top: 28,
    bottom: -28,
    near: 1,
    far: 145,
  })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.036
  sun.shadow.bias = -0.00025
  scene.fog = new T.FogExp2(0xbde6f8, 0.0034)
  const sky = new T.Mesh(
    new T.SphereGeometry(1300, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new T.Color() },
        horizon: { value: scene.fog.color },
        sunDir: { value: new T.Vector3() },
        light: { value: 1 },
      },
      vertexShader: `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 dir;uniform vec3 topColor,horizon,sunDir;uniform float light;
 void main(){
 vec3 d=normalize(dir);
 vec3 c=mix(horizon,topColor,smoothstep(-.085,.48,d.y));
 float a=length(d-sunDir);
 c+=mix(vec3(.44,.67,1.),vec3(1.,.86,.51),light)*((.012+.05*light)/(.035+a)+1.-smoothstep(.043,.046,a));
 vec2 p=floor(d.xy*390.+d.z*123.);
 float star=fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);
 c+=(1.-light)*step(.997,star)*smoothstep(.0,.4,d.y);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
    }),
  )
  scene.add(sky)
  const cloud = group(scene),
    puff = new T.InstancedMesh(
      new T.IcosahedronGeometry(1, 2),
      new T.MeshLambertMaterial({
        color: 0xf5ffff,
        emissive: 0x7087ad,
        fog: false,
      }),
      480,
    )
  cloud.add(puff)
  let ob = new T.Object3D()
  for (let i = 0; i < 480; i++) {
    let n = Math.floor(i / 12),
      a = n * 2.4,
      r = 380 + 60 * cos(n),
      s = 7 + Math.random() * 21
    ob.position.set(
      r * cos(a) + Math.random() * 90 - 45,
      79 + 112 * (0.5 + 0.5 * sin(n * 15)) + s * 0.42,
      r * sin(a) + Math.random() * 32,
    )
    ob.scale.set(s * 1.65, s * 0.84, s)
    ob.updateMatrix()
    puff.setMatrixAt(i, ob.matrix)
  }
  const pixels = new Uint8Array(256 * 256 * 4)
  for (let i = 0; i < 65536; i++) {
    const x = ((i % 256) * Math.PI) / 128,
      y = ((i >> 8) * Math.PI) / 128
    pixels.set(
      [
        127 + 36 * sin(x * 3 + sin(y * 4)) + 19 * cos(y * 5 + x * 8),
        127 + 42 * cos(y * 6 + sin(x * 4)) + 12 * sin(x * 9 - y * 14),
        240,
        255,
      ],
      i * 4,
    )
  }
  const normal = new T.DataTexture(pixels, 256, 256)
  normal.wrapS = normal.wrapT = T.RepeatWrapping
  normal.magFilter = T.LinearFilter
  normal.needsUpdate = true
  const water = new Water(new T.PlaneGeometry(200, 158), {
    textureWidth: 512,
    textureHeight: 512,
    waterNormals: normal,
    waterColor: 0x159eaa,
    distortionScale: 1.75,
    fog: true,
  })
  water.position.set(-10, 0, -31)
  water.rotation.x = -Math.PI / 2
  scene.add(water)
  const mat = water.material
  mat.uniforms.size.value = 4
  mat.uniforms.hero = u.hero
  mat.fragmentShader =
    'uniform vec3 hero;\n' +
    mat.fragmentShader.replace(
      'gl_FragColor = vec4( outgoingLight, alpha );',
      `
 float dist=length(worldPosition.xz-hero.xz);
 float ripple=(1.-smoothstep(0.,3.,dist))*step(hero.y,0.2)*pow(.5+.5*sin(16.*dist-time*8.),6.);
 float shore=length((worldPosition.xz+vec2(10.,31.))*vec2(.89,1.))+2.*sin(worldPosition.x*.13)+sin(worldPosition.z*.23);
 outgoingLight+=vec3(.02,.26,.23)*smoothstep(46.,65.,shore)+vec3(.48)*(ripple+smoothstep(64.,65.,shore+.18*sin(time*2.+worldPosition.x*4.)));
 gl_FragColor=vec4(outgoingLight,.84);`,
    )
  mat.transparent = true
  const skyU = sky.material.uniforms
  return (cam, hour, t, far, weather) => {
    const a = ((hour - 6) * Math.PI) / 12,
      l = clamp(sin(a) * 3 + 0.14, 0, 1),
      gold = max(0, 1 - Math.abs(sin(a)) * 3)
    sky.position.copy(cam.position)
    cloud.position.copy(cam.position)
    cloud.rotation.y = t * 0.002
    skyU.light.value = l
    puff.material.emissive.set(0x779aba).multiplyScalar(l)
    skyU.topColor.value
      .set(0x071137)
      .lerp(new T.Color(0x218cec), l)
      .lerp(new T.Color(0x8e699d), gold)
    scene.fog.color
      .set(0x283454)
      .lerp(new T.Color(0xd0f4ff), l)
      .lerp(new T.Color(0xffb274), gold)
    scene.fog.density = 0.0033 / far
    sun.target.position.copy(u.hero.value)
    const dir = skyU.sunDir.value
      .set(-cos(a), Math.abs(sin(a)) + 0.08, -0.51)
      .normalize()
    sun.position.copy(dir).multiplyScalar(68).add(sun.target.position)
    sun.color.set(0xffefcf).lerp(new T.Color(0xff9358), gold)
    sun.intensity = 0.29 + l * 1.85
    if (weather >= 1 && weather <= 5) {
      skyU.topColor.value.lerp(new T.Color(0x72899a), 0.66 * l)
      sun.intensity *= weather === 3 ? 0.24 : 0.6
      if (weather === 3 && t % 11 < 0.13) sun.intensity += 4
    }
    ambient.intensity = 0.41 + l * 1.44
    ambient.color.set(0x829aff).lerp(new T.Color(0xfffaff), l)
    mat.uniforms.time.value = t
    mat.uniforms.sunDirection.value.copy(dir)
    mat.uniforms.sunColor.value.copy(sun.color).multiplyScalar(l)
    mat.uniforms.waterColor.value.set(0x18b7c8).multiplyScalar(0.16 + 0.84 * l)
    return l
  }
}
