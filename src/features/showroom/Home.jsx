import { garageProps } from '../garage/garageProps'
import Showroom from './Showroom'
import { Action, Heading } from '../../shared/ui'
import { VehicleGrid } from '../inventory/VehicleGrid'
import { catalog } from '../inventory/catalog'
export default function Home({ garage }) {
  return (
    <>
      <Showroom garage={garage} />
      <section className="page">
        <Heading
          label="In stock"
          action={<Action to="/stocks">All {catalog.length} vehicles</Action>}
        >
          Featured cars
        </Heading>
        <VehicleGrid garage={garage} cars={catalog.slice(0, 3)} />
        <div className="sellBanner">
          <Heading label="Vehicle appraisal">Sell your car</Heading>
          <Action to="/sell">Get started</Action>
        </div>
      </section>
    </>
  )
}

Home.propTypes = garageProps
