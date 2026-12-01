import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import RotaProtegida from './components/RotaProtegida'
import RotaAdmin from './components/RotaAdmin'
import Login from './pages/Login'
import Veiculos from './pages/Veiculos'
import MeusAlugueis from './pages/MeusAlugueis'
import AdminFrota from './pages/AdminFrota'
import NaoEncontrada from './pages/NaoEncontrada'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/veiculos" replace />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/veiculos"
          element={
            <RotaProtegida>
              <Veiculos />
            </RotaProtegida>
          }
        />

        <Route
          path="/meus-alugueis"
          element={
            <RotaProtegida>
              <MeusAlugueis />
            </RotaProtegida>
          }
        />

        <Route
          path="/admin/frota"
          element={
            <RotaAdmin>
              <AdminFrota />
            </RotaAdmin>
          }
        />

        <Route path="*" element={<NaoEncontrada />} />
      </Routes>
    </Layout>
  )
}