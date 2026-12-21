import cars from './cars.json'
export const catalog = cars.map((car) => ({
  ...car,
  slug: car.name.replace(/\s+/g, '-').toLowerCase(),
  name: car.name.trim().replace('GT3Rs', 'GT3 RS'),
  image: '/' + car.id + '.webp',
}))
export const money = (value) => '$' + value.toLocaleString('en-US')
export const distance = (car) => car.mileage.toLocaleString('en-US') + ' km'
export function specs(car) {
  return [
    ['Price', money(car.price)],
    ['Mileage', distance(car)],
    ['Body type', car.bodyType],
    ['Paint', car.color],
    ['Engine', car.engine],
    ['Transmission', car.transmission],
    ['Fuel', car.fuel],
    ['Drivetrain', car.driveTrain],
    ['Doors', car.doors],
  ]
}
