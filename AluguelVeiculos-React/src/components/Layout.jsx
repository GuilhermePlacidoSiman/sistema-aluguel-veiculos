import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Layout({ children }) {
  const { usuario, autenticado, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive
        ? 'bg-slate-900 text-white'
        : 'text-slate-700 hover:bg-slate-200/70'
    }`

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="font-bold text-lg tracking-tight text-slate-900">
            Locadora Express
          </Link>

          <nav className="flex items-center gap-2 flex-wrap">
            {autenticado && (
              <>
                <NavLink to="/veiculos" className={linkClass}>
                  Veículos
                </NavLink>
                <NavLink to="/meus-alugueis" className={linkClass}>
                  Meus Aluguéis
                </NavLink>
                {isAdmin && (
                  <NavLink to="/admin/frota" className={linkClass}>
                    Admin Frota
                  </NavLink>
                )}
              </>
            )}

            {!autenticado ? (
              <NavLink to="/login" className={linkClass}>
                Entrar / Cadastrar
              </NavLink>
            ) : (
              <div className="flex items-center gap-3 ml-2 pl-3 border-l border-slate-200">
                <div className="text-right leading-tight hidden sm:block">
                  <div className="text-sm font-medium text-slate-900">{usuario?.nome}</div>
                  <div className="text-xs text-slate-500 uppercase">{usuario?.perfil}</div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium bg-red-50 text-red-700 hover:bg-red-100 transition cursor-pointer"
                >
                  Sair
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
    </div>
  )
}