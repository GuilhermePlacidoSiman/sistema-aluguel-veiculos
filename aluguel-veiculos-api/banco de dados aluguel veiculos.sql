CREATE DATABASE IF NOT EXISTS aluguel_veiculos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE aluguel_veiculos;

CREATE TABLE perfis (
  id_perfil INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  perfil ENUM('admin', 'usuario') NOT NULL DEFAULT 'usuario',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categorias_veiculos (
  id_categoria_veiculo INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL,
  descricao VARCHAR(255),
  diaria DECIMAL(10, 2) NOT NULL
);

CREATE TABLE veiculos (
  id_veiculo INT AUTO_INCREMENT PRIMARY KEY,
  id_categoria_veiculo INT NOT NULL,
  marca VARCHAR(80) NOT NULL,
  modelo VARCHAR(80) NOT NULL,
  placa VARCHAR(20) NOT NULL UNIQUE,
  status ENUM('disponivel', 'alugado', 'manutencao') NOT NULL DEFAULT 'disponivel',
  CONSTRAINT fk_veiculo_categoria
    FOREIGN KEY (id_categoria_veiculo) REFERENCES categorias_veiculos(id_categoria_veiculo)
    ON DELETE RESTRICT
);

CREATE TABLE alugueis (
  id_aluguel INT AUTO_INCREMENT PRIMARY KEY,
  id_veiculo INT NOT NULL,
  user_id INT NOT NULL,
  data_inicio DATE NOT NULL,
  data_fim DATE NOT NULL,
  valor_total DECIMAL(10, 2) NOT NULL,
  status ENUM('ativo', 'finalizado', 'cancelado') NOT NULL DEFAULT 'ativo',
  CONSTRAINT fk_aluguel_veiculo
    FOREIGN KEY (id_veiculo) REFERENCES veiculos(id_veiculo)
    ON DELETE RESTRICT,
  CONSTRAINT fk_aluguel_usuario
    FOREIGN KEY (user_id) REFERENCES perfis(user_id)
    ON DELETE CASCADE
);

CREATE TABLE pagamentos (
  id_pagamento INT AUTO_INCREMENT PRIMARY KEY,
  id_aluguel INT NOT NULL,
  valor DECIMAL(10, 2) NOT NULL,
  forma_pagamento ENUM('pix', 'cartao', 'boleto') NOT NULL,
  data_pagamento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status ENUM('pendente', 'pago', 'cancelado') NOT NULL DEFAULT 'pago',
  CONSTRAINT fk_pagamento_aluguel
    FOREIGN KEY (id_aluguel) REFERENCES alugueis(id_aluguel)
    ON DELETE CASCADE
);

INSERT INTO categorias_veiculos (nome, descricao, diaria) VALUES
  ('Economico', 'Compactos economicos para o dia a dia', 110.00),
  ('Sedan', 'Conforto e espaco para viagens', 175.00),
  ('SUV', 'Mais espaco e altura para familia', 240.00);

INSERT INTO veiculos (id_categoria_veiculo, marca, modelo, placa, status) VALUES
  (1, 'Fiat', 'Argo 1.0', 'ABC-1D23', 'disponivel'),
  (2, 'Toyota', 'Corolla XEi', 'XYZ-9K88', 'disponivel'),
  (3, 'Jeep', 'Compass Longitude', 'JEP-4H12', 'disponivel');