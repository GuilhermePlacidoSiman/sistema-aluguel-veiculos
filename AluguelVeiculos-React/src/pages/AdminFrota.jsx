import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function AdminFrota() {
  const { token } = useAuth()
  const queryClient = useQueryClient()

  const [nomeCat, setNomeCat] = useState('')
  const [descCat, setDescCat] = useState('')
  const [diariaCat, setDiariaCat] = useState('')

  const [catVeiculo, setCatVeiculo] = useState('')
  const [marca, setMarca] = useState('')
  const [modelo, setModelo] = useState('')
  const [placa, setPlaca] = useState('')
  const [statusVeiculo, setStatusVeiculo] = useState('disponivel')

  const [feedback, setFeedback] = useState({ tipo: '', texto: '' })

  const { data: categorias = [] } = useQuery({
    queryKey: ['categorias'],
    queryFn: () => apiRequest('/categorias', { token }),
  })

  const { data: veiculos = [] } = useQuery({
    queryKey: ['veiculos'],
    queryFn: () => apiRequest('/veiculos', { token }),
  })

  const criarCategoriaMutation = useMutation({
    mutationFn: (payload) =>
      apiRequest('/categorias', { method: 'POST', body: payload, token }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categorias'] })
      setNomeCat('')
      setDescCat('')
      setDiariaCat('')
      setFeedback({ tipo: 'ok', texto: 'Categoria cadastrada com sucesso.' })
    },
    onError: (err) => setFeedback({ tipo: 'erro', texto: err.message }),
  })

  const excluirCategoriaMutation = useMutation({
    mutationFn: (id) =>
      apiRequest(`/categorias/${id}`, { method: 'DELETE', token }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categorias'] })
      setFeedback({ tipo: 'ok', texto: 'Categoria removida.' })
    },
    onError: (err) => setFeedback({ tipo: 'erro', texto: err.message }),
  })

  const criarVeiculoMutation = useMutation({
    mutationFn: (payload) =>
      apiRequest('/veiculos', { method: 'POST', body: payload, token }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veiculos'] })
      setMarca('')
      setModelo('')
      setPlaca('')
      setStatusVeiculo('disponivel')
      setFeedback({ tipo: 'ok', texto: 'Veículo cadastrado com sucesso.' })
    },
    onError: (err) => setFeedback({ tipo: 'erro', texto: err.message }),
  })

  const alterarStatusVeiculoMutation = useMutation({
    mutationFn: ({ id, status }) =>
      apiRequest(`/veiculos/${id}/status`, {
        method: 'PATCH',
        body: { status },
        token,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veiculos'] })
      setFeedback({ tipo: 'ok', texto: 'Status do veículo atualizado.' })
    },
    onError: (err) => setFeedback({ tipo: 'erro', texto: err.message }),
  })

  const excluirVeiculoMutation = useMutation({
    mutationFn: (id) =>
      apiRequest(`/veiculos/${id}`, { method: 'DELETE', token }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veiculos'] })
      setFeedback({ tipo: 'ok', texto: 'Veículo excluído.' })
    },
    onError: (err) => setFeedback({ tipo: 'erro', texto: err.message }),
  })

  function handleCriarCategoria(e) {
    e.preventDefault()
    setFeedback({ tipo: '', texto: '' })
    criarCategoriaMutation.mutate({
      nome: nomeCat,
      descricao: descCat,
      diaria: Number(diariaCat),
    })
  }

  function handleCriarVeiculo(e) {
    e.preventDefault()
    setFeedback({ tipo: '', texto: '' })
    const categoriaEscolhida = catVeiculo || categorias[0]?.id_categoria_veiculo
    if (!categoriaEscolhida) {
      setFeedback({ tipo: 'erro', texto: 'Cadastre uma categoria antes de criar veículo.' })
      return
    }
    criarVeiculoMutation.mutate({
      id_categoria_veiculo: Number(categoriaEscolhida),
      marca,
      modelo,
      placa,
      status: statusVeiculo,
    })
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Administração da Frota</h1>
        <p className="text-sm text-slate-500">
          Área exclusiva para perfil admin: gerir categorias, veículos e estados da frota.
        </p>
      </div>

      {feedback.texto && (
        <div
          className={`p-3.5 rounded-lg border text-sm ${
            feedback.tipo === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {feedback.texto}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleCriarCategoria}
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs"
        >
          <h2 className="text-lg font-bold text-slate-900">Nova Categoria</h2>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Nome</label>
            <input
              type="text"
              required
              value={nomeCat}
              onChange={(e) => setNomeCat(e.target.value)}
              placeholder="Ex.: SUV"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Descrição</label>
            <input
              type="text"
              value={descCat}
              onChange={(e) => setDescCat(e.target.value)}
              placeholder="Espaço e conforto para viagens"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Diária (R$)</label>
            <input
              type="number"
              step="0.01"
              min="1"
              required
              value={diariaCat}
              onChange={(e) => setDiariaCat(e.target.value)}
              placeholder="180.00"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={criarCategoriaMutation.isPending}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 cursor-pointer"
          >
            Salvar Categoria
          </button>
        </form>

        <form
          onSubmit={handleCriarVeiculo}
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs"
        >
          <h2 className="text-lg font-bold text-slate-900">Novo Veículo</h2>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Categoria</label>
            <select
              value={catVeiculo || categorias[0]?.id_categoria_veiculo || ''}
              onChange={(e) => setCatVeiculo(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {categorias.map((c) => (
                <option key={c.id_categoria_veiculo} value={String(c.id_categoria_veiculo)}>
                  {c.nome} (R$ {Number(c.diaria).toFixed(2)}/dia)
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Marca</label>
              <input
                type="text"
                required
                value={marca}
                onChange={(e) => setMarca(e.target.value)}
                placeholder="Toyota"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Modelo</label>
              <input
                type="text"
                required
                value={modelo}
                onChange={(e) => setModelo(e.target.value)}
                placeholder="Corolla"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Placa</label>
              <input
                type="text"
                required
                value={placa}
                onChange={(e) => setPlaca(e.target.value)}
                placeholder="ABC1D23"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Status Inicial</label>
              <select
                value={statusVeiculo}
                onChange={(e) => setStatusVeiculo(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="disponivel">disponivel</option>
                <option value="manutencao">manutencao</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={criarVeiculoMutation.isPending}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 cursor-pointer"
          >
            Cadastrar Veículo
          </button>
        </form>
      </div>

      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900">Categorias Cadastradas</h2>
        <div className="divide-y divide-slate-100">
          {categorias.map((c) => (
            <div
              key={c.id_categoria_veiculo}
              className="py-2.5 flex items-center justify-between gap-4 text-sm"
            >
              <div>
                <span className="font-semibold text-slate-900">{c.nome}</span>{' '}
                <span className="text-slate-500">
                  — R$ {Number(c.diaria).toFixed(2)}/dia {c.descricao ? `(${c.descricao})` : ''}
                </span>
              </div>
              <button
                type="button"
                onClick={() => excluirCategoriaMutation.mutate(c.id_categoria_veiculo)}
                className="px-3 py-1 rounded bg-red-50 text-red-700 hover:bg-red-100 text-xs font-medium cursor-pointer"
              >
                Excluir
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-xs">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="py-3 px-4">Veículo</th>
              <th className="py-3 px-4">Placa</th>
              <th className="py-3 px-4">Categoria</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {veiculos.map((v) => (
              <tr key={v.id_veiculo}>
                <td className="py-3 px-4 font-medium text-slate-900">
                  {v.marca} {v.modelo}
                </td>
                <td className="py-3 px-4 text-slate-600">{v.placa}</td>
                <td className="py-3 px-4 text-slate-600">{v.categoria_nome}</td>
                <td className="py-3 px-4">
                  <select
                    value={v.status}
                    onChange={(e) =>
                      alterarStatusVeiculoMutation.mutate({
                        id: v.id_veiculo,
                        status: e.target.value,
                      })
                    }
                    className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                  >
                    <option value="disponivel">disponivel</option>
                    <option value="alugado">alugado</option>
                    <option value="manutencao">manutencao</option>
                  </select>
                </td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => excluirVeiculoMutation.mutate(v.id_veiculo)}
                    className="px-2.5 py-1 rounded bg-red-50 text-red-700 hover:bg-red-100 text-xs font-medium cursor-pointer"
                  >
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}