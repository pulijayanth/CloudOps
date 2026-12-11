const HttpError = require('../middleware/HttpError');

const environments = new Set(['development', 'staging', 'production']);
const statuses = new Set(['in_progress', 'successful', 'failed']);
const fields = {
  service: { max: 120, required: true },
  version: { max: 80, required: true },
  commitHash: { max: 64 },
  notes: { max: 2000 },
  failureReason: { max: 2000 },
};

function normalizeDeploymentInput(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError('Request body must be a JSON object.', 400);
  }

  const result = {};
  const errors = [];
  for (const [field, config] of Object.entries(fields)) {
    if (Object.hasOwn(body, field)) {
      if (typeof body[field] !== 'string') {
        errors.push(`${field} must be text.`);
      } else if (config.required && !body[field].trim()) {
        errors.push(`${field} is required.`);
      } else if (body[field].trim().length > config.max) {
        errors.push(`${field} must be at most ${config.max} characters.`);
      } else {
        result[field] = body[field].trim();
      }
    } else if (config.required && !partial) {
      errors.push(`${field} is required.`);
    }
  }

  if (Object.hasOwn(body, 'environment')) {
    const environment = typeof body.environment === 'string' ? body.environment.toLowerCase() : '';
    if (!environments.has(environment)) errors.push('environment must be development, staging, or production.');
    else result.environment = environment;
  } else if (!partial) errors.push('environment is required.');

  if (Object.hasOwn(body, 'status')) {
    const status = typeof body.status === 'string' ? body.status.toLowerCase() : '';
    if (!statuses.has(status)) errors.push('status must be in_progress, successful, or failed.');
    else result.status = status;
  } else if (!partial) errors.push('status is required.');

  if (partial && Object.keys(result).length === 0 && errors.length === 0) {
    errors.push('Provide at least one supported field to update.');
  }
  const failureReason = typeof result.failureReason === 'string' ? result.failureReason : '';
  if (result.status === 'failed' && !failureReason.trim()) {
    errors.push('failureReason is required for a failed deployment.');
  }
  if (errors.length) throw new HttpError('Request validation failed.', 400, errors);
  return result;
}

module.exports = { normalizeDeploymentInput, environments, statuses };

