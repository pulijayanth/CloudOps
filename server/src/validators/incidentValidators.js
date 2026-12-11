const HttpError = require('../middleware/HttpError');

const priorities = new Set(['low', 'medium', 'high', 'critical']);
const statuses = new Set(['open', 'in_progress', 'resolved', 'closed']);
const statusTransitions = {
  open: new Set(['in_progress']),
  in_progress: new Set(['resolved']),
  resolved: new Set(['in_progress', 'closed']),
  closed: new Set(),
};
const idPattern = /^[a-f\d]{24}$/i;

function normalizeIncidentInput(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError('Request body must be a JSON object.', 400);
  }

  const result = {};
  const errors = [];
  const textFields = ['title', 'description', 'service'];
  for (const field of textFields) {
    if (Object.hasOwn(body, field)) {
      if (typeof body[field] !== 'string' || !body[field].trim()) {
        errors.push(`${field} must be a non-empty string.`);
      } else {
        result[field] = body[field].trim();
      }
    } else if (!partial) {
      errors.push(`${field} is required.`);
    }
  }

  if (Object.hasOwn(body, 'priority')) {
    const priority = typeof body.priority === 'string' ? body.priority.toLowerCase() : '';
    if (!priorities.has(priority)) errors.push('priority must be low, medium, high, or critical.');
    else result.priority = priority;
  } else if (!partial) {
    result.priority = 'medium';
  }

  if (Object.hasOwn(body, 'status')) {
    const status = typeof body.status === 'string' ? body.status.toLowerCase() : '';
    if (!statuses.has(status)) errors.push('status must be open, in_progress, resolved, or closed.');
    else result.status = status;
  } else if (!partial) {
    result.status = 'open';
  }

  if (Object.hasOwn(body, 'assignedTo')) {
    if (body.assignedTo === null || body.assignedTo === '') result.assignedTo = null;
    else if (typeof body.assignedTo !== 'string' || !idPattern.test(body.assignedTo)) {
      errors.push('assignedTo must be a valid user identifier or null.');
    } else result.assignedTo = body.assignedTo;
  }

  if (partial && Object.keys(result).length === 0 && errors.length === 0) {
    errors.push('Provide at least one supported field to update.');
  }
  if (errors.length) throw new HttpError('Request validation failed.', 400, errors);
  return result;
}

function assertStatusTransition(from, to, role) {
  if (from === to) return;
  if (role === 'admin' && to === 'open') return;
  if (!statusTransitions[from]?.has(to)) {
    throw new HttpError(`Status cannot move from ${from} to ${to}.`, 400);
  }
}

module.exports = { normalizeIncidentInput, assertStatusTransition };
