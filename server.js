const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:password@localhost:5432/gestao_saude'
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// Middleware de Log de Acessos
app.use((req, res, next) => {
    const agora = new Date().toISOString();
    console.log(`[${agora}] Requisição ${req.method} recebida para a URL: ${req.url}`);
    next();
});

// --- ROTAS DE AUTENTICAÇÃO E TELAS ---

app.get('/', (req, res) => {
    res.redirect('/login');
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

// Validação de login com tratamento de espaços para evitar erros
app.post('/api/login', (req, res) => {
    const { usuario, senha } = req.body;
    const userClean = usuario ? usuario.trim() : '';
    const passClean = senha ? senha.trim() : '';

    if (userClean === 'Marcio' && passClean === '12345') {
        res.status(200).json({ success: true, message: 'Login bem-sucedido!' });
    } else {
        res.status(401).json({ success: false, error: 'Usuário ou senha inválidos.' });
    }
});

app.get('/cadastro', (req, res) => {
    res.sendFile(path.join(__dirname, 'cadastro_paciente.html'));
});

// --- ROTAS DA API (BANCO DE DADOS) ---

app.get('/api/pacientes', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM pacientes ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    console.error('Erro ao listar pacientes:', err);
    res.status(500).json({ error: 'Erro interno no servidor' });
  }
});

app.post('/api/pacientes', async (req, res) => {
  const { nome, idade, genero, condicao, telefone, status } = req.body;
  try {
    const query = `
      INSERT INTO pacientes (nome, idade, genero, condicao, telefone, status) 
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`;
    const values = [nome, idade || 0, genero || 'Não informado', condicao, telefone || 'Não informado', status || 'Estável'];
    const { rows } = await pool.query(query, values);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Erro ao cadastrar paciente:', err);
    res.status(500).json({ error: 'Erro ao cadastrar paciente' });
  }
});

app.delete('/api/pacientes/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM pacientes WHERE id = $1', [id]);
    res.json({ message: 'Paciente removido com sucesso' });
  } catch (err) {
    console.error('Erro ao remover paciente:', err);
    res.status(500).json({ error: 'Erro ao remover paciente' });
  }
});

app.post('/api/atendimento/chamar', async (req, res) => {
  const { pacienteId } = req.body;
  try {
    const pacRes = await pool.query('SELECT nome FROM pacientes WHERE id = $1', [pacienteId]);
    if (pacRes.rows.length === 0) return res.status(404).json({ error: 'Paciente não encontrado' });
    
    const senha = 'S-' + Math.floor(100 + Math.random() * 900);
    const query = `INSERT INTO fila_atendimento (paciente_id, senha, status) VALUES ($1, $2, 'Chamado') RETURNING *`;
    const { rows } = await pool.query(query, [pacienteId, senha]);
    
    res.status(201).json({ ...rows[0], nome: pacRes.rows[0].nome });
  } catch (err) {
    console.error('Erro ao chamar paciente:', err);
    res.status(500).json({ error: 'Erro ao chamar paciente' });
  }
});

app.post('/api/atendimento/chamar-medicacao', async (req, res) => {
    const { pacienteId } = req.body;
    try {
        const senha = 'M-' + Math.floor(100 + Math.random() * 900);
        const query = `INSERT INTO fila_atendimento (paciente_id, senha, status) VALUES ($1, $2, 'Aguardando Medicação') RETURNING *`;
        const { rows } = await pool.query(query, [pacienteId, senha]);
        res.status(201).json(rows[0]);
    } catch (err) {
        console.error('Erro ao chamar para medicação:', err);
        res.status(500).json({ error: 'Erro ao chamar para medicação' });
    }
});

app.get('/api/atendimento/painel', async (req, res) => {
  try {
    const query = `
      SELECT f.id, f.senha, f.status, p.nome, f.chamado_em 
      FROM fila_atendimento f 
      JOIN pacientes p ON f.paciente_id = p.id 
      ORDER BY f.id DESC LIMIT 5`;
    const { rows } = await pool.query(query);
    res.json(rows);
  } catch (err) {
    console.error('Erro ao buscar painel:', err);
    res.status(500).json({ error: 'Erro ao buscar painel' });
  }
});

app.listen(port, () => {
  console.log(`Servidor rodando na porta ${port}`);
});