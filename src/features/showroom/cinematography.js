// Each shot interpolates azimuth, elevation, zoom and horizontal framing.
const shots = [
  [
    [-1.02, 0.12, 1, 0],
    [-0.24, 0.035, 1.14, 0],
  ],
  [
    [-0.65, 0.02, 1.78, -0.13],
    [-1.5, 0.08, 1.65, 0.12],
  ],
  [
    [2.55, 0.27, 1.16, 0],
    [3.65, 0.06, 1.08, 0],
  ],
  [
    [1.35, 0.52, 1.12, 0],
    [0.62, 0.19, 1, 0],
  ],
  [
    [-0.08, 0.06, 1.32, 0],
    [-1.02, 0.12, 1, 0],
  ],
]
export function cameraShot(seconds) {
  const time = seconds / 4
  const [from, to] = shots[Math.floor(time) % shots.length]
  const t = time % 1
  const smooth = t * t * (3 - 2 * t)
  return from.map((v, i) => v + (to[i] - v) * smooth)
}
