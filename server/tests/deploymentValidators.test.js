const test = require('node:test');
const assert = require('node:assert/strict');
const HttpError = require('../src/middleware/HttpError');
const { normalizeDeploymentInput } = require('../src/validators/deploymentValidators');

const valid = { service: ' Payments API ', version: ' v1.2.0 ', environment: 'production', status: 'successful' };

test('normalizes deployment text and accepts a completed production release', () => {
  assert.deepEqual(normalizeDeploymentInput(valid), {
    service: 'Payments API', version: 'v1.2.0', environment: 'production', status: 'successful',
  });
});

test('requires a failure reason when a deployment fails', () => {
  assert.throws(() => normalizeDeploymentInput({ ...valid, status: 'failed' }), (error) => {
    assert.ok(error instanceof HttpError);
    assert.ok(error.details.some((message) => message.includes('failureReason is required')));
    return true;
  });
});

test('rejects unknown environments and statuses', () => {
  assert.throws(() => normalizeDeploymentInput({ ...valid, environment: 'cloud' }), HttpError);
  assert.throws(() => normalizeDeploymentInput({ ...valid, status: 'rolled_back' }), HttpError);
});

test('accepts a partial status update with a failure reason', () => {
  assert.deepEqual(normalizeDeploymentInput({ status: 'failed', failureReason: 'Health check timed out.' }, { partial: true }), {
    status: 'failed', failureReason: 'Health check timed out.',
  });
});

test('rejects an empty partial update', () => {
  assert.throws(() => normalizeDeploymentInput({}, { partial: true }), HttpError);
});
