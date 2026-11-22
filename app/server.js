const express = require('express');
const os = require('os');
const mysql = require('mysql2/promise');
const { createClient } = require('redis');

const VERSION = '1.0'; // <- na Parte 4 você troca para 2.0

const app = express();
app.use(express.json());

// Configuração vem de VARIÁVEIS DE AMBIENTE (requisito da atividade)
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'loja',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'loja',
  waitForConnections: true,
  connectionLimit: 5,
});

const redis = createClient({
  url: `redis://${process.env.REDIS_HOST || 'localhost'}:${process.env.REDIS_PORT || 6379}`,
});
redis.on('error', (e) => console.error('Redis:', e.message));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Tenta criar a tabela até o banco ficar pronto (a API não "morre" se o MySQL demorar)
async function initDb() {
  for (let i = 1; i <= 40; i++) {
    try {
      await pool.query(
        'CREATE TABLE IF NOT EXISTS produtos (id INT AUTO_INCREMENT PRIMARY KEY, nome VARCHAR(100) NOT NULL, preco DECIMAL(10,2) NOT NULL)'
      );
      console.log('Banco pronto.');
      return;
    } catch (e) {
      console.log(`Aguardando MySQL (tentativa ${i}): ${e.code || e.message}`);
      await sleep(3000);
    }
  }
}

app.get('/', (req, res) => res.json({ app: 'Loja', versao: VERSION, pod: os.hostname() }));

// Liveness: "o processo está vivo?"
app.get('/health', (req, res) => res.json({ status: 'ok', versao: VERSION }));

// Readiness: "posso receber tráfego?" (só se MySQL e Redis responderem)
app.get('/ready', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    await redis.ping();
    res.json({ status: 'ready' });
  } catch (e) {
    res.status(503).json({ status: 'not ready', erro: e.message });
  }
});

app.get('/produtos', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM produtos ORDER BY id');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
});

app.post('/produtos', async (req, res) => {
  const { nome, preco } = req.body || {};
  if (!nome || preco === undefined) return res.status(400).json({ erro: 'envie nome e preco' });
  try {
    const [r] = await pool.query('INSERT INTO produtos (nome, preco) VALUES (?, ?)', [nome, preco]);
    res.status(201).json({ id: r.insertId, nome, preco });
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
});

// Contador de visitas guardado no Redis
app.get('/visitas', async (req, res) => {
  try {
    res.json({ visitas: await redis.incr('visitas') });
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
});

// Gasta CPU de propósito (usada para testar o autoscaling)
app.get('/carga', (req, res) => {
  let x = 0;
  for (let i = 0; i < 3e6; i++) x += Math.sqrt(i);
  res.json({ ok: true, x });
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`API v${VERSION} na porta ${port}`));
redis.connect().catch((e) => console.error('Redis connect:', e.message));
initDb();
