import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function MeusAlugueis() {
  const { token, isAdmin } = useAuth()
  const queryClient = useQueryClient()

  const {
    data: alugueis = [],
    isLoading: carregandoAlugueis,
    isError,
    error,
  } = useQuery({
    queryKey: ['alugueis'],
    queryFn: () => apiRequest('/alugueis', { token }),
  })

  const {
    data: pagamentos = [],
    isLoading: carregandoPagamentos,
  } = useQuery({
    queryKey: ['pagamentos'],
    queryFn: () => apiRequest('/pagamentos', { token }),
  })

  const alterarStatusMutation = useMutation({
    mutationFn: ({ id_aluguel, status }) =>
      apiRequest(`/alugueis/${id_aluguel}/status`, {
        method: 'PATCH',
        body: { status },
        token,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alugueis'] })
      queryClient.invalidateQueries({ queryKey: ['veiculos'] })
    },
  })

  if (carregandoAlugueis || carregandoPagamentos) {
    return <div className="text-slate-600">A carregar aluguéis e pagamentos...</div>
  }

  if (isError) {
    return (
      <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
        Erro ao carregar aluguéis: {error.message}
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isAdmin ? 'Todos os Aluguéis' : 'Meus Aluguéis'}
          </h1>
          <p className="text-sm text-slate-500">
            Acompanhe os períodos de locação, valores totais e estados.
          </p>
        </div>

        {alugueis.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
            Nenhum aluguel registado até ao momento.
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-xs">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 px-4">Veículo</th>
                  {isAdmin && <th className="py-3 px-4">Utilizador</th>}
                  <th className="py-3 px-4">Início</th>
                  <th className="py-3 px-4">Fim</th>
                  <th className="py-3 px-4">Valor Total</th>
                  <th className="py-3 px-4">Status</th>
                  {isAdmin && <th className="py-3 px-4">Ações</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {alugueis.map((a) => (
                  <tr key={a.id_aluguel}>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {a.marca} {a.modelo} ({a.placa})
                    </td>
                    {isAdmin && (
                      <td className="py-3 px-4 text-slate-600">{a.nome_usuario}</td>
                    )}
                    <td className="py-3 px-4 text-slate-600">
                      {String(a.data_inicio).slice(0, 10)}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {String(a.data_fim).slice(0, 10)}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      R$ {Number(a.valor_total).toFixed(2)}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                        {a.status}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="py-3 px-4 flex gap-2">
                        {a.status === 'ativo' && (
                          <>
                            <button
                              type="button"
                              disabled={alterarStatusMutation.isPending}
                              onClick={() =>
                                alterarStatusMutation.mutate({
                                  id_aluguel: a.id_aluguel,
                                  status: 'finalizado',
                                })
                              }
                              className="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 cursor-pointer"
                            >
                              Finalizar
                            </button>
                            <button
                              type="button"
                              disabled={alterarStatusMutation.isPending}
                              onClick={() =>
                                alterarStatusMutation.mutate({
                                  id_aluguel: a.id_aluguel,
                                  status: 'cancelado',
                                })
                              }
                              className="px-2.5 py-1 rounded bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Histórico de Pagamentos</h2>
          <p className="text-sm text-slate-500">
            Registos financeiros associados aos aluguéis.
          </p>
        </div>

        {pagamentos.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
            Nenhum pagamento registado.
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-xs">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Veículo</th>
                  {isAdmin && <th className="py-3 px-4">Utilizador</th>}
                  <th className="py-3 px-4">Forma</th>
                  <th className="py-3 px-4">Valor</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagamentos.map((pg) => (
                  <tr key={pg.id_pagamento}>
                    <td className="py-3 px-4 text-slate-500">#{pg.id_pagamento}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {pg.marca} {pg.modelo} ({pg.placa})
                    </td>
                    {isAdmin && (
                      <td className="py-3 px-4 text-slate-600">{pg.nome_usuario}</td>
                    )}
                    <td className="py-3 px-4 text-slate-600 uppercase">{pg.forma_pagamento}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      R$ {Number(pg.valor).toFixed(2)}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                        {pg.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}