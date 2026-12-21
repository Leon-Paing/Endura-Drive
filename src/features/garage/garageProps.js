import P from 'prop-types'
export const garageProps = {
  garage: P.shape({
    ids: P.arrayOf(P.number).isRequired,
    showroom: P.arrayOf(P.string).isRequired,
    toggleModel: P.func.isRequired,
    toggle: P.func.isRequired,
  }).isRequired,
}
