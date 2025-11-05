# Sistema di Gestione Clienti e Materiali

Sistema web completo per la gestione di clienti, materiali ricevuti e relative caratteristiche meccaniche ed elettriche.

## Caratteristiche

- **Gestione Clienti**: anagrafica completa con nome, cognome, ragione sociale, indirizzo, P.IVA, codice fiscale, contatti
- **Gestione Materiali**: per ogni cliente è possibile registrare i materiali ricevuti con codice, quantità, data di consegna
- **Caratteristiche Personalizzabili**: per ogni materiale si possono aggiungere caratteristiche meccaniche ed elettriche con valori e unità di misura
- **Interfaccia Web Responsive**: accessibile da qualsiasi dispositivo
- **Ricerca Rapida**: ricerca clienti per nome, ragione sociale, città, ecc.

## Tecnologie Utilizzate

- **Backend**: Node.js + Express
- **Database**: SQLite (file-based, non richiede installazione di database server)
- **Frontend**: HTML5, CSS3, JavaScript vanilla
- **API**: REST API completa

## Requisiti di Sistema

- Node.js versione 14 o superiore
- NPM (incluso con Node.js)
- Sistema operativo: Windows, Linux, macOS

## Installazione

### 1. Installare Node.js

Se non hai Node.js installato sul server:

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install nodejs npm
```

**CentOS/RHEL:**
```bash
sudo yum install nodejs npm
```

**Windows:**
Scarica l'installer da [nodejs.org](https://nodejs.org/)

### 2. Installare le Dipendenze

```bash
cd backend
npm install
```

### 3. Avviare il Server

```bash
npm start
```

Il server sarà disponibile su: `http://localhost:3000`

## Deployment su Server Interno

### Opzione 1: Esecuzione Manuale

1. Copia l'intera cartella del progetto sul server
2. Installa le dipendenze: `cd backend && npm install`
3. Avvia il server: `npm start`

### Opzione 2: Esecuzione come Servizio (Linux con systemd)

Crea un file di servizio:

```bash
sudo nano /etc/systemd/system/gestione-clienti.service
```

Inserisci il seguente contenuto (modifica i percorsi):

```ini
[Unit]
Description=Sistema Gestione Clienti
After=network.target

[Service]
Type=simple
User=tu_utente
WorkingDirectory=/percorso/completo/alla/cartella/backend
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=10
StandardOutput=syslog
StandardError=syslog
SyslogIdentifier=gestione-clienti

Environment=NODE_ENV=production
Environment=PORT=3000

[Install]
WantedBy=multi-user.target
```

Abilita e avvia il servizio:

```bash
sudo systemctl daemon-reload
sudo systemctl enable gestione-clienti
sudo systemctl start gestione-clienti
sudo systemctl status gestione-clienti
```

### Opzione 3: Esecuzione con PM2 (Consigliato per produzione)

PM2 è un process manager che mantiene l'applicazione sempre attiva e la riavvia in caso di crash.

```bash
# Installa PM2 globalmente
npm install -g pm2

# Avvia l'applicazione
cd backend
pm2 start server.js --name "gestione-clienti"

# Configura PM2 per avviarsi all'avvio del sistema
pm2 startup
pm2 save

# Comandi utili PM2
pm2 status              # Mostra stato applicazioni
pm2 logs gestione-clienti   # Mostra i log
pm2 restart gestione-clienti   # Riavvia l'applicazione
pm2 stop gestione-clienti      # Ferma l'applicazione
```

## Configurazione Porta

Per cambiare la porta (default: 3000), puoi impostare la variabile d'ambiente PORT:

```bash
PORT=8080 npm start
```

O con PM2:
```bash
PORT=8080 pm2 start server.js --name "gestione-clienti"
```

## Accesso da Altri Dispositivi

Una volta avviato il server, l'applicazione sarà accessibile da altri dispositivi sulla stessa rete usando l'indirizzo IP del server:

```
http://INDIRIZZO-IP-SERVER:3000
```

Per trovare l'IP del server:

**Linux/Mac:**
```bash
ip addr show  # oppure: ifconfig
```

**Windows:**
```bash
ipconfig
```

## Firewall

Assicurati che la porta sia aperta nel firewall:

**Ubuntu/Debian (ufw):**
```bash
sudo ufw allow 3000/tcp
```

**CentOS/RHEL (firewalld):**
```bash
sudo firewall-cmd --permanent --add-port=3000/tcp
sudo firewall-cmd --reload
```

## Backup del Database

Il database è un singolo file `database.db` nella cartella `backend/`.

Per fare un backup:
```bash
cp backend/database.db backup/database_$(date +%Y%m%d_%H%M%S).db
```

Per ripristinare un backup:
```bash
cp backup/database_XXXXXX.db backend/database.db
```

## Struttura del Progetto

```
.
├── backend/
│   ├── server.js           # Server Express e API
│   ├── database.db         # Database SQLite (creato automaticamente)
│   ├── package.json        # Dipendenze Node.js
│   └── node_modules/       # Librerie installate
├── frontend/
│   ├── index.html          # Interfaccia utente principale
│   ├── style.css           # Stili dell'applicazione
│   └── app.js              # Logica frontend
└── README.md               # Questo file
```

## API Endpoints

### Clienti
- `GET /api/clienti` - Lista tutti i clienti
- `GET /api/clienti/:id` - Dettagli cliente
- `POST /api/clienti` - Crea nuovo cliente
- `PUT /api/clienti/:id` - Aggiorna cliente
- `DELETE /api/clienti/:id` - Elimina cliente

### Materiali
- `GET /api/clienti/:id/materiali` - Lista materiali di un cliente
- `GET /api/materiali/:id` - Dettagli materiale con caratteristiche
- `POST /api/clienti/:id/materiali` - Crea nuovo materiale
- `PUT /api/materiali/:id` - Aggiorna materiale
- `DELETE /api/materiali/:id` - Elimina materiale

### Caratteristiche Meccaniche
- `POST /api/materiali/:id/caratteristiche-meccaniche` - Aggiungi caratteristica
- `PUT /api/caratteristiche-meccaniche/:id` - Aggiorna caratteristica
- `DELETE /api/caratteristiche-meccaniche/:id` - Elimina caratteristica

### Caratteristiche Elettriche
- `POST /api/materiali/:id/caratteristiche-elettriche` - Aggiungi caratteristica
- `PUT /api/caratteristiche-elettriche/:id` - Aggiorna caratteristica
- `DELETE /api/caratteristiche-elettriche/:id` - Elimina caratteristica

## Sicurezza

**IMPORTANTE**: Questa è una versione base senza autenticazione. Per uso in produzione si consiglia di:

1. Aggiungere autenticazione utente (username/password)
2. Implementare HTTPS con certificato SSL
3. Limitare l'accesso alla rete aziendale tramite firewall
4. Fare backup regolari del database
5. Implementare logging delle operazioni

## Aggiornamenti Futuri Consigliati

- Sistema di autenticazione utenti
- Esportazione dati in PDF/Excel
- Caricamento documenti/foto per materiali
- Dashboard con statistiche
- Sistema di notifiche
- Multi-utente con permessi

## Troubleshooting

### Il server non parte
- Verifica che Node.js sia installato: `node --version`
- Verifica che la porta 3000 non sia già in uso: `lsof -i :3000` (Linux/Mac) o `netstat -ano | findstr :3000` (Windows)

### Non riesco ad accedere da altri dispositivi
- Verifica che server e client siano sulla stessa rete
- Controlla il firewall del server
- Verifica che il server sia in ascolto su `0.0.0.0` e non solo su `localhost`

### Errori di database
- Verifica i permessi di scrittura sulla cartella `backend/`
- Se il database è corrotto, ripristina da backup

## Supporto

Per problemi o domande, consulta i log del server:
- Se avviato manualmente: controlla l'output del terminale
- Se avviato con systemd: `sudo journalctl -u gestione-clienti -f`
- Se avviato con PM2: `pm2 logs gestione-clienti`

## Licenza

Proprietario dell'azienda - Uso interno
