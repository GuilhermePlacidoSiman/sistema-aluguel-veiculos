import { createContext, useContext, useState } from 'react'
import { apiRequest } from '../api/client'

const AuthContext = createContext(null)

const STORAGE_KEY = 'aluguel_veiculos_sessao'

function carregarSessaoInicial() {
  try {
    const salvo = localStorage.getItem(STORAGE_KEY)
    if (!salvo) return { token: null, usuario: null }
    const parsed = JSON.parse(salvo)
    return {
      token: parsed.token || null,
      usuario: parsed.usuario || null,
    }
  } catch {
    return { token: null, usuario: null }
  }
}

export function AuthProvider({ children }) {
  const [sessao, setSessao] = useState(carregarSessaoInicial)

  function salvarSessao(token, usuario) {
    setSessao({ token, usuario })
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, usuario }))
  }

  async function login(email, senha) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, senha },
    })
    salvarSessao(data.token, data.usuario)
    return data.usuario
  }

  async function registrar(nome, email, senha) {
    const criado = await apiRequest('/auth/registro', {
      method: 'POST',
      body: { nome, email, senha },
    })
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, senha },
    })
    salvarSessao(data.token, data.usuario)
    return criado
  }

  function logout() {
    setSessao({ token: null, usuario: null })
    localStorage.removeItem(STORAGE_KEY)
  }

  const valor = {
    token: sessao.token,
    usuario: sessao.usuario,
    autenticado: Boolean(sessao.token && sessao.usuario),
    isAdmin: sessao.usuario?.perfil === 'admin',
    login,
    registrar,
    logout,
  }

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.')
  }
  return contexto
}