const API_URL = 'http://127.0.0.1:8000/api/livres';

const alertBox = document.getElementById('alert-box');
const tbody = document.getElementById('livres-tbody');
const form = document.getElementById('livreForm');

function showAlert(message, type = 'success') {
  alertBox.textContent = message;
  alertBox.className = `alert alert-${type}`;
}

function hideAlert() {
  alertBox.className = 'alert d-none';
  alertBox.textContent = '';
}

function escapeHtml(value) {
  const div = document.createElement('div');
  div.textContent = String(value ?? '');
  return div.innerHTML;
}

function renderStatusRow(message, isError = false) {
  const cls = isError ? 'text-danger' : 'text-muted';
  tbody.innerHTML = `<tr><td colspan="5" class="text-center ${cls}">${message}</td></tr>`;
}

async function loadCatalog() {
  renderStatusRow('Chargement...');

  try {
    const res = await fetch(API_URL, {
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const payload = await res.json();
    const livres = Array.isArray(payload) ? payload : (payload.data ?? []);

    if (livres.length === 0) {
      renderStatusRow('Aucun livre trouvé.');
      return;
    }

    tbody.innerHTML = livres.map((livre) => `
      <tr>
        <td>${escapeHtml(livre.id)}</td>
        <td>${escapeHtml(livre.titre)}</td>
        <td>${escapeHtml(livre.auteur)}</td>
        <td>${Number(livre.prix).toFixed(2)}</td>
        <td>${escapeHtml(livre.quantite)}</td>
      </tr>
    `).join('');
  } catch (err) {
    renderStatusRow('Impossible de charger le catalogue.', true);
    showAlert(`Erreur réseau ou API : ${err.message}`, 'danger');
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideAlert();

  const payload = {
    titre: document.getElementById('titre').value.trim(),
    auteur: document.getElementById('auteur').value.trim(),
    prix: Number(document.getElementById('prix').value),
    quantite: Number(document.getElementById('quantite').value),
  };

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      const msg = data.errors
        ? Object.values(data.errors).flat().join(' — ')
        : (data.message || 'Erreur de validation.');
      showAlert(msg, 'danger');
      return;
    }

    form.reset();
    showAlert('Livre ajouté avec succès.', 'success');
    await loadCatalog();
  } catch (err) {
    showAlert(`Erreur réseau : ${err.message}`, 'danger');
  }
});

loadCatalog();