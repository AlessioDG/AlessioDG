// API Base URL
const API_URL = window.location.origin;

// Global state
let currentCliente = null;
let currentMateriale = null;
let clienti = [];

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadClienti();
});

// ============ TAB MANAGEMENT ============

function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab
    document.getElementById(`${tabName}-tab`).classList.add('active');
    event.target.classList.add('active');
}

function backToClienti() {
    currentCliente = null;
    document.getElementById('materiali-tab').style.display = 'none';
    showTab('clienti');
    document.querySelector('[onclick="showTab(\'clienti\')"]').click();
}

// ============ CLIENTI MANAGEMENT ============

async function loadClienti() {
    try {
        const response = await fetch(`${API_URL}/api/clienti`);
        clienti = await response.json();
        renderClienti(clienti);
    } catch (error) {
        console.error('Error loading clienti:', error);
        showAlert('Errore nel caricamento dei clienti', 'error');
    }
}

function renderClienti(clientiToRender) {
    const tbody = document.getElementById('clienti-tbody');

    if (clientiToRender.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    <h3>Nessun cliente trovato</h3>
                    <p>Clicca su "Nuovo Cliente" per aggiungere il primo cliente</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = clientiToRender.map(cliente => {
        const displayName = cliente.ragione_sociale ||
                          `${cliente.nome} ${cliente.cognome || ''}`.trim();
        const piva = cliente.partita_iva || cliente.codice_fiscale || '-';

        return `
            <tr class="clickable" onclick="viewClienteMateriali(${cliente.id})">
                <td><strong>${displayName}</strong></td>
                <td>${piva}</td>
                <td>${cliente.citta || '-'}</td>
                <td>${cliente.telefono || '-'}</td>
                <td class="actions-cell" onclick="event.stopPropagation()">
                    <button class="btn btn-edit" onclick="editCliente(${cliente.id})">Modifica</button>
                    <button class="btn btn-danger" onclick="deleteCliente(${cliente.id})">Elimina</button>
                </td>
            </tr>
        `;
    }).join('');
}

function searchClienti() {
    const searchTerm = document.getElementById('searchClienti').value.toLowerCase();
    const filtered = clienti.filter(cliente => {
        const searchString = `${cliente.nome} ${cliente.cognome} ${cliente.ragione_sociale} ${cliente.partita_iva} ${cliente.citta}`.toLowerCase();
        return searchString.includes(searchTerm);
    });
    renderClienti(filtered);
}

function showClienteForm() {
    document.getElementById('cliente-form').style.display = 'block';
    document.getElementById('form-title').textContent = 'Nuovo Cliente';
    document.getElementById('clienteForm').reset();
    document.getElementById('cliente-id').value = '';
    document.getElementById('cliente-form').scrollIntoView({ behavior: 'smooth' });
}

function hideClienteForm() {
    document.getElementById('cliente-form').style.display = 'none';
    document.getElementById('clienteForm').reset();
}

async function saveCliente(event) {
    event.preventDefault();

    const clienteId = document.getElementById('cliente-id').value;
    const clienteData = {
        nome: document.getElementById('nome').value,
        cognome: document.getElementById('cognome').value,
        ragione_sociale: document.getElementById('ragione_sociale').value,
        via: document.getElementById('via').value,
        citta: document.getElementById('citta').value,
        cap: document.getElementById('cap').value,
        provincia: document.getElementById('provincia').value,
        partita_iva: document.getElementById('partita_iva').value,
        codice_fiscale: document.getElementById('codice_fiscale').value,
        telefono: document.getElementById('telefono').value,
        email: document.getElementById('email').value,
        note: document.getElementById('note').value
    };

    try {
        const url = clienteId
            ? `${API_URL}/api/clienti/${clienteId}`
            : `${API_URL}/api/clienti`;

        const method = clienteId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(clienteData)
        });

        if (response.ok) {
            showAlert(clienteId ? 'Cliente aggiornato con successo' : 'Cliente creato con successo', 'success');
            hideClienteForm();
            loadClienti();
        } else {
            throw new Error('Errore nel salvataggio');
        }
    } catch (error) {
        console.error('Error saving cliente:', error);
        showAlert('Errore nel salvataggio del cliente', 'error');
    }
}

async function editCliente(id) {
    try {
        const response = await fetch(`${API_URL}/api/clienti/${id}`);
        const cliente = await response.json();

        document.getElementById('cliente-id').value = cliente.id;
        document.getElementById('nome').value = cliente.nome || '';
        document.getElementById('cognome').value = cliente.cognome || '';
        document.getElementById('ragione_sociale').value = cliente.ragione_sociale || '';
        document.getElementById('via').value = cliente.via || '';
        document.getElementById('citta').value = cliente.citta || '';
        document.getElementById('cap').value = cliente.cap || '';
        document.getElementById('provincia').value = cliente.provincia || '';
        document.getElementById('partita_iva').value = cliente.partita_iva || '';
        document.getElementById('codice_fiscale').value = cliente.codice_fiscale || '';
        document.getElementById('telefono').value = cliente.telefono || '';
        document.getElementById('email').value = cliente.email || '';
        document.getElementById('note').value = cliente.note || '';

        document.getElementById('form-title').textContent = 'Modifica Cliente';
        document.getElementById('cliente-form').style.display = 'block';
        document.getElementById('cliente-form').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('Error loading cliente:', error);
        showAlert('Errore nel caricamento del cliente', 'error');
    }
}

async function deleteCliente(id) {
    if (!confirm('Sei sicuro di voler eliminare questo cliente? Verranno eliminati anche tutti i materiali associati.')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/clienti/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showAlert('Cliente eliminato con successo', 'success');
            loadClienti();
        } else {
            throw new Error('Errore nell\'eliminazione');
        }
    } catch (error) {
        console.error('Error deleting cliente:', error);
        showAlert('Errore nell\'eliminazione del cliente', 'error');
    }
}

// ============ MATERIALI MANAGEMENT ============

async function viewClienteMateriali(clienteId) {
    try {
        const response = await fetch(`${API_URL}/api/clienti/${clienteId}`);
        currentCliente = await response.json();

        document.getElementById('cliente-name').textContent =
            currentCliente.ragione_sociale ||
            `${currentCliente.nome} ${currentCliente.cognome || ''}`.trim();

        document.getElementById('materiali-tab').style.display = 'block';
        document.getElementById('materialiTab').style.display = 'block';
        document.getElementById('materialiTab').click();

        loadMateriali(clienteId);
    } catch (error) {
        console.error('Error loading cliente:', error);
        showAlert('Errore nel caricamento del cliente', 'error');
    }
}

async function loadMateriali(clienteId) {
    try {
        const response = await fetch(`${API_URL}/api/clienti/${clienteId}/materiali`);
        const materiali = await response.json();
        renderMateriali(materiali);
    } catch (error) {
        console.error('Error loading materiali:', error);
        showAlert('Errore nel caricamento dei materiali', 'error');
    }
}

function renderMateriali(materiali) {
    const tbody = document.getElementById('materiali-tbody');

    if (materiali.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    <h3>Nessun materiale trovato</h3>
                    <p>Clicca su "Nuovo Materiale" per aggiungere il primo materiale</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = materiali.map(materiale => {
        const quantitaStr = materiale.quantita
            ? `${materiale.quantita} ${materiale.unita_misura || ''}`
            : '-';
        const dataStr = materiale.data_consegna
            ? new Date(materiale.data_consegna).toLocaleDateString('it-IT')
            : '-';

        return `
            <tr class="clickable" onclick="viewCaratteristiche(${materiale.id})">
                <td><strong>${materiale.nome_materiale}</strong></td>
                <td>${materiale.codice || '-'}</td>
                <td>${quantitaStr}</td>
                <td>${dataStr}</td>
                <td class="actions-cell" onclick="event.stopPropagation()">
                    <button class="btn btn-edit" onclick="editMateriale(${materiale.id})">Modifica</button>
                    <button class="btn btn-danger" onclick="deleteMateriale(${materiale.id})">Elimina</button>
                </td>
            </tr>
        `;
    }).join('');
}

function showMaterialeForm() {
    document.getElementById('materiale-form').style.display = 'block';
    document.getElementById('materiale-form-title').textContent = 'Nuovo Materiale';
    document.getElementById('materialeForm').reset();
    document.getElementById('materiale-id').value = '';
    document.getElementById('materiale-cliente-id').value = currentCliente.id;
    document.getElementById('materiale-form').scrollIntoView({ behavior: 'smooth' });
}

function hideMaterialeForm() {
    document.getElementById('materiale-form').style.display = 'none';
    document.getElementById('materialeForm').reset();
}

async function saveMateriale(event) {
    event.preventDefault();

    const materialeId = document.getElementById('materiale-id').value;
    const clienteId = document.getElementById('materiale-cliente-id').value || currentCliente.id;

    const materialeData = {
        nome_materiale: document.getElementById('nome_materiale').value,
        codice: document.getElementById('codice').value,
        quantita: document.getElementById('quantita').value,
        unita_misura: document.getElementById('unita_misura').value,
        data_consegna: document.getElementById('data_consegna').value,
        note: document.getElementById('materiale-note').value
    };

    try {
        let url, method;
        if (materialeId) {
            url = `${API_URL}/api/materiali/${materialeId}`;
            method = 'PUT';
        } else {
            url = `${API_URL}/api/clienti/${clienteId}/materiali`;
            method = 'POST';
        }

        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(materialeData)
        });

        if (response.ok) {
            showAlert(materialeId ? 'Materiale aggiornato con successo' : 'Materiale creato con successo', 'success');
            hideMaterialeForm();
            loadMateriali(currentCliente.id);
        } else {
            throw new Error('Errore nel salvataggio');
        }
    } catch (error) {
        console.error('Error saving materiale:', error);
        showAlert('Errore nel salvataggio del materiale', 'error');
    }
}

async function editMateriale(id) {
    try {
        const response = await fetch(`${API_URL}/api/materiali/${id}`);
        const materiale = await response.json();

        document.getElementById('materiale-id').value = materiale.id;
        document.getElementById('nome_materiale').value = materiale.nome_materiale || '';
        document.getElementById('codice').value = materiale.codice || '';
        document.getElementById('quantita').value = materiale.quantita || '';
        document.getElementById('unita_misura').value = materiale.unita_misura || '';
        document.getElementById('data_consegna').value = materiale.data_consegna || '';
        document.getElementById('materiale-note').value = materiale.note || '';

        document.getElementById('materiale-form-title').textContent = 'Modifica Materiale';
        document.getElementById('materiale-form').style.display = 'block';
        document.getElementById('materiale-form').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('Error loading materiale:', error);
        showAlert('Errore nel caricamento del materiale', 'error');
    }
}

async function deleteMateriale(id) {
    if (!confirm('Sei sicuro di voler eliminare questo materiale?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/materiali/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showAlert('Materiale eliminato con successo', 'success');
            loadMateriali(currentCliente.id);
        } else {
            throw new Error('Errore nell\'eliminazione');
        }
    } catch (error) {
        console.error('Error deleting materiale:', error);
        showAlert('Errore nell\'eliminazione del materiale', 'error');
    }
}

// ============ CARATTERISTICHE MANAGEMENT ============

async function viewCaratteristiche(materialeId) {
    try {
        const response = await fetch(`${API_URL}/api/materiali/${materialeId}`);
        currentMateriale = await response.json();

        document.getElementById('materiale-detail-name').textContent =
            `Materiale: ${currentMateriale.nome_materiale}`;

        document.getElementById('materiali-list').style.display = 'none';
        document.getElementById('materiale-form').style.display = 'none';
        document.getElementById('caratteristiche-section').style.display = 'block';

        renderCaratteristicheMeccaniche(currentMateriale.caratteristiche_meccaniche || []);
        renderCaratteristicheElettriche(currentMateriale.caratteristiche_elettriche || []);
    } catch (error) {
        console.error('Error loading materiale:', error);
        showAlert('Errore nel caricamento del materiale', 'error');
    }
}

function hideCaratteristiche() {
    document.getElementById('caratteristiche-section').style.display = 'none';
    document.getElementById('materiali-list').style.display = 'block';
    currentMateriale = null;
}

function renderCaratteristicheMeccaniche(caratteristiche) {
    const tbody = document.getElementById('meccaniche-tbody');

    if (caratteristiche.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="empty-state">Nessuna caratteristica meccanica</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = caratteristiche.map(car => `
        <tr>
            <td>${car.nome_caratteristica}</td>
            <td>${car.valore || '-'}</td>
            <td>${car.unita_misura || '-'}</td>
            <td class="actions-cell">
                <button class="btn btn-edit" onclick="editCaratteristicaMeccanica(${car.id}, '${escapeHtml(car.nome_caratteristica)}', '${escapeHtml(car.valore)}', '${escapeHtml(car.unita_misura)}')">Modifica</button>
                <button class="btn btn-danger" onclick="deleteCaratteristicaMeccanica(${car.id})">Elimina</button>
            </td>
        </tr>
    `).join('');
}

function renderCaratteristicheElettriche(caratteristiche) {
    const tbody = document.getElementById('elettriche-tbody');

    if (caratteristiche.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="empty-state">Nessuna caratteristica elettrica</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = caratteristiche.map(car => `
        <tr>
            <td>${car.nome_caratteristica}</td>
            <td>${car.valore || '-'}</td>
            <td>${car.unita_misura || '-'}</td>
            <td class="actions-cell">
                <button class="btn btn-edit" onclick="editCaratteristicaElettrica(${car.id}, '${escapeHtml(car.nome_caratteristica)}', '${escapeHtml(car.valore)}', '${escapeHtml(car.unita_misura)}')">Modifica</button>
                <button class="btn btn-danger" onclick="deleteCaratteristicaElettrica(${car.id})">Elimina</button>
            </td>
        </tr>
    `).join('');
}

// Caratteristiche Meccaniche
async function addCaratteristicaMeccanica() {
    const nome = prompt('Nome caratteristica meccanica:');
    if (!nome) return;

    const valore = prompt('Valore:');
    const unita = prompt('Unità di misura:');

    try {
        const response = await fetch(`${API_URL}/api/materiali/${currentMateriale.id}/caratteristiche-meccaniche`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nome_caratteristica: nome,
                valore: valore,
                unita_misura: unita
            })
        });

        if (response.ok) {
            showAlert('Caratteristica meccanica aggiunta', 'success');
            viewCaratteristiche(currentMateriale.id);
        }
    } catch (error) {
        console.error('Error adding caratteristica:', error);
        showAlert('Errore nell\'aggiunta della caratteristica', 'error');
    }
}

async function editCaratteristicaMeccanica(id, currentNome, currentValore, currentUnita) {
    const nome = prompt('Nome caratteristica:', currentNome);
    if (nome === null) return;

    const valore = prompt('Valore:', currentValore);
    if (valore === null) return;

    const unita = prompt('Unità di misura:', currentUnita);
    if (unita === null) return;

    try {
        const response = await fetch(`${API_URL}/api/caratteristiche-meccaniche/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nome_caratteristica: nome,
                valore: valore,
                unita_misura: unita
            })
        });

        if (response.ok) {
            showAlert('Caratteristica meccanica aggiornata', 'success');
            viewCaratteristiche(currentMateriale.id);
        }
    } catch (error) {
        console.error('Error updating caratteristica:', error);
        showAlert('Errore nell\'aggiornamento della caratteristica', 'error');
    }
}

async function deleteCaratteristicaMeccanica(id) {
    if (!confirm('Eliminare questa caratteristica?')) return;

    try {
        const response = await fetch(`${API_URL}/api/caratteristiche-meccaniche/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showAlert('Caratteristica meccanica eliminata', 'success');
            viewCaratteristiche(currentMateriale.id);
        }
    } catch (error) {
        console.error('Error deleting caratteristica:', error);
        showAlert('Errore nell\'eliminazione della caratteristica', 'error');
    }
}

// Caratteristiche Elettriche
async function addCaratteristicaElettrica() {
    const nome = prompt('Nome caratteristica elettrica:');
    if (!nome) return;

    const valore = prompt('Valore:');
    const unita = prompt('Unità di misura:');

    try {
        const response = await fetch(`${API_URL}/api/materiali/${currentMateriale.id}/caratteristiche-elettriche`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nome_caratteristica: nome,
                valore: valore,
                unita_misura: unita
            })
        });

        if (response.ok) {
            showAlert('Caratteristica elettrica aggiunta', 'success');
            viewCaratteristiche(currentMateriale.id);
        }
    } catch (error) {
        console.error('Error adding caratteristica:', error);
        showAlert('Errore nell\'aggiunta della caratteristica', 'error');
    }
}

async function editCaratteristicaElettrica(id, currentNome, currentValore, currentUnita) {
    const nome = prompt('Nome caratteristica:', currentNome);
    if (nome === null) return;

    const valore = prompt('Valore:', currentValore);
    if (valore === null) return;

    const unita = prompt('Unità di misura:', currentUnita);
    if (unita === null) return;

    try {
        const response = await fetch(`${API_URL}/api/caratteristiche-elettriche/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nome_caratteristica: nome,
                valore: valore,
                unita_misura: unita
            })
        });

        if (response.ok) {
            showAlert('Caratteristica elettrica aggiornata', 'success');
            viewCaratteristiche(currentMateriale.id);
        }
    } catch (error) {
        console.error('Error updating caratteristica:', error);
        showAlert('Errore nell\'aggiornamento della caratteristica', 'error');
    }
}

async function deleteCaratteristicaElettrica(id) {
    if (!confirm('Eliminare questa caratteristica?')) return;

    try {
        const response = await fetch(`${API_URL}/api/caratteristiche-elettriche/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showAlert('Caratteristica elettrica eliminata', 'success');
            viewCaratteristiche(currentMateriale.id);
        }
    } catch (error) {
        console.error('Error deleting caratteristica:', error);
        showAlert('Errore nell\'eliminazione della caratteristica', 'error');
    }
}

// ============ UTILITY FUNCTIONS ============

function showAlert(message, type) {
    // Remove existing alerts
    const existing = document.querySelector('.alert');
    if (existing) existing.remove();

    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;

    const container = document.querySelector('.container');
    container.insertBefore(alert, container.children[1]);

    setTimeout(() => alert.remove(), 5000);
}

function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}
