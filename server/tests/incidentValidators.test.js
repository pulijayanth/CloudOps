const test = require('node:test');
const assert = require('node:assert/strict');
const HttpError = require('../src/middleware/HttpError');
const { normalizeIncidentInput, assertStatusTransition } = require('../src/validators/incidentValidators');

const validIncident = { title: ' API unavailable ', description: ' Elevated 503 responses ', service: ' Payments ' };

test('normalizes required incident text and applies safe defaults', () => {
  assert.deepEqual(normalizeIncidentInput(validIncident), {
    title: 'API unavailable', description: 'Elevated 503 responses', service: 'Payments', priority: 'medium', status: 'open',
  });
});

test('rejects a missing required field', () => {
  assert.throws(() => normalizeIncidentInput({ title: 'Down', service: 'API' }), (error) => {
    assert.ok(error instanceof HttpError);
    assert.equal(error.statusCode, 400);
    assert.ok(error.details.some((message) => message.includes('description is required')));
    return true;
  });
});

test('rejects invalid priorities and statuses', () => {
  assert.throws(() => normalizeIncidentInput({ ...validIncident, priority: 'urgent-ish' }), HttpError);
  assert.throws(() => normalizeIncidentInput({ ...validIncident, status: 'done' }), HttpError);
});

test('requires a supported field in partial updates', () => {
  assert.throws(() => normalizeIncidentInput({}, { partial: true }), HttpError);
});

test('allows the expected forward status changes and rejects skipping a stage', () => {
  assert.doesNotThrow(() => assertStatusTransition('open', 'in_progress', 'developer'));
  assert.doesNotThrow(() => assertStatusTransition('in_progress', 'resolved', 'developer'));
  assert.throws(() => assertStatusTransition('open', 'closed', 'developer'), HttpError);
  assert.doesNotThrow(() => assertStatusTransition('closed', 'open', 'admin'));
});
