import {
  BufferGeometry,
  BufferAttribute,
  LineSegments,
  LineBasicMaterial,
  MeshBasicMaterial,
} from 'three'

// Keep the original buffers on the GPU path. Only position and index data
// are needed to calculate crease edges in the worker.
export async function addBlueprint(car, resources, signal) {
  const geometries = new Map()
  car.traverse((mesh) => {
    if (mesh.isMesh && !geometries.has(mesh.geometry))
      geometries.set(mesh.geometry, geometries.size)
  })
  const worker = new Worker(new URL('./edges.worker.js', import.meta.url), {
    type: 'module',
  })
  const abort = () => worker.terminate()
  signal.addEventListener('abort', abort, { once: true })
  let outlines
  try {
    outlines = await new Promise((resolve, reject) => {
      worker.onmessage = (event) => resolve(event.data)
      worker.onerror = reject
      signal.addEventListener('abort', () => resolve(null), { once: true })
      worker.postMessage(
        [...geometries.keys()].map((g) => ({
          positions: g.attributes.position.array,
          indices: g.index?.array,
        })),
      )
    })
  } finally {
    signal.removeEventListener('abort', abort)
    worker.terminate()
  }
  if (signal.aborted) return
  const edges = outlines.map((array) => {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(array, 3))
    resources.add(geometry)
    return geometry
  })
  const surface = new MeshBasicMaterial({
    color: 0x0d1018,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  })
  const line = new LineBasicMaterial({
    color: 0xff6556,
    transparent: true,
    opacity: 0.76,
  })
  resources.add(surface)
  resources.add(line)
  car.traverse((mesh) => {
    if (!mesh.isMesh) return
    mesh.material = surface
    mesh.add(new LineSegments(edges[geometries.get(mesh.geometry)], line))
  })
}
