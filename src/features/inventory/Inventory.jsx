import { garageProps } from '../garage/garageProps'
import { useSearchParams } from 'react-router-dom'
import { Field, Heading } from '../../shared/ui'
import { catalog } from './catalog'
import { VehicleGrid } from './VehicleGrid'
const fields = {
  brand: 'Make',
  model: 'Model',
  year: 'Year',
  bodyType: 'Body type',
}
export default function Inventory({ garage }) {
  const [params, set] = useSearchParams()
  function input(key) {
    return {
      value: params.get(key) || '',
      onChange: (e) => {
        const next = new URLSearchParams(params)
        if (key === 'brand') next.delete('model')
        if (e.target.value) next.set(key, e.target.value)
        else next.delete(key)
        set(next, { replace: true })
      },
    }
  }
  const cars = catalog.filter(
    (car) =>
      Object.keys(fields).every(
        (key) => !params.get(key) || String(car[key]) === params.get(key),
      ) &&
      (!params.get('max') || car.price <= Number(params.get('max'))),
  )
  if (params.get('sort'))
    cars.sort((a, b) =>
      params.get('sort') === 'low'
        ? a.price - b.price
        : params.get('sort') === 'high'
          ? b.price - a.price
          : b.year - a.year,
    )
  return (
    <section className="page">
      <Heading label="Browse the collection">Inventory</Heading>
      <div className="filters">
        {Object.entries(fields).map(([key, label]) => {
          const available =
            key === 'model' && params.get('brand')
              ? catalog.filter((c) => c.brand === params.get('brand'))
              : catalog
          const options = [...new Set(available.map((c) => c[key]))].sort()
          return (
            <Field
              key={key}
              label={label}
              options={key === 'year' ? options.reverse() : options}
              {...input(key)}
            />
          )
        })}
        <Field
          label="Max price ($)"
          placeholder="Any price"
          type="number"
          min="0"
          {...input('max')}
        />
      </div>
      <div className="bar">
        {cars.length} vehicles{' '}
        <button onClick={() => set({})}>Clear filters</button>
        <select aria-label="Sort inventory" {...input('sort')}>
          <option value="">Featured</option>
          <option value="low">Price ↑</option>
          <option value="high">Price ↓</option>
          <option value="new">Newest first</option>
        </select>
      </div>
      <VehicleGrid cars={cars} garage={garage} />
      {!cars.length && (
        <p>No matches. Try a different make or increase your budget.</p>
      )}
    </section>
  )
}

Inventory.propTypes = garageProps
