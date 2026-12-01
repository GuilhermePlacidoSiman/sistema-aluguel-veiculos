import { Link } from 'react-router-dom'

export default function NaoEncontrada() {
  return (
    <div className="max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-8 text-center space-y-4 shadow-xs">
      <h1 className="text-3xl font-bold text-slate-900">404</h1>
      <p className="text-sm text-slate-600">A página procurada não existe neste sistema.</p>
      <Link
        to="/veiculos"
        className="inline-block px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
      >
        Voltar para Veículos
      </Link>
    </div>
  )
}