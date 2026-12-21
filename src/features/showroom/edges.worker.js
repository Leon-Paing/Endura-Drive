import { BufferAttribute, BufferGeometry, EdgesGeometry } from 'three'

self.onmessage = ({ data }) => {
  const outlines = data.map(({ positions, indices }) => {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(positions, 3))
    if (indices) geometry.setIndex(new BufferAttribute(indices, 1))
    return new EdgesGeometry(geometry, 19).attributes.position.array
  })
  self.postMessage(
    outlines,
    outlines.map((array) => array.buffer),
  )
}
