(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.Proposal = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function toNumber(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
  }

  function calculateItemTotal(item) {
    return toNumber(item.quantity) * toNumber(item.unitPrice);
  }

  function calculateTotal(items) {
    return items.reduce((total, item) => total + calculateItemTotal(item), 0);
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(toNumber(value));
  }

  function parseDate(value) {
    if (!value) {
      return null;
    }
    const date = new Date(`${value}T12:00:00`);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function toInputDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function createReference(date = new Date(), sequence = '001') {
    return `PC-${toInputDate(date).replace(/-/g, '')}-${sequence}`;
  }

  function addDays(value, days) {
    const date = parseDate(value);
    if (!date) {
      return '';
    }
    date.setDate(date.getDate() + toNumber(days));
    return toInputDate(date);
  }

  function formatDate(value) {
    const date = parseDate(value);
    if (!date) {
      return '—';
    }
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(date);
  }

  return {
    calculateItemTotal,
    calculateTotal,
    formatCurrency,
    createReference,
    addDays,
    formatDate,
    toInputDate
  };
});
