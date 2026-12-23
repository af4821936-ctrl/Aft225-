const {
  calculateItemTotal,
  calculateTotal,
  formatCurrency,
  createReference,
  addDays,
  formatDate,
  toInputDate
} = window.Proposal;

const STORAGE_KEY = 'proposition-commerciale:v1';
const form = document.querySelector('#proposal-form');
const itemsContainer = document.querySelector('#items');
const itemTemplate = document.querySelector('#item-template');
const saveStatus = document.querySelector('[data-save-status]');

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return `item-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function createDefaultData() {
  const today = new Date();
  return {
    providerName: '',
    providerEmail: '',
    clientName: '',
    clientContact: '',
    projectName: '',
    description: '',
    reference: createReference(today),
    issueDate: toInputDate(today),
    validityDays: '30',
    notes: '',
    items: [
      {
        id: createId(),
        description: '',
        quantity: 1,
        unitPrice: 0
      }
    ]
  };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.items)) {
      return { ...createDefaultData(), ...saved };
    }
  } catch (error) {
    return createDefaultData();
  }
  return createDefaultData();
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    saveStatus.value = 'Brouillon enregistré';
  } catch (error) {
    saveStatus.value = 'Sauvegarde locale indisponible';
  }
}

function setFormValues() {
  Object.entries(state).forEach(([name, value]) => {
    const field = form.elements.namedItem(name);
    if (field && typeof field.value === 'string') {
      field.value = value;
    }
  });
}

function findItem(id) {
  return state.items.find((item) => item.id === id);
}

function updateItemTotals() {
  itemsContainer.querySelectorAll('[data-item-id]').forEach((row) => {
    const item = findItem(row.dataset.itemId);
    const total = row.querySelector('[data-item-total]');
    if (item && total) {
      total.value = formatCurrency(calculateItemTotal(item));
    }
  });
}

function renderItems() {
  itemsContainer.replaceChildren();
  state.items.forEach((item) => {
    const fragment = itemTemplate.content.cloneNode(true);
    const row = fragment.querySelector('[data-item-id]');
    row.dataset.itemId = item.id;
    row.querySelectorAll('[data-item-field]').forEach((input) => {
      input.value = item[input.dataset.itemField];
    });
    const removeButton = row.querySelector('[data-remove-item]');
    removeButton.disabled = state.items.length === 1;
    removeButton.setAttribute('aria-label', `Retirer ${item.description || 'la prestation'}`);
    itemsContainer.append(fragment);
  });
  updateItemTotals();
}

function setPreviewValue(name, value) {
  document.querySelectorAll(`[data-preview="${name}"]`).forEach((element) => {
    element.textContent = value || '—';
  });
}

function createCell(text, className) {
  const cell = document.createElement('td');
  cell.textContent = text;
  if (className) {
    cell.className = className;
  }
  return cell;
}

function renderPreviewItems() {
  const body = document.querySelector('[data-preview-items]');
  body.replaceChildren();

  if (state.items.length === 0) {
    const row = document.createElement('tr');
    const cell = createCell('Aucune prestation', 'empty-row');
    cell.colSpan = 4;
    row.append(cell);
    body.append(row);
    return;
  }

  state.items.forEach((item) => {
    const row = document.createElement('tr');
    row.append(
      createCell(item.description || 'Prestation sans intitulé'),
      createCell(String(item.quantity || 0), 'numeric'),
      createCell(formatCurrency(item.unitPrice), 'numeric'),
      createCell(formatCurrency(calculateItemTotal(item)), 'numeric')
    );
    body.append(row);
  });
}

function renderPreview() {
  setPreviewValue('providerName', state.providerName);
  setPreviewValue('providerEmail', state.providerEmail);
  setPreviewValue('clientName', state.clientName);
  setPreviewValue('clientContact', state.clientContact);
  setPreviewValue('projectName', state.projectName || 'Votre projet');
  setPreviewValue('description', state.description);
  setPreviewValue('reference', state.reference);
  setPreviewValue('issueDate', formatDate(state.issueDate));
  setPreviewValue('validUntil', formatDate(addDays(state.issueDate, state.validityDays)));
  setPreviewValue('notes', state.notes);
  document.querySelector('[data-preview-total]').textContent = formatCurrency(calculateTotal(state.items));
  renderPreviewItems();
  document.title = state.projectName
    ? `${state.projectName} — Proposition commerciale`
    : 'Proposition commerciale';
}

form.addEventListener('submit', (event) => event.preventDefault());

form.addEventListener('input', (event) => {
  const target = event.target;
  if (target.matches('[data-item-field]')) {
    const row = target.closest('[data-item-id]');
    const item = findItem(row.dataset.itemId);
    if (item) {
      item[target.dataset.itemField] = target.value;
    }
  } else if (target.name) {
    state[target.name] = target.value;
  }
  saveState();
  updateItemTotals();
  renderPreview();
});

form.addEventListener('click', (event) => {
  if (event.target.closest('[data-add-item]')) {
    state.items.push({
      id: createId(),
      description: '',
      quantity: 1,
      unitPrice: 0
    });
    renderItems();
    saveState();
    renderPreview();
    const rows = itemsContainer.querySelectorAll('[data-item-id]');
    rows[rows.length - 1].querySelector('input').focus();
  }

  const removeButton = event.target.closest('[data-remove-item]');
  if (removeButton && !removeButton.disabled) {
    const row = removeButton.closest('[data-item-id]');
    state.items = state.items.filter((item) => item.id !== row.dataset.itemId);
    renderItems();
    saveState();
    renderPreview();
  }

  if (event.target.closest('[data-reset]')) {
    const confirmed = window.confirm('Effacer les informations et repartir d’une proposition vierge ?');
    if (confirmed) {
      state = createDefaultData();
      setFormValues();
      renderItems();
      saveState();
      renderPreview();
    }
  }
});

document.querySelector('[data-print]').addEventListener('click', () => {
  renderPreview();
  window.print();
});

setFormValues();
renderItems();
renderPreview();
