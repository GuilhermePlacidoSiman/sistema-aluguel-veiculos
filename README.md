# Sistema de Aluguel de Veículos

Aplicação web completa para gestão de veículos e aluguéis, dividida em backend (`Node.js` + `Express`), banco de dados relacional (`MySQL`) e frontend (`React` + `Vite`).

## Estrutura do Projeto

- `aluguel-veiculos-api/`: API REST em Node.js/Express, autenticação/middleware e script SQL do banco de dados (`banco de dados aluguel veiculos.sql`).
- `AluguelVeiculos-React/`: Interface web em React com rotas protegidas, listagem de veículos, gestão de aluguéis e administração de frota.

## Como Executar Localmente

### 1. Banco de Dados (MySQL)
1. Crie o banco de dados no MySQL e importe o ficheiro `aluguel-veiculos-api/banco de dados aluguel veiculos.sql`.
2. Configure as variáveis de ambiente na pasta `aluguel-veiculos-api` (com base no `.env.example`, caso exista, ou nas variáveis de ligação ao MySQL e JWT).

### 2. Backend (`aluguel-veiculos-api`)
```bash
cd aluguel-veiculos-api
npm install
npm start
```
### 3. Frontend (`AluguelVeiculos-React`)
```bash
cd AluguelVeiculos-React
npm install
npm run dev
```
Acesse a aplicação no navegador no endereço exibido pelo Vite (ex.: `http://localhost:5173`).

## Autor
Guilherme Plácido Siman — GitHub: [@GuilhermePlacidoSiman](https://github.com/GuilhermePlacidoSiman)
