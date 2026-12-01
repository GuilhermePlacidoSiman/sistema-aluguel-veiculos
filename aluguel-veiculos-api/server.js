const express = require('express')
const cors = require('cors')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
require('dotenv').config()

const pool = require('./db')
const { autenticar, exigirAdmin } = require('./middleware/auth')

const app = express()
app.use(cors())
app.use(express.json())

function calcularDias(dataInicio, dataFim) {
  const inicio = new Date(dataInicio)
  const fim = new Date(dataFim)
  const diffMs = fim - inicio
  const dias = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
  return dias > 0 ? dias : 1
}


app.post('/api/auth/registro', async (req, res) => {
  try {
    const { nome, email, senha } = req.body
    if (!nome || !email || !senha) {
      return res.status(400).json({ erro: 'Nome, e-mail e senha sao obrigatorios.' })
    }

    const [existentes] = await pool.query('SELECT id_perfil FROM perfis WHERE email = ?', [email])
    if (existentes.length > 0) {
      return res.status(409).json({ erro: 'E-mail ja cadastrado.' })
    }

    const [totalPerfis] = await pool.query('SELECT COUNT(*) AS total FROM perfis')
    const perfilInicial = totalPerfis[0].total === 0 ? 'admin' : 'usuario'

    const senhaHash = await bcrypt.hash(senha, 10)
    const [result] = await pool.query(
      'INSERT INTO perfis (user_id, nome, email, senha_hash, perfil) VALUES (0, ?, ?, ?, ?)',
      [nome, email, senhaHash, perfilInicial]
    )

    const novoId = result.insertId
    await pool.query('UPDATE perfis SET user_id = ? WHERE id_perfil = ?', [novoId, novoId])

    return res.status(201).json({
      id_perfil: novoId,
      user_id: novoId,
      nome,
      email,
      perfil: perfilInicial,
    })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ erro: 'Erro ao cadastrar usuario.' })
  }
})


app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, senha } = req.body
    const [rows] = await pool.query('SELECT * FROM perfis WHERE email = ?', [email])
    if (rows.length === 0) {
      return res.status(401).json({ erro: 'Credenciais invalidas.' })
    }

    const usuario = rows[0]
    const senhaValida = await bcrypt.compare(senha, usuario.senha_hash)
    if (!senhaValida) {
      return res.status(401).json({ erro: 'Credenciais invalidas.' })
    }

    const token = jwt.sign(
      {
        user_id: usuario.user_id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil,
      },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    )

    return res.json({
      token,
      usuario: {
        user_id: usuario.user_id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil,
      },
    })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ erro: 'Erro ao realizar login.' })
  }
})


app.get('/api/categorias', autenticar, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM categorias_veiculos ORDER BY nome')
  return res.json(rows)
})

app.post('/api/categorias', autenticar, exigirAdmin, async (req, res) => {
  const { nome, descricao, diaria } = req.body
  if (!nome || !diaria) {
    return res.status(400).json({ erro: 'Nome e diaria sao obrigatorios.' })
  }
  const [result] = await pool.query(
    'INSERT INTO categorias_veiculos (nome, descricao, diaria) VALUES (?, ?, ?)',
    [nome, descricao || '', Number(diaria)]
  )
  return res.status(201).json({ id_categoria_veiculo: result.insertId, nome, descricao, diaria })
})

app.delete('/api/categorias/:id', autenticar, exigirAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM categorias_veiculos WHERE id_categoria_veiculo = ?', [req.params.id])
    return res.json({ ok: true })
  } catch {
    return res.status(400).json({ erro: 'Categoria possui veiculos vinculados.' })
  }
})


app.get('/api/veiculos', autenticar, async (req, res) => {
  const [rows] = await pool.query(`
    SELECT v.*, c.nome AS categoria_nome, c.diaria
    FROM veiculos v
    INNER JOIN categorias_veiculos c ON c.id_categoria_veiculo = v.id_categoria_veiculo
    ORDER BY v.id_veiculo DESC
  `)
  return res.json(rows)
})

app.post('/api/veiculos', autenticar, exigirAdmin, async (req, res) => {
  try {
    const { id_categoria_veiculo, marca, modelo, placa, status } = req.body
    const [result] = await pool.query(
      'INSERT INTO veiculos (id_categoria_veiculo, marca, modelo, placa, status) VALUES (?, ?, ?, ?, ?)',
      [Number(id_categoria_veiculo), marca, modelo, placa.toUpperCase(), status || 'disponivel']
    )
    return res.status(201).json({ id_veiculo: result.insertId })
  } catch (err) {
    return res.status(400).json({ erro: 'Erro ao cadastrar veiculo (verifique placa duplicada ou categoria).' })
  }
})

app.patch('/api/veiculos/:id/status', autenticar, exigirAdmin, async (req, res) => {
  const { status } = req.body
  await pool.query('UPDATE veiculos SET status = ? WHERE id_veiculo = ?', [status, req.params.id])
  return res.json({ ok: true })
})

app.delete('/api/veiculos/:id', autenticar, exigirAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM veiculos WHERE id_veiculo = ?', [req.params.id])
    return res.json({ ok: true })
  } catch {
    return res.status(400).json({ erro: 'Veiculo possui historico de aluguel.' })
  }
})


app.get('/api/alugueis', autenticar, async (req, res) => {
  const baseSql = `
    SELECT a.*, v.marca, v.modelo, v.placa, p.nome AS nome_usuario, p.email AS email_usuario
    FROM alugueis a
    INNER JOIN veiculos v ON v.id_veiculo = a.id_veiculo
    INNER JOIN perfis p ON p.user_id = a.user_id
  `
  if (req.usuario.perfil === 'admin') {
    const [rows] = await pool.query(`${baseSql} ORDER BY a.id_aluguel DESC`)
    return res.json(rows)
  }
  const [rows] = await pool.query(`${baseSql} WHERE a.user_id = ? ORDER BY a.id_aluguel DESC`, [req.usuario.user_id])
  return res.json(rows)
})

app.post('/api/alugueis', autenticar, async (req, res) => {
  const conexao = await pool.getConnection()
  try {
    const { id_veiculo, data_inicio, data_fim, forma_pagamento } = req.body
    await conexao.beginTransaction()

    const [veiculos] = await conexao.query(`
      SELECT v.*, c.diaria
      FROM veiculos v
      INNER JOIN categorias_veiculos c ON c.id_categoria_veiculo = v.id_categoria_veiculo
      WHERE v.id_veiculo = ? FOR UPDATE
    `, [Number(id_veiculo)])

    if (veiculos.length === 0) {
      await conexao.rollback()
      return res.status(404).json({ erro: 'Veiculo nao encontrado.' })
    }

    const veiculo = veiculos[0]
    if (veiculo.status !== 'disponivel') {
      await conexao.rollback()
      return res.status(400).json({ erro: 'Veiculo nao esta disponivel para aluguel.' })
    }

    const dias = calcularDias(data_inicio, data_fim)
    const valorTotal = Number((dias * Number(veiculo.diaria)).toFixed(2))

    const [aluguelRes] = await conexao.query(
      `INSERT INTO alugueis (id_veiculo, user_id, data_inicio, data_fim, valor_total, status)
       VALUES (?, ?, ?, ?, ?, 'ativo')`,
      [veiculo.id_veiculo, req.usuario.user_id, data_inicio, data_fim, valorTotal]
    )

    const idAluguel = aluguelRes.insertId

    await conexao.query(
      `INSERT INTO pagamentos (id_aluguel, valor, forma_pagamento, status)
       VALUES (?, ?, ?, 'pago')`,
      [idAluguel, valorTotal, forma_pagamento || 'pix']
    )

    await conexao.query(
      `UPDATE veiculos SET status = 'alugado' WHERE id_veiculo = ?`,
      [veiculo.id_veiculo]
    )

    await conexao.commit()
    return res.status(201).json({ id_aluguel: idAluguel, valor_total: valorTotal })
  } catch (err) {
    await conexao.rollback()
    console.error(err)
    return res.status(500).json({ erro: 'Erro ao registrar aluguel.' })
  } finally {
    conexao.release()
  }
})

app.patch('/api/alugueis/:id/status', autenticar, exigirAdmin, async (req, res) => {
  const conexao = await pool.getConnection()
  try {
    const { status } = req.body
    await conexao.beginTransaction()

    const [alugueis] = await conexao.query('SELECT * FROM alugueis WHERE id_aluguel = ?', [req.params.id])
    if (alugueis.length === 0) {
      await conexao.rollback()
      return res.status(404).json({ erro: 'Aluguel nao encontrado.' })
    }

    await conexao.query('UPDATE alugueis SET status = ? WHERE id_aluguel = ?', [status, req.params.id])

    if (status === 'finalizado' || status === 'cancelado') {
      await conexao.query('UPDATE veiculos SET status = ? WHERE id_veiculo = ?', ['disponivel', alugueis[0].id_veiculo])
    }

    await conexao.commit()
    return res.json({ ok: true })
  } catch (err) {
    await conexao.rollback()
    return res.status(500).json({ erro: 'Erro ao atualizar aluguel.' })
  } finally {
    conexao.release()
  }
})


app.get('/api/pagamentos', autenticar, async (req, res) => {
  const baseSql = `
    SELECT pg.*, a.user_id, a.data_inicio, a.data_fim, v.marca, v.modelo, v.placa, p.nome AS nome_usuario
    FROM pagamentos pg
    INNER JOIN alugueis a ON a.id_aluguel = pg.id_aluguel
    INNER JOIN veiculos v ON v.id_veiculo = a.id_veiculo
    INNER JOIN perfis p ON p.user_id = a.user_id
  `
  if (req.usuario.perfil === 'admin') {
    const [rows] = await pool.query(`${baseSql} ORDER BY pg.id_pagamento DESC`)
    return res.json(rows)
  }
  const [rows] = await pool.query(`${baseSql} WHERE a.user_id = ? ORDER BY pg.id_pagamento DESC`, [req.usuario.user_id])
  return res.json(rows)
})

const port = Number(process.env.PORT || 3001)
app.listen(port, () => {
  console.log(`API rodando em http://localhost:${port}`)
})