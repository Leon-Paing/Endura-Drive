import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

// Paint the architectural details once, so the wall only costs one draw call.
const surfaces = new Map()
function texture(w, h, draw) {
  if (!surfaces.has(draw)) {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    draw(c.getContext('2d'), w, h)
    surfaces.set(draw, c)
  }
  const map = new T.CanvasTexture(surfaces.get(draw))
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return map
}
function concrete(ctx, w, h) {
  ctx.fillStyle = '#393b40'
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 40000; i++) {
    const v = Math.random() * 90
    ctx.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',.22)'
    ctx.fillRect(
      Math.random() * w,
      Math.random() * h,
      Math.random() * 10,
      Math.random() * 3,
    )
  }
  ctx.strokeStyle = '#141518'
  ctx.strokeRect(0, 0, w, h)
}
function wall(ctx, w, h) {
  concrete(ctx, w, h)
  for (let i = 0; i < 4; i++) {
    ctx.save()
    ctx.translate(i * 1024, 0)
    const glow = ctx.createRadialGradient(512, 380, 20, 512, 380, 550)
    glow.addColorStop(0, '#c5d7e54a')
    glow.addColorStop(1, '#000000bb')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, 1024, h)
    ctx.fillStyle = '#0d1015'
    ctx.fillRect(260, 220, 510, 550)
    for (let y = 245; y < h; y += 11) {
      ctx.fillStyle = '#25282e'
      ctx.fillRect(288, y, 454, 3)
    }
    ctx.fillStyle = '#86898e'
    ctx.font = 'bold 116px sans-serif'
    ctx.fillText('0' + (i + 1), 816, 570)
    ctx.fillStyle = '#c1c3cb'
    ctx.fillRect(0, 625, 260, 5)
    ctx.fillRect(770, 625, 254, 5)
    ctx.shadowBlur = 40
    ctx.shadowColor = '#d5eaff'
    ctx.fillStyle = '#f8fcff'
    ctx.fillRect(345, 204, 340, 7)
    for (let x of [18, 992]) {
      ctx.fillStyle = '#121318'
      ctx.fillRect(x - 10, 0, 26, h)
      ctx.shadowColor = '#ff1d0c'
      ctx.fillStyle = '#ff4938'
      ctx.fillRect(x, 260, 6, 470)
    }
    ctx.restore()
  }
}
function flareTexture(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
  for (const [position, alpha] of [
    [0, 1],
    [0.08, 0.86],
    [0.18, 0.3],
    [0.5, 0.07],
    [1, 0],
  ])
    g.addColorStop(position, 'rgba(255,255,255,' + alpha + ')')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}
export function environment(scene, resources, model) {
  const keep = (item) => {
    resources.add(item)
    return item
  }
  const mesh = (geometry, material, y) => {
    const obj = new T.Mesh(keep(geometry), keep(material))
    obj.position.y = y
    scene.add(obj)
    return obj
  }
  scene.background = new T.Color(0x101114)
  const walls = keep(texture(4096, 768, wall))
  walls.repeat.x = -2
  mesh(
    new T.CylinderGeometry(9, 9, 5.3, 64, 1, true),
    new T.MeshBasicMaterial({ map: walls, color: 0xbabcc4, side: T.BackSide }),
    2.63,
  )
  const floorMap = keep(texture(512, 512, concrete))
  floorMap.repeat.set(12, 12)
  const floor = mesh(
    new T.PlaneGeometry(40, 40),
    new T.MeshLambertMaterial({
      map: floorMap,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    }),
    -0.035,
  )
  floor.rotation.x = -Math.PI / 2
  const mirror = new Reflector(keep(new T.PlaneGeometry(22, 22)), {
    textureWidth: 512,
    textureHeight: 320,
    multisample: 0,
    color: 0x888888,
  })
  mirror.rotation.x = -Math.PI / 2
  mirror.position.y = -0.055
  scene.add(keep(mirror))
  const strip = new T.MeshBasicMaterial({ color: 0xf6faff })
  const accent = new T.MeshBasicMaterial()
  for (const [radius, width, y, mat] of [
    [3.02, 0.035, 0, accent],
    [3.13, 0.009, 0, strip],
    [3.35, 0.13, 2.58, strip],
    [3.68, 0.025, 2.58, strip],
    [3.77, 0.045, 2.58, accent],
  ]) {
    const ring = mesh(new T.RingGeometry(radius, radius + width, 160), mat, y)
    ring.rotation.x = y ? Math.PI / 2 : -Math.PI / 2
  }
  const map = keep(texture(128, 128, flareTexture))
  const light = keep(
    new T.SpriteMaterial({
      map,
      blending: T.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      color: 0xc5e6ff,
    }),
  )
  const lamps = [],
    bulbs = []
  const [x, y, z] = model.headlight
  for (const side of [-1, 1]) {
    const bulb = new T.Sprite(light)
    bulbs.push(bulb)
    bulb.position.set(side * x, y, z)
    bulb.scale.set(1.6, 0.48, 1)
    const beam = new T.SpotLight(0xcceaff, 12, 6, 0.39, 0.8)
    beam.position.copy(bulb.position)
    beam.target.position.set(side * x, 0.01, z - 2.4)
    scene.add(bulb, beam, beam.target)
    lamps.push(beam)
  }
  const ambient = new T.PointLight(0xffffff, 5, 7)
  ambient.position.set(0, 2.52, 0)
  scene.add(ambient)
  return (color, intro, azimuth, lightMode, current) => {
    if (model !== current) {
      model = current
      const [x, y, z] = model.headlight
      bulbs.forEach((bulb, i) => {
        const side = i ? 1 : -1
        bulb.position.set(side * x, y, z)
        lamps[i].position.copy(bulb.position)
        lamps[i].target.position.set(side * x, 0.01, z - 2.4)
      })
    }
    accent.color.set(color).multiplyScalar(2)
    const brightness = T.MathUtils.smoothstep(intro, 0.04, 0.23)
    light.opacity = brightness
    for (const bulb of bulbs) {
      const facing = Math.cos(azimuth)
      const near = bulb.position.x * Math.sin(azimuth) > 0
      bulb.visible = facing > (near ? 0.18 : 0.77)
    }
    lamps.forEach(
      (lamp) => (lamp.intensity = brightness * (lightMode ? 32 : 16)),
    )
    ambient.intensity = lightMode ? 12 : 5
  }
}
