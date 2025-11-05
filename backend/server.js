const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Database setup
const db = new sqlite3.Database('./database.db', (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database tables
function initializeDatabase() {
  // Clienti table
  db.run(`CREATE TABLE IF NOT EXISTS clienti (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    cognome TEXT,
    ragione_sociale TEXT,
    via TEXT,
    citta TEXT,
    cap TEXT,
    provincia TEXT,
    partita_iva TEXT,
    codice_fiscale TEXT,
    telefono TEXT,
    email TEXT,
    note TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Materiali table
  db.run(`CREATE TABLE IF NOT EXISTS materiali (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id INTEGER NOT NULL,
    nome_materiale TEXT NOT NULL,
    codice TEXT,
    quantita REAL,
    unita_misura TEXT,
    data_consegna DATE,
    note TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clienti (id) ON DELETE CASCADE
  )`);

  // Caratteristiche meccaniche table
  db.run(`CREATE TABLE IF NOT EXISTS caratteristiche_meccaniche (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    materiale_id INTEGER NOT NULL,
    nome_caratteristica TEXT NOT NULL,
    valore TEXT,
    unita_misura TEXT,
    FOREIGN KEY (materiale_id) REFERENCES materiali (id) ON DELETE CASCADE
  )`);

  // Caratteristiche elettriche table
  db.run(`CREATE TABLE IF NOT EXISTS caratteristiche_elettriche (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    materiale_id INTEGER NOT NULL,
    nome_caratteristica TEXT NOT NULL,
    valore TEXT,
    unita_misura TEXT,
    FOREIGN KEY (materiale_id) REFERENCES materiali (id) ON DELETE CASCADE
  )`);

  console.log('Database tables initialized');
}

// ============ API ENDPOINTS - CLIENTI ============

// Get all clients
app.get('/api/clienti', (req, res) => {
  db.all('SELECT * FROM clienti ORDER BY ragione_sociale, cognome, nome', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Get single client
app.get('/api/clienti/:id', (req, res) => {
  db.get('SELECT * FROM clienti WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Cliente non trovato' });
      return;
    }
    res.json(row);
  });
});

// Create client
app.post('/api/clienti', (req, res) => {
  const {
    nome, cognome, ragione_sociale, via, citta, cap, provincia,
    partita_iva, codice_fiscale, telefono, email, note
  } = req.body;

  const sql = `INSERT INTO clienti (
    nome, cognome, ragione_sociale, via, citta, cap, provincia,
    partita_iva, codice_fiscale, telefono, email, note
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  db.run(sql, [
    nome, cognome, ragione_sociale, via, citta, cap, provincia,
    partita_iva, codice_fiscale, telefono, email, note
  ], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID, message: 'Cliente creato con successo' });
  });
});

// Update client
app.put('/api/clienti/:id', (req, res) => {
  const {
    nome, cognome, ragione_sociale, via, citta, cap, provincia,
    partita_iva, codice_fiscale, telefono, email, note
  } = req.body;

  const sql = `UPDATE clienti SET
    nome = ?, cognome = ?, ragione_sociale = ?, via = ?, citta = ?,
    cap = ?, provincia = ?, partita_iva = ?, codice_fiscale = ?,
    telefono = ?, email = ?, note = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?`;

  db.run(sql, [
    nome, cognome, ragione_sociale, via, citta, cap, provincia,
    partita_iva, codice_fiscale, telefono, email, note, req.params.id
  ], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Cliente aggiornato con successo' });
  });
});

// Delete client
app.delete('/api/clienti/:id', (req, res) => {
  db.run('DELETE FROM clienti WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Cliente eliminato con successo' });
  });
});

// ============ API ENDPOINTS - MATERIALI ============

// Get all materials for a client
app.get('/api/clienti/:clienteId/materiali', (req, res) => {
  db.all('SELECT * FROM materiali WHERE cliente_id = ? ORDER BY data_consegna DESC',
    [req.params.clienteId], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Get single material with all characteristics
app.get('/api/materiali/:id', (req, res) => {
  db.get('SELECT * FROM materiali WHERE id = ?', [req.params.id], (err, materiale) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!materiale) {
      res.status(404).json({ error: 'Materiale non trovato' });
      return;
    }

    // Get mechanical characteristics
    db.all('SELECT * FROM caratteristiche_meccaniche WHERE materiale_id = ?',
      [req.params.id], (err, meccaniche) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }

      // Get electrical characteristics
      db.all('SELECT * FROM caratteristiche_elettriche WHERE materiale_id = ?',
        [req.params.id], (err, elettriche) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }

        res.json({
          ...materiale,
          caratteristiche_meccaniche: meccaniche,
          caratteristiche_elettriche: elettriche
        });
      });
    });
  });
});

// Create material
app.post('/api/clienti/:clienteId/materiali', (req, res) => {
  const { nome_materiale, codice, quantita, unita_misura, data_consegna, note } = req.body;

  const sql = `INSERT INTO materiali (
    cliente_id, nome_materiale, codice, quantita, unita_misura, data_consegna, note
  ) VALUES (?, ?, ?, ?, ?, ?, ?)`;

  db.run(sql, [
    req.params.clienteId, nome_materiale, codice, quantita, unita_misura, data_consegna, note
  ], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID, message: 'Materiale creato con successo' });
  });
});

// Update material
app.put('/api/materiali/:id', (req, res) => {
  const { nome_materiale, codice, quantita, unita_misura, data_consegna, note } = req.body;

  const sql = `UPDATE materiali SET
    nome_materiale = ?, codice = ?, quantita = ?, unita_misura = ?,
    data_consegna = ?, note = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?`;

  db.run(sql, [
    nome_materiale, codice, quantita, unita_misura, data_consegna, note, req.params.id
  ], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Materiale aggiornato con successo' });
  });
});

// Delete material
app.delete('/api/materiali/:id', (req, res) => {
  db.run('DELETE FROM materiali WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Materiale eliminato con successo' });
  });
});

// ============ API ENDPOINTS - CARATTERISTICHE MECCANICHE ============

// Add mechanical characteristic
app.post('/api/materiali/:materialeId/caratteristiche-meccaniche', (req, res) => {
  const { nome_caratteristica, valore, unita_misura } = req.body;

  const sql = `INSERT INTO caratteristiche_meccaniche (
    materiale_id, nome_caratteristica, valore, unita_misura
  ) VALUES (?, ?, ?, ?)`;

  db.run(sql, [req.params.materialeId, nome_caratteristica, valore, unita_misura], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID, message: 'Caratteristica meccanica aggiunta' });
  });
});

// Update mechanical characteristic
app.put('/api/caratteristiche-meccaniche/:id', (req, res) => {
  const { nome_caratteristica, valore, unita_misura } = req.body;

  const sql = `UPDATE caratteristiche_meccaniche SET
    nome_caratteristica = ?, valore = ?, unita_misura = ?
    WHERE id = ?`;

  db.run(sql, [nome_caratteristica, valore, unita_misura, req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Caratteristica meccanica aggiornata' });
  });
});

// Delete mechanical characteristic
app.delete('/api/caratteristiche-meccaniche/:id', (req, res) => {
  db.run('DELETE FROM caratteristiche_meccaniche WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Caratteristica meccanica eliminata' });
  });
});

// ============ API ENDPOINTS - CARATTERISTICHE ELETTRICHE ============

// Add electrical characteristic
app.post('/api/materiali/:materialeId/caratteristiche-elettriche', (req, res) => {
  const { nome_caratteristica, valore, unita_misura } = req.body;

  const sql = `INSERT INTO caratteristiche_elettriche (
    materiale_id, nome_caratteristica, valore, unita_misura
  ) VALUES (?, ?, ?, ?)`;

  db.run(sql, [req.params.materialeId, nome_caratteristica, valore, unita_misura], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID, message: 'Caratteristica elettrica aggiunta' });
  });
});

// Update electrical characteristic
app.put('/api/caratteristiche-elettriche/:id', (req, res) => {
  const { nome_caratteristica, valore, unita_misura } = req.body;

  const sql = `UPDATE caratteristiche_elettriche SET
    nome_caratteristica = ?, valore = ?, unita_misura = ?
    WHERE id = ?`;

  db.run(sql, [nome_caratteristica, valore, unita_misura, req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Caratteristica elettrica aggiornata' });
  });
});

// Delete electrical characteristic
app.delete('/api/caratteristiche-elettriche/:id', (req, res) => {
  db.run('DELETE FROM caratteristiche_elettriche WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Caratteristica elettrica eliminata' });
  });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
  console.log(`Access from other devices on your network using your server's IP address`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('Database connection closed');
    process.exit(0);
  });
});
