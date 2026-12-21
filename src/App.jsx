import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './shared/Layout'
import Home from './features/showroom/Home'
import Inventory from './features/inventory/Inventory'
import Details from './features/inventory/Details'
import { useGarage } from './features/garage/useGarage'
import Garage from './features/garage/Garage'
import { About, Contact } from './features/dealership/Dealership'
import Sell from './features/sell/Sell'
export default function App() {
  const garage = useGarage()
  return (
    <BrowserRouter>
      <Layout count={garage.count}>
        <Routes>
          <Route path="/" element={<Home garage={garage} />} />
          <Route path="/stocks" element={<Inventory garage={garage} />} />
          <Route
            path="/details/:carname"
            element={<Details garage={garage} />}
          />
          <Route path="/garage" element={<Garage garage={garage} />} />
          <Route path="/sell" element={<Sell />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
