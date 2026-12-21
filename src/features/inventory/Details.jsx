import { garageProps } from '../garage/garageProps'
import { Link, useParams } from 'react-router-dom'
import { Action, Heading, Specs } from '../../shared/ui'
import { catalog, specs } from './catalog'
import { Save, VehicleGrid } from './VehicleGrid'
export default function Details({ garage }) {
  const { carname } = useParams()
  const car = catalog.find((c) => c.slug === carname)
  if (!car)
    return (
      <section className="page">
        <Heading label="Vehicle unavailable">Listing not found</Heading>
        <Action to="/stocks">View inventory</Action>
      </section>
    )
  return (
    <section className="page">
      <Link to="/stocks">← Inventory</Link>
      <div className="split detail">
        <div>
          <img className="wide" src={car.image} alt={car.name} />
          <p className="note">
            AI-generated illustration. Request actual photos when you call.
          </p>
        </div>
        <div>
          <Heading
            label={car.brand}
            action={<Save garage={garage} car={car} />}
          >
            {car.name}
          </Heading>
          <Specs rows={specs(car)} />
          <Action href="tel:+959773456789">Call about this car</Action>
        </div>
      </div>
      <Heading label="More to explore">Similar vehicles</Heading>
      <VehicleGrid
        garage={garage}
        cars={catalog
          .filter((c) => c.id !== car.id)
          .sort(
            (a, b) =>
              Number(b.bodyType === car.bodyType) -
                Number(a.bodyType === car.bodyType) ||
              Math.abs(a.price - car.price) - Math.abs(b.price - car.price),
          )
          .slice(0, 3)}
      />
    </section>
  )
}

Details.propTypes = garageProps
