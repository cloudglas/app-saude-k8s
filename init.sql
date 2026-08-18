DROP TABLE IF EXISTS pacientes CASCADE;
DROP TABLE IF EXISTS fila_atendimento CASCADE;

CREATE TABLE pacientes (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    idade INT NOT NULL,
    genero VARCHAR(20) NOT NULL,
    condicao VARCHAR(150) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    status VARCHAR(20) DEFAULT 'Estável',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE fila_atendimento (
    id SERIAL PRIMARY KEY,
    paciente_id INT REFERENCES pacientes(id) ON DELETE CASCADE,
    senha VARCHAR(20) NOT NULL,
    status VARCHAR(20) DEFAULT 'Aguardando', -- Aguardando, Chamado, Finalizado
    chamado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);