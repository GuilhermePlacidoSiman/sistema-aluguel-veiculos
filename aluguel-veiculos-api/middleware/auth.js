const jwt = require('jsonwebtoken')

function autenticar(req, res, next) {
  const cabecalho = req.headers.authorization || ''
  const token = cabecalho.startsWith('Bearer ') ? cabecalho.slice(7) : null

  if (!token) {
    return res.status(401).json({ erro: 'Token de autenticacao ausente.' })
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    req.usuario = payload
    return next()
  } catch {
    return res.status(401).json({ erro: 'Token invalido ou expirado.' })
  }
}

function exigirAdmin(req, res, next) {
  if (req.usuario?.perfil !== 'admin') {
    return res.status(403).json({ erro: 'Acesso permitido apenas para administrador.' })
  }
  return next()
}

module.exports = { autenticar, exigirAdmin }