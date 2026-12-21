import { models } from '../showroom/models'
import { useState } from 'react'
function read() {
  try {
    const saved = JSON.parse(localStorage.getItem('endura-v1'))
    if (Array.isArray(saved?.ids)) {
      const showroom = models
        .filter(({ id }) =>
          Array.isArray(saved.showroom)
            ? saved.showroom.includes(id)
            : saved.finishes?.[id] ||
              (!saved.finishes && id === 'ferrari' && saved.paint),
        )
        .map((m) => m.id)
      return { ids: saved.ids, showroom }
    }
  } catch {
    /* Private browsing may disable storage. */
  }
  return { ids: [], showroom: [] }
}
export function useGarage() {
  const [saved, set] = useState(read)
  function update(next) {
    set(next)
    try {
      localStorage.setItem('endura-v1', JSON.stringify(next))
    } catch {
      /* Keep the session usable. */
    }
  }
  const { ids, showroom } = saved
  function toggle(key, id) {
    const list = saved[key]
    update({
      ...saved,
      [key]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
    })
  }
  return {
    ids,
    showroom,
    count: ids.length + showroom.length,
    toggleModel: (id) => toggle('showroom', id),
    toggle: (id) => toggle('ids', id),
  }
}
