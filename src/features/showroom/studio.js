import { addBlueprint } from './blueprint'
import { environment } from './environment'
import { cameraShot } from './cinematography'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export async function studio(canvas, state, signal, ready) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(26, 1, 0.1, 60)
  const draco = new DRACOLoader().setDecoderPath('/draco/')
  const loader = new GLTFLoader().setDRACOLoader(draco)
  const resources = new Set([draco, renderer])
  let frame, timer
  function dispose() {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    resources.forEach((item) => item.dispose())
  }
  try {
    if (signal.aborted) return dispose()
    signal.addEventListener('abort', dispose, { once: true })
    if (!state.blueprint) {
      const room = new RoomEnvironment()
      room.children.forEach((obj) => {
        if (obj.isPointLight) obj.intensity = 225
      })
      const pmrem = new T.PMREMGenerator(renderer)
      const env = pmrem.fromScene(room, 0.03)
      resources.add(env)
      scene.environment = env.texture
      room.dispose()
      pmrem.dispose()
      scene.environmentIntensity = 1.25
    }
    const paint = new T.MeshPhysicalMaterial({
      metalness: 0.44,
      roughness: 0.23,
      clearcoat: 1,
      clearcoatRoughness: 0.09,
    })
    resources.add(paint)
    const cache = new Map()
    async function load(model) {
      if (model.id === 'bmw') {
        const { MeshoptDecoder } =
          await import('three/addons/libs/meshopt_decoder.module.js')
        loader.setMeshoptDecoder(MeshoptDecoder)
      }
      const car = (await loader.loadAsync('/' + model.id + '.glb')).scene
      car.traverse((obj) => {
        if (obj.isMesh) {
          resources.add(obj.geometry)
          resources.add(obj.material)
          Object.values(obj.material).forEach((x) => {
            if (x?.isTexture) resources.add(x)
          })
        }
      })

      if (signal.aborted) {
        car.traverse((obj) => {
          if (obj.isMesh) {
            obj.geometry.dispose()
            obj.material.dispose()
            Object.values(obj.material).forEach((x) => {
              if (x?.isTexture) x.dispose()
            })
          }
        })
        return
      }
      if (model.id === 'gtr') {
        // Remove the source display floor before fitting to our showroom.
        const floors = []
        car.traverse((obj) => {
          if (obj.isMesh && obj.material.name === 'floor') floors.push(obj)
        })
        floors.forEach((mesh) => mesh.removeFromParent())
      }
      if (model.paint) {
        const box = new T.Box3()
        car.rotation.y += Math.PI
        box.setFromObject(car, true)
        const scale = 4.55 / box.getSize(new T.Vector3()).z
        car.scale.multiplyScalar(scale)
        box.setFromObject(car, true)
        const center = box.getCenter(new T.Vector3())
        car.position.sub(new T.Vector3(center.x, box.min.y, center.z))
        car.traverse((mesh) => {
          if (!mesh.isMesh) return
          const mat = mesh.material
          if (/^EXT_Glass_light/i.test(mat.name)) {
            mat.transparent = true
            mat.opacity = 0.22
            mat.depthWrite = false
            mat.roughness = 0.12
          } else if (/^Brake_Caliper/.test(mat.name)) {
            mat.color.set(0xb1170f)
          } else if (/^EXT_Rim/.test(mat.name)) {
            mat.metalness = 0.8
            mat.roughness = 0.28
            mat.color.set(0x505359)
          } else if (/livery/i.test(mat.name)) mesh.material = paint
          else if (/m8rim/i.test(mat.name)) {
            mat.color.set(0x515156)
            mat.metalness = 0.8
            mat.roughness = 0.29
          } else if (model.paint.test(mat.name)) mesh.material = paint
          else if (
            mat.transmission > 0 ||
            /windows1|EXT_Glass_Windows\.|window_glass|^glass_dark$|^window$/i.test(
              mat.name,
            )
          ) {
            mat.transmission = 0
            mat.transparent = true
            mat.opacity = 0.68
            mat.color.set(0x14171b)
            mat.roughness = 0.18
          }
        })
      } else {
        car.getObjectByName('body').material = paint
        const glass = new T.MeshStandardMaterial({
          color: 0x10151a,
          metalness: 0.72,
          roughness: 0.18,
          transparent: true,
          opacity: 0.75,
        })
        resources.add(glass)
        car.getObjectByName('glass').material = glass
        const alloys = new T.MeshStandardMaterial({
          color: 0x67686a,
          metalness: 0.84,
          roughness: 0.28,
        })
        resources.add(alloys)
        car.traverse((x) => {
          if (x.isMesh && /^(rim|trim|wheel|nuts|centre)/.test(x.name))
            x.material = alloys
        })
        const leds = car.getObjectByName('leds').material
        leds.emissive.set(0xffffff)
      }

      // Warm the incoming materials before they reach the visible frame.
      if (state.tour && model !== state.model) {
        await renderer.compileAsync(car, camera, scene)
      }
      return car
    }
    function vehicle(model) {
      if (!cache.has(model.id)) {
        cache.set(
          model.id,
          load(model).catch((error) => {
            cache.delete(model.id)
            throw error
          }),
        )
      }
      return cache.get(model.id)
    }
    let car = await vehicle(state.model)
    if (signal.aborted) return
    if (state.blueprint) {
      await addBlueprint(car, resources, signal)
      if (signal.aborted) return
    }
    const sun = new T.DirectionalLight(0xfff8ef, 1.25)
    sun.position.set(-4, 6, -4)
    const rim = new T.DirectionalLight(0xff3020, 2)
    rim.position.set(5, 2, 4)
    scene.add(car, sun, rim)
    const shadowCanvas = document.createElement('canvas')
    shadowCanvas.width = shadowCanvas.height = 256
    const ctx = shadowCanvas.getContext('2d')
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
    gradient.addColorStop(0, 'black')
    gradient.addColorStop(0.49, '#000f')
    gradient.addColorStop(1, '#0000')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 256, 256)
    const map = new T.CanvasTexture(shadowCanvas)
    const shadow = new T.Mesh(
      new T.PlaneGeometry(3.1, 5.9),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    )
    shadow.rotation.x = -Math.PI / 2
    scene.add(shadow)
    ;[map, shadow.geometry, shadow.material].forEach((x) => resources.add(x))
    const hall = state.tour ? environment(scene, resources, state.model) : null
    const enginePoint = new T.Vector3()
    const started = performance.now()
    let w,
      h,
      angle = state.angle,
      tilt = 0,
      zoom = 1
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let time = 0,
      last = 0,
      visible = true
    const sweep = new T.PointLight(0xffdfd5, 0, 9)
    scene.add(sweep)
    let incoming, pending, resumeTimer
    let scrolling = false
    let pullback = 0
    let drift = 0
    if (hall) {
      state.prepare = (model) => vehicle(model)
      state.switchVehicle = async (model) => {
        const request = { model, started: performance.now() }
        pending = request
        try {
          const next = await vehicle(model)
          if (
            !signal.aborted &&
            pending === request &&
            model === state.requested
          ) {
            incoming = next === car ? null : { model, next }
            wake()
          }
        } finally {
          if (pending === request) pending = null
        }
      }
    }
    const observerVisibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })
    observerVisibility.observe(canvas)
    signal.addEventListener('abort', () => observerVisibility.disconnect())
    function render(now = performance.now()) {
      frame = 0
      if (!visible || scrolling) return
      if (incoming && incoming.model === state.requested) {
        // Capture the outgoing frame without preserving every WebGL drawing buffer.
        if (!reduce.matches) {
          renderer.render(scene, camera)
          state.blendFrom(canvas)
        }
        scene.remove(car)
        car = incoming.next
        scene.add(car)
        state.model = incoming.model
        state.activate(incoming.model)
        incoming = null
      }
      const dt = Math.min(0.08, (now - last) / 1000)
      last = now
      // Let fast cache hits pass untouched. Ease out of the move on reversal,
      // failure or completion without changing the visitor's scroll position.
      const waiting =
        pending &&
        pending.model === state.requested &&
        !state.film &&
        now - pending.started > 90
      if (reduce.matches) {
        pullback = drift = 0
      } else {
        const elapsed = waiting ? (now - pending.started) / 1000 : 0
        pullback = T.MathUtils.damp(
          pullback,
          waiting ? 1 : 0,
          waiting ? 3 : 5,
          dt,
        )
        drift = T.MathUtils.damp(
          drift,
          waiting ? Math.sin(elapsed * 1.2) : 0,
          4,
          dt,
        )
      }
      if (state.film || state.cinematic || state.blueprint) time += dt
      else time = 0
      const phase = now * 0.001
      const active = !reduce.matches || state.film
      sweep.position.set(-2, 2.6, Math.sin(phase * 1.3) * 4)
      sweep.intensity = active ? (state.film ? 21 : 6) : 0
      rim.color.set(state.model.accent || state.color)
      rim.intensity = active ? 2.7 + Math.sin(phase * 2) : 2

      const width = canvas.clientWidth,
        height = canvas.clientHeight
      if (!width || !height) return
      if (w !== width || h !== height) {
        w = width
        h = height
        renderer.setPixelRatio(Math.min(devicePixelRatio, hall ? 1.35 : 1.15))
        renderer.setSize(w, h, false)
        camera.aspect = w / h
        camera.updateProjectionMatrix()
      }
      const scroll = reduce.matches
        ? 0
        : Math.min(1, window.scrollY / innerHeight)
      const progress = reduce.matches ? 0 : state.progress || 0
      const intro =
        reduce.matches || !hall
          ? 1
          : T.MathUtils.smootherstep(now - started, 0, state.enter ? 1900 : 750)
      // A complete orbit joins the end of each chapter to the next start.
      const track = Math.PI * 2 * T.MathUtils.smootherstep(progress, 0, 1)
      const target = hall
        ? state.angle - track
        : state.blueprint
          ? state.angle + 0.54 * Math.sin(time * 0.42)
          : state.angle + scroll * 1.85
      const ease = reduce.matches ? 1 : 0.17
      const delta = target - angle
      angle += Math.atan2(Math.sin(delta), Math.cos(delta)) * ease
      tilt += (state.tilt - tilt) * ease
      zoom += (state.zoom - zoom) * ease
      const [azimuth, elevation, magnification, pan] = state.film
        ? cameraShot(time)
        : state.cinematic
          ? [
              -0.94 + Math.sin(time * 0.24) * 0.8,
              0.15 + 0.1 * Math.sin(time * 0.4),
              1.17 + 0.15 * Math.cos(time * 0.35),
              0.06 * Math.sin(time * 0.35),
            ]
          : [angle, 0.106 + tilt + scroll * 0.12, zoom, 0]
      let distance = Math.max(5.65, 12.15 / camera.aspect) / magnification
      const mobile = w < 800

      let orbit = azimuth
      if (hall) {
        const tourZoom = 1 + 0.18 * Math.sin(progress * Math.PI)
        const scale = (mobile ? 1.06 : 1.43) / tourZoom
        const base = Math.max(6.4, (12.15 * scale) / camera.aspect)
        distance = Math.min(7.6, base) / magnification
        if (!state.film) {
          distance *= 1 + 0.26 * (1 - intro) + 0.085 * pullback
          orbit += 0.72 * (1 - intro) + 0.085 * drift
        }
        camera.fov = T.MathUtils.radToDeg(
          2 *
            Math.atan(
              (Math.tan((13 * Math.PI) / 180) * base) / Math.min(7.6, base),
            ),
        )
        camera.updateProjectionMatrix()
        camera.projectionMatrix.elements[8] = mobile || state.film ? 0 : -0.29
        camera.projectionMatrix.elements[9] = state.film ? 0 : 0.04
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
        hall(
          state.model.accent || state.color,
          intro,
          orbit,
          state.light,
          state.model,
        )
      }
      camera.position.set(
        distance * Math.sin(orbit),
        0.61 +
          distance *
            (hall && !state.film
              ? 0.105 + tilt + 0.1 * Math.sin(progress * Math.PI)
              : elevation),
        -distance * Math.cos(orbit),
      )
      camera.lookAt(0, state.model.id === 'bmw' ? 0.7 : 0.61, 0)
      camera.translateX(pan * 4)
      if (hall) {
        camera.updateMatrixWorld()
        const front = state.model.layout === 'Front-engine'
        enginePoint
          .set(
            0,
            front ? 0.87 : 1,
            front ? -1.42 : state.model.layout === 'Rear-engine' ? 1.65 : 1.25,
          )
          .project(camera)
        state.placeMarker((enginePoint.x + 1) * 50, (1 - enginePoint.y) * 50)
      }
      paint.color.set(state.color)
      scene.environmentIntensity = state.light ? 1.35 : hall ? 0.66 : 0.74
      renderer.render(scene, camera)
      if (
        active ||
        Math.abs(Math.sin((target - angle) / 2)) +
          Math.abs(tilt - state.tilt) +
          Math.abs(zoom - state.zoom) >
          0.0002
      )
        timer = setTimeout(wake, state.film || pullback > 0.01 ? 0 : 25)
    }
    function wake() {
      clearTimeout(timer)
      if (!frame) frame = requestAnimationFrame(render)
    }
    state.wake = wake
    const observer = new ResizeObserver(wake)
    observer.observe(canvas)
    function onScroll() {
      if (hall) {
        wake()
        return
      }
      // Decorative panels can hold their last frame while the page moves.
      scrolling = true
      clearTimeout(resumeTimer)
      resumeTimer = setTimeout(() => {
        scrolling = false
        wake()
      }, 125)
    }
    window.addEventListener('scroll', onScroll, { signal, passive: true })
    signal.addEventListener('abort', () => {
      clearTimeout(resumeTimer)
      observer.disconnect()
      state.wake = null
      state.switchVehicle = null
      state.prepare = null
    })
    render()
    ready()
  } catch (error) {
    dispose()
    throw error
  }
}
