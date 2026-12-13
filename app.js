const CONFIG = {
    clientId: '799389497970-7m3n6o7n3ql8r78eok7ac68b1tb22vk.apps.googleusercontent.com',
    scope: 'https://www.googleapis.com/auth/spreadsheets',
    discoveryServiceUrl: 'https://www.googleapis.com/discovery/v1/apis/sheets/v4/spreadsheets',
    spreadsheetId: '1i2sPz2p_X9DLfO0crjr7CQ2h3jbvHxjebWUfuFyno3o'
};

let tokenClient;
let gapi;

// Inițializare Google API
async function initGapi() {
    gapi.load('client', async () => {
        await gapi.client.init({
            apiKey: 'YOUR_API_KEY', 
            discoveryDocs: [CONFIG.discoveryServiceUrl],
        });
    });
}

// Inițializare Google Identity Services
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
        renderTable(response.data.values);
    } catch (err) {
        console.error("Eroare la încărcarea datelor:", err);
        alert("Eroare la conectarea cu Google Sheets. Verifică dacă ID-urile sunt corecte.");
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

// --- Logica de Interfață (UI) ---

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

document.getElementById('search-input').addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('#table-body tr');
    rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(term) ? '' : 'none';
    });
});

// Procesarea formularului (Acum cu conectare reală la Google)
document.getElementById('entry-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const loading = document.getElementById('loading-overlay');
    loading.classList.remove('hidden');

    try {
        // Verificăm dacă avem un token valid înainte de a trimite
        await tokenClient.request1024_check(); 

        const formData = new FormData(e.target);
        
        // Mapăm datele din formulare în ordinea coloanelor din tabelul "Reparații"
        const values = [
            "", // Nr. fișă (lasat gol)
            formData.get('model'),
            formData.get('symptoms'),
            formData.get('repair_action'),
            formData.get('income'),
            new Date().toLocaleDateString('ro-RO'), // Data intr.
            formData.get('client_name'),
            formData.get('status')
        ];

        await gapi.client.spreadsheets.values.append({
            spreadsheetId: CONFIG.spreadsheetId,
            range: 'Reparații!A2',
            1000: {
                values: [values]
            }
        });

        alert("Date salvate cu succes în Google Sheets!");
        e.target.reset();
    } catch (err) {
        console.error(err);
        alert("Eroare la salvarea datelor în cloud.");
    } finally {
        loading.classList.add('hidden');
    }
});

// Inițializare la încărcare
window.onload = () => {
    gapi.load('client', async () => {
        await gapi.client.init({
            apiKey: 'YOUR_API_KEY', 
            discoveryDocs: [CONFIG.discoveryServiceUrl],
        });
    });
    initTokenClient();
};
