const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const CONFIG_FILE = path.join(DATA_DIR, 'config.json');
const REGISTROS_FILE = path.join(DATA_DIR, 'registros.json');

function readJSON(file, def) {
  try { if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8')); } catch(e) {}
  return def;
}
function writeJSON(file, data) { fs.writeFileSync(file, JSON.stringify(data, null, 2)); }

if (!fs.existsSync(CONFIG_FILE)) writeJSON(CONFIG_FILE, {});
if (!fs.existsSync(REGISTROS_FILE)) writeJSON(REGISTROS_FILE, []);

app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/config', (req, res) => res.json(readJSON(CONFIG_FILE, {})));

app.put('/api/config', (req, res) => {
  try { writeJSON(CONFIG_FILE, req.body); res.json({ ok: true }); }
  catch(e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/registros', (req, res) => {
  const all = readJSON(REGISTROS_FILE, []);
  const { mes, desde, hasta } = req.query;
  let result = all;
  if (mes) result = all.filter(r => r.fecha && r.fecha.startsWith(mes));
  else if (desde && hasta) result = all.filter(r => r.fecha >= desde && r.fecha <= hasta);
  res.json(result);
});

app.post('/api/registros', (req, res) => {
  try {
    const all = readJSON(REGISTROS_FILE, []);
    all.unshift(req.body);
    writeJSON(REGISTROS_FILE, all);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/registros/:id', (req, res) => {
  try {
    const all = readJSON(REGISTROS_FILE, []);
    writeJSON(REGISTROS_FILE, all.filter(r => r.id !== Number(req.params.id)));
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`✓ Control Cuadrillas en http://localhost:${PORT}`));
