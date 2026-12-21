import { models } from '../showroom/models'
import { garageProps } from '../garage/garageProps'
import { useState } from 'react'
import { Action, Heading } from '../../shared/ui'
import { catalog, specs } from '../inventory/catalog'
import { VehicleGrid } from '../inventory/VehicleGrid'
export default function Garage({ garage }) {
  const [compare, setCompare] = useState(false)
  const cars = catalog.filter((c) => garage.ids.includes(c.id))
  return (
    <section className="page">
      <Heading
        label="Saved on this device"
        action={<Action to="/stocks">Explore inventory</Action>}
      >
        My garage
      </Heading>
      {models
        .filter((model) => garage.showroom.includes(model.id))
        .map((model) => (
          <div key={model.id} className="configuration">
            <div>
              <small>Showroom car</small>
              <h3>
                {model.brand} {model.name}
              </h3>
            </div>
            <Action to={'/?car=' + model.id}>Open in 3D</Action>
            <button onClick={() => garage.toggleModel(model.id)}>Remove</button>
          </div>
        ))}
      {!cars.length ? (
        <p>
          Tap the heart on a listing to save it here. Save two or more to
          compare specifications.
        </p>
      ) : (
        <>
          {cars.length > 1 && (
            <div className="bar">
              <button onClick={() => setCompare(!compare)}>
                {compare ? 'Hide comparison' : 'Compare vehicles →'}
              </button>
            </div>
          )}
          {compare && cars.length > 1 && (
            <div className="comparison">
              <table>
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    {cars.map((car) => (
                      <th key={car.id}>{car.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {specs(cars[0]).map(([label], index) => (
                    <tr key={label}>
                      <th>{label}</th>
                      {cars.map((car) => (
                        <td key={car.id}>{specs(car)[index][1]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <VehicleGrid garage={garage} cars={cars} />
        </>
      )}
    </section>
  )
}

Garage.propTypes = garageProps
