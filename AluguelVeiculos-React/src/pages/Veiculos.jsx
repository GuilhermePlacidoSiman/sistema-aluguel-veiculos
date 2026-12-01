import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../api/client'
import { useAuth } from '../context/AuthContext'

function calcularDiasFront(inicio, fim) {
  if (!inicio || !fim) return 1
  const diffMs = new Date(fim) - new Date(inicio)
  const dias = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
  return dias > 0 ? dias : 1
}

const badgeStatus = {
  disponivel: 'bg-emerald-100 text-emerald-800',
  alugado: 'bg-amber-100 text-amber-800',
  manutencao: 'bg-rose-100 text-rose-800',
}

export default function Veiculos() {
  const { token } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [categoriaFiltro, setCategoriaFiltro] = useState('todas')
  const [statusFiltro, setStatusFiltro] = useState('todos')
  const [veiculoSelecionado, setVeiculoSelecionado] = useState(null)
  const [dataInicio, setDataInicio] = useState('')
  const [dataFim, setDataFim] = useState('')
  const [formaPagamento, setFormaPagamento] = useState('pix')
  const [mensagemErro, setMensagemErro] = useState('')

  const {
    data: categorias = [],
    isLoading: carregandoCategorias,
  } = useQuery({
    queryKey: ['categorias'],
    queryFn: () => apiRequest('/categorias', { token }),
  })

  const {
    data: veiculos = [],
    isLoading: carregandoVeiculos,
    isError,
    error,
  } = useQuery({
    queryKey: ['veiculos'],
    queryFn: () => apiRequest('/veiculos', { token }),
  })

  const alugarMutation = useMutation({
    mutationFn: (payload) =>
      apiRequest('/alugueis', {
        method: 'POST',
        body: payload,
        token,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veiculos'] })
      queryClient.invalidateQueries({ queryKey: ['alugueis'] })
      queryClient.invalidateQueries({ queryKey: ['pagamentos'] })
      setVeiculoSelecionado(null)
      navigate('/meus-alugueis')
    },
    onError: (err) => {
      setMensagemErro(err.message || 'Não foi possível concluir o aluguel.')
    },
  })

  const veiculosFiltrados = useMemo(() => {
    return veiculos.filter((v) => {
      const matchCat =
        categoriaFiltro === 'todas' || String(v.id_categoria_veiculo) === categoriaFiltro
      const matchStatus = statusFiltro === 'todos' || v.status === statusFiltro
      return matchCat && matchStatus
    })
  }, [veiculos, categoriaFiltro, statusFiltro])

  const diasEstimados = calcularDiasFront(dataInicio, dataFim)
  const diariaSelecionada = Number(veiculoSelecionado?.diaria || 0)
  const totalEstimado = (diasEstimados * diariaSelecionada).toFixed(2)

  function abrirReserva(veiculo) {
    const hoje = new Date().toISOString().slice(0, 10)
    const amanha = new Date(Date.now() + 86400000).toISOString().slice(0, 10)
    setVeiculoSelecionado(veiculo)
    setDataInicio(hoje)
    setDataFim(amanha)
    setFormaPagamento('pix')
    setMensagemErro('')
  }

  function confirmarAluguel(e) {
    e.preventDefault()
    if (!veiculoSelecionado) return
    setMensagemErro('')
    alugarMutation.mutate({
      id_veiculo: veiculoSelecionado.id_veiculo,
      data_inicio: dataInicio,
      data_fim: dataFim,
      forma_pagamento: formaPagamento,
    })
  }

  if (carregandoVeiculos || carregandoCategorias) {
    return <div className="text-slate-600">A carregar frota e categorias...</div>
  }

  if (isError) {
    return (
      <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
        Erro ao carregar veículos: {error.message}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Veículos Disponíveis</h1>
          <p className="text-sm text-slate-500">
            Consulte a frota, filtre por categoria ou status e registe o seu aluguel.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={categoriaFiltro}
            onChange={(e) => setCategoriaFiltro(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
          >
            <option value="todas">Todas as categorias</option>
            {categorias.map((c) => (
              <option key={c.id_categoria_veiculo} value={String(c.id_categoria_veiculo)}>
                {c.nome}
              </option>
            ))}
          </select>

          <select
            value={statusFiltro}
            onChange={(e) => setStatusFiltro(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
          >
            <option value="todos">Todos os status</option>
            <option value="disponivel">Disponível</option>
            <option value="alugado">Alugado</option>
            <option value="manutencao">Manutenção</option>
          </select>
        </div>
      </div>

      {veiculoSelecionado && (
        <div className="bg-white rounded-xl border border-slate-300 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Alugar: {veiculoSelecionado.marca} {veiculoSelecionado.modelo} ({veiculoSelecionado.placa})
            </h2>
            <button
              type="button"
              onClick={() => setVeiculoSelecionado(null)}
              className="text-sm text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
          </div>

          {mensagemErro && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {mensagemErro}
            </div>
          )}

          <form onSubmit={confirmarAluguel} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Data Início</label>
              <input
                type="date"
                required
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Data Fim</label>
              <input
                type="date"
                required
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Pagamento</label>
              <select
                value={formaPagamento}
                onChange={(e) => setFormaPagamento(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="pix">PIX</option>
                <option value="cartao_credito">Cartão de Crédito</option>
                <option value="cartao_debito">Cartão de Débito</option>
                <option value="dinheiro">Dinheiro</option>
              </select>
            </div>

            <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
              <div className="text-xs text-slate-500">
                {diasEstimados} {diasEstimados === 1 ? 'dia' : 'dias'} × R$ {diariaSelecionada.toFixed(2)}
              </div>
              <div className="text-base font-bold text-slate-900">Total: R$ {totalEstimado}</div>
            </div>

            <div className="sm:col-span-4 flex justify-end">
              <button
                type="submit"
                disabled={alugarMutation.isPending}
                className="px-5 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                {alugarMutation.isPending ? 'A confirmar...' : 'Confirmar Aluguel'}
              </button>
            </div>
          </form>
        </div>
      )}

      {veiculosFiltrados.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
          Nenhum veículo encontrado com os filtros selecionados.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {veiculosFiltrados.map((v) => (
            <div
              key={v.id_veiculo}
              className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {v.categoria_nome}
                  </span>
                  <span
                    className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                      badgeStatus[v.status] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {v.status}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900">
                  {v.marca} {v.modelo}
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">Placa: {v.placa}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 block">Diária</span>
                  <span className="text-lg font-bold text-slate-900">
                    R$ {Number(v.diaria).toFixed(2)}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={v.status !== 'disponivel'}
                  onClick={() => abrirReserva(v)}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer transition"
                >
                  {v.status === 'disponivel' ? 'Alugar' : 'Indisponível'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}