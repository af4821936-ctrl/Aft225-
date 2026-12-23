const test = require('node:test');
const assert = require('node:assert/strict');
const {
  calculateItemTotal,
  calculateTotal,
  createReference,
  addDays,
  toInputDate
} = require('./proposal.js');

test('calcule le total d’une prestation', () => {
  assert.equal(calculateItemTotal({ quantity: 2, unitPrice: 149.5 }), 299);
});

test('additionne le total de toutes les prestations', () => {
  const items = [
    { quantity: 3, unitPrice: 100 },
    { quantity: 2, unitPrice: 50 }
  ];
  assert.equal(calculateTotal(items), 400);
});

test('traite les valeurs vides ou invalides comme zéro', () => {
  assert.equal(calculateItemTotal({ quantity: '', unitPrice: 'invalide' }), 0);
});

test('crée une référence datée', () => {
  assert.equal(createReference(new Date(2026, 0, 15)), 'PC-20260115-001');
});

test('calcule la date de fin de validité', () => {
  assert.equal(addDays('2026-01-15', 30), '2026-02-14');
});

test('formate une date pour un champ date', () => {
  assert.equal(toInputDate(new Date(2026, 10, 3)), '2026-11-03');
});
