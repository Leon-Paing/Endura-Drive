import { garageProps } from '../garage/garageProps'
import P from 'prop-types'
import { Link } from 'react-router-dom'
import { FiHeart, FiArrowUpRight } from 'react-icons/fi'
import { money, distance } from './catalog'
export function Save({ garage, car }) {
  const saved = garage.ids.includes(car.id)
  return (
    <button
      aria-label={saved ? 'Remove from garage' : 'Save to garage'}
      aria-pressed={saved}
      className="save"
      onClick={() => garage.toggle(car.id)}
    >
      <FiHeart fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}
export function VehicleGrid({ cars, garage }) {
  return (
    <>
      <div className="grid">
        {cars.map((car) => (
          <article key={car.id}>
            <Link to={'/details/' + car.slug}>
              <div className="photo">
                <img
                  width="498"
                  height="322"
                  decoding="async"
                  loading="lazy"
                  src={car.image}
                  alt={car.name}
                />
              </div>
              <div className="caption">
                <p>
                  {car.bodyType} / {distance(car)}
                </p>
                <h3>{car.name}</h3>
                <div className="price">
                  {money(car.price)}
                  <FiArrowUpRight />
                </div>
              </div>
            </Link>
            <Save car={car} garage={garage} />
          </article>
        ))}
      </div>
      {!!cars.length && (
        <p className="note">
          AI-generated model illustrations. Contact us for photos of a specific
          vehicle.
        </p>
      )}
    </>
  )
}
Save.propTypes = {
  ...garageProps,
  car: P.shape({ id: P.number.isRequired }).isRequired,
}
VehicleGrid.propTypes = { ...garageProps, cars: P.arrayOf(P.object).isRequired }
