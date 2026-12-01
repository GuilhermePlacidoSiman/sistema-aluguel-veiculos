import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [modo, setModo] = useState('login')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  const { login, registrar } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const destino = location.state?.from || '/veiculos'

  async function handleSubmit(e) {
    e.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      if (modo === 'login') {
        await login(email, senha)
      } else {
        await registrar(nome, email, senha)
      }
      navigate(destino, { replace: true })
    } catch (err) {
      setErro(err.message || 'Falha na autenticação.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <div className="flex gap-2 mb-6 bg-slate-100 p-1 rounded-lg">
        <button
          type="button"
          onClick={() => {
            setModo('login')
            setErro('')
          }}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition cursor-pointer ${
            modo === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          Entrar
        </button>
        <button
          type="button"
          onClick={() => {
            setModo('registro')
            setErro('')
          }}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition cursor-pointer ${
            modo === 'registro' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          Cadastrar
        </button>
      </div>

      <h1 className="text-xl font-bold text-slate-900 mb-1">
        {modo === 'login' ? 'Acessar conta' : 'Criar nova conta'}
      </h1>
      <p className="text-sm text-slate-500 mb-5">
        {modo === 'login'
          ? 'Entre com o seu e-mail e senha para alugar veículos.'
          : 'O primeiro utilizador registado no sistema recebe perfil admin.'}
      </p>

      {erro && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {erro}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {modo === 'registro' && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nome</label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Seu nome completo"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="exemplo@email.com"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Senha</label>
          <input
            type="password"
            required
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        <button
          type="submit"
          disabled={carregando}
          className="w-full py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60 transition cursor-pointer"
        >
          {carregando ? 'A processar...' : modo === 'login' ? 'Entrar' : 'Cadastrar e Entrar'}
        </button>
      </form>
    </div>
  )
}