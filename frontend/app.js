const API_URL = 'http://127.0.0.1:8000/api/livres';

const alertBox = document.getElementById('alert-box');
const tbody = document.getElementById('livres-tbody');
const form = document.getElementById('livreForm');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');

let editingBookId = null;
let catalogCache = [];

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
  tbody.innerHTML = `<tr><td colspan="6" class="text-center ${cls}">${message}</td></tr>`;
}

function startEdit(bookId) {
  const livre = catalogCache.find((item) => Number(item.id) === Number(bookId));
  if (!livre) {
    showAlert('Livre introuvable dans le catalogue.', 'danger');
    return;
  }

  hideAlert();
  editingBookId = livre.id;

  document.getElementById('titre').value = livre.titre ?? '';
  document.getElementById('auteur').value = livre.auteur ?? '';
  document.getElementById('prix').value = livre.prix ?? '';
  document.getElementById('quantite').value = livre.quantite ?? '';

  if (formTitle) formTitle.textContent = `Modifier le livre #${livre.id}`;
  if (submitBtn) submitBtn.textContent = 'Enregistrer';
  if (cancelBtn) cancelBtn.classList.remove('d-none');

  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function resetFormMode() {
  editingBookId = null;
  form.reset();

  if (formTitle) formTitle.textContent = 'Ajouter un livre';
  if (submitBtn) submitBtn.textContent = 'Ajouter';
  if (cancelBtn) cancelBtn.classList.add('d-none');
}

if (cancelBtn) {
  cancelBtn.addEventListener('click', () => {
    hideAlert();
    resetFormMode();
  });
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
    catalogCache = livres;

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
        <td>
          <button type="button" class="btn btn-sm btn-warning" data-edit-id="${escapeHtml(livre.id)}">
            Modifier
          </button>
            <button type="button" class="btn btn-sm btn-danger ms-1" data-delete-id="${escapeHtml(livre.id)}">
              Supprimer
            </button>
          </td>
      </tr>
    `).join('');
  } catch (err) {
    renderStatusRow('Impossible de charger le catalogue.', true);
    showAlert(`Erreur réseau ou API : ${err.message}`, 'danger');
  }
}

tbody.addEventListener('click', async (e) => {
  const editBtn = e.target.closest('[data-edit-id]');
  if (editBtn) {
    startEdit(editBtn.dataset.editId);
    return;
  }

  const deleteBtn = e.target.closest('[data-delete-id]');
  if (!deleteBtn) return;

  const bookId = deleteBtn.dataset.deleteId;
  if (!window.confirm(`Confirmer la suppression du livre #${bookId} ?`)) {
    return;
  }

  hideAlert();
  try {
    const res = await fetch(`${API_URL}/${bookId}`, {
      method: 'DELETE',
      headers: { Accept: 'application/json' },
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      showAlert(data.message || 'Impossible de supprimer le livre.', 'danger');
      return;
    }

    if (editingBookId !== null && Number(editingBookId) === Number(bookId)) {
      resetFormMode();
    }

    showAlert('Livre supprimé avec succès.', 'success');
    await loadCatalog();
  } catch (err) {
    showAlert(`Erreur réseau : ${err.message}`, 'danger');
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideAlert();

  const payload = {
    titre: document.getElementById('titre').value.trim(),
    auteur: document.getElementById('auteur').value.trim(),
    prix: Number(document.getElementById('prix').value),
    quantite: Number(document.getElementById('quantite').value),
  };

  const isEditing = editingBookId !== null;
  const url = isEditing ? `${API_URL}/${editingBookId}` : API_URL;
  const method = isEditing ? 'PUT' : 'POST';

  try {
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const msg = data.errors
        ? Object.values(data.errors).flat().join(' — ')
        : (data.message || 'Erreur de validation.');
      showAlert(msg, 'danger');
      return;
    }

    if (isEditing) {
      resetFormMode();
      showAlert('Livre modifié avec succès.', 'success');
    } else {
      form.reset();
      showAlert('Livre ajouté avec succès.', 'success');
    }

    await loadCatalog();
  } catch (err) {
    showAlert(`Erreur réseau : ${err.message}`, 'danger');
  }
});

loadCatalog();