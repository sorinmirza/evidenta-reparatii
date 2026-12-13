// CONFIGURARE GOOGLE (trebuie completat ulterior)
const CONFIG = {
    clientId: '799389497970-7m3n6o7n3ql8r78eok7tac68b1tb22vk.apps.googleusercontent.com',
    scope: 'https://www.googleapis.com/auth/spreadsheets',
    discoveryServiceUrl: 'https://www.googleapis.com/discovery/v1/apis/sheets/v4/spreadsheets',
    spreadsheetId: '1i2sPz2p_X9DLfO0crjr7CQ2h3jbvHxjebWUfuFyno3o'
};

// --- LOGICA DE INTERFAȚĂ (Funcționează imediat) ---

// Schimbarea între secțiunea de Vizualizare și cea de Introducere
document.getElementById('btn-view').addEventListener('click', () => {
    document.getElementById('view-section').style.display = 'block';
    document.getElementById('add-section').style.display = 'none';
    document.getElementById('btn-view').classList.add('active');
    document.getElementById('btn-add').classList.remove('active');
});

document.getElementById('btn-add').addEventListener('click', () => {
    document.getElementById('view-section').style.display = 'none';
    document.getElementById('add-section').style.display = 'block';
    document.getElementById('btn-add').classList.add('active');
    document.getElementById('btn-view').classList.remove('active');
});

// Logica de căutare în tabel
document.getElementById('search-input').addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('#table-body tr');
    rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(term) ? '' : 'none';
    });
});

// Procesarea formularului de introducere
document.getElementById('entry-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const loading = document.getElementById('loading-overlay');
    loading.classList.remove('hidden');

    // Aici se va adăuga logica de trimitere către Google Sheets
    setTimeout(() => {
        alert("Formularul a fost validat local! (Conectarea la Google Sheets necesită configurarea ID-urilor în cod).");
        loading.classList.add('hidden');
    }, 1000);
});

// --- LOGICA GOOGLE SHEETS (Se activează după setarea corectă a API) ---
let tokenClient;
let gapi;

async function initGapi() {
    gapi.load('client', async () => {
        await gapi.client.init({
            apiKey: 'YOUR_API_KEY', // Opțional pentru funcții de bază
            discoveryDocs: [CONFIG.discoveryServiceUrl],
        });
    });
}

function initTokenClient() {
    tokenClient = google.accounts.oauth2.initTokenClient({
        clientId: CONFIG.clientId,
        scope: CONFIG.scope,
        callback: (resp) => {
            if (resp.error) {
                console.error(resp);
                return;
            }
            loadData();
        },
    });
}

async function loadData() {
    const loading = document.getElementById('loading-overlay');
    loading.classList.remove('hidden');
    try {
        const response = await gapi.client.spreadsheets.values.get({
            spreadsheetId: CONFIG.spreadsheetId,
            range: 'Reparații!A2:S',
        });
        const rows = response.data.values;
        renderTable(rows);
    } catch (err) {
        console.error("Eroare la încărcarea datelor:", err);
        alert("Eroare la conectarea cu Google Sheets. Verifică ID-urile în fișierul app.js.");
    } finally {
        loading.classList.add('hidden');
    }
}

function renderTable(rows) {
    const tbody = document.getElementById('table-body');
    tbody.innerHTML = '';
    rows.forEach(row => {
        const tr = document.createElement('tr');
        row.forEach((cell, index) => {
            const td = document.createElement('td');
            td.textContent = cell || '';
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    });
}

window.onload = () => {
    // Inițializare corectă pentru Google Identity Services
    if (typeof google !== 'undefined' && google.accounts) {
        initGapi();
        initTokenClient();
    }
};
