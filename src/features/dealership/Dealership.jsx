import { useState } from 'react'
import VehicleScene from '../atmosphere/VehicleScene'
import { Action, Heading, Specs } from '../../shared/ui'
export function About() {
  return (
    <section className="page">
      <div className="split about-intro">
        <div>
          <Heading label="Yangon, Myanmar">Endura Drive</Heading>
          <p>
            Our showroom on Kabar Aye Pagoda Road brings together everyday cars
            and track-focused machines. Explore the collection online, save your
            favorites and compare them side by side.
          </p>
          <p>
            Looking to sell? Share your vehicle details and asking price with
            the team before you visit.
          </p>
          <Action to="/contact">Visit the showroom</Action>
        </div>
        <VehicleScene />
      </div>
      <h3>Design credits</h3>
      <p>
        <a href="/credits.txt">
          Showroom models, artists and licensing details
        </a>
      </p>
      <p>
        Interactive{' '}
        <a href="https://sketchfab.com/models/57bf6cc56931426e87494f554df1dab6">
          Ferrari 458 by vicent091036
        </a>{' '}
        via{' '}
        <a href="https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf">
          Three.js
        </a>{' '}
        · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
        Adapted paint, materials, lighting and camera. The showroom demo is
        separate from our inventory.
      </p>
      <p>
        Catalog images are AI-generated illustrations and may differ from the
        listed cars.
      </p>
    </section>
  )
}
export function Contact() {
  const [interactive, setInteractive] = useState(false)
  return (
    <section className="page split">
      <div>
        <Heading label="Contact">Visit us</Heading>
        <h3>Kabar Aye Pagoda Road</h3>
        <p>Yangon, Myanmar</p>
        <Specs
          rows={[
            ['Monday – Friday', '9 am – 5 pm'],
            ['Saturday', '9 am – 2 pm'],
            ['Sunday', 'Closed'],
          ]}
        />
        <Action href="tel:+959773456789">Call +95 9773456789</Action>
      </div>
      <div className="city-map">
        <div
          className="map-streets"
          role="img"
          aria-label="Kabar Aye Pagoda Road in Yangon"
        />
        <a
          className="attribution"
          href="https://www.openstreetmap.org/copyright"
        >
          © OpenStreetMap contributors · ODbL
        </a>
        {interactive ? (
          <iframe
            title="Kabar Aye Pagoda Road, Yangon"
            loading="lazy"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d7012.312601237581!2d96.15106759589035!3d16.83461619469625!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30c194a7a9703cb5%3A0xfab26e49f10b391b!2sKabar%20Aye%20Pagoda%20Rd%2C%20Yangon!5e0!3m2!1sen!2smm!4v1728736393106!5m2!1sen!2smm"
          />
        ) : (
          <span className="pin" aria-hidden="true" />
        )}
        <button
          className="map-mode"
          onClick={() => setInteractive(!interactive)}
        >
          {interactive ? 'Show street overview' : 'Interactive map'}
        </button>
        <a
          className="directions"
          href="https://www.google.com/maps/search/?api=1&query=Kabar+Aye+Pagoda+Road+Yangon"
        >
          Open Kabar Aye Pagoda Road ↗
        </a>
      </div>
    </section>
  )
}
