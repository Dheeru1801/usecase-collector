const crypto = require('node:crypto');

const {
  FREQUENCIES,
  IDEA_STATUSES,
  ROLES,
  TRIBES,
  WORKAROUNDS,
} = require('../models/idea.model');
const { readIdeas, writeIdeas } = require('./storage.service');

class ValidationError extends Error {
  constructor(errors) {
    super('Validation failed.');
    this.name = 'ValidationError';
    this.statusCode = 400;
    this.errors = errors;
  }
}

function countWords(value) {
  const normalizedValue = typeof value === 'string' ? value.trim() : '';
  return normalizedValue ? normalizedValue.split(/\s+/).length : 0;
}

function normalizeString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeTimeSpent(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const normalizedNumber = Number(value);
  return Number.isFinite(normalizedNumber) ? normalizedNumber : Number.NaN;
}

function validateIdeaPayload(payload) {
  const normalized = {
    uid: normalizeString(payload?.uid),
    name: normalizeString(payload?.name),
    tribe: normalizeString(payload?.tribe),
    role: normalizeString(payload?.role),
    description: normalizeString(payload?.description),
    frequency: normalizeString(payload?.frequency),
    workaround: normalizeString(payload?.workaround),
    timeSpent: normalizeTimeSpent(payload?.timeSpent),
    suggestion: normalizeString(payload?.suggestion),
  };

  const errors = [];

  if (!normalized.uid) {
    errors.push('UID is required.');
  }

  if (!normalized.name) {
    errors.push('Name is required.');
  }

  if (!TRIBES.includes(normalized.tribe)) {
    errors.push('Tribe/Squad must be one of the supported values.');
  }

  if (!ROLES.includes(normalized.role)) {
    errors.push('Role must be one of the supported values.');
  }

  if (!normalized.description) {
    errors.push('Problem description is required.');
  } else if (countWords(normalized.description) > 1000) {
    errors.push('Problem description must not exceed 1000 words.');
  }

  if (!FREQUENCIES.includes(normalized.frequency)) {
    errors.push('Frequency must be one of the supported values.');
  }

  if (!WORKAROUNDS.includes(normalized.workaround)) {
    errors.push('Workaround must be either Yes or No.');
  }

  if (normalized.workaround === 'No') {
    normalized.timeSpent = null;
  }

  if (
    normalized.timeSpent !== null &&
    (!Number.isFinite(normalized.timeSpent) || normalized.timeSpent < 0)
  ) {
    errors.push('Time spent must be a valid non-negative number.');
  }

  if (errors.length > 0) {
    throw new ValidationError(errors);
  }

  return normalized;
}

async function createIdea(payload, uid) {
  const normalizedPayload = validateIdeaPayload(payload);
  normalizedPayload.uid = uid;
  const ideas = await readIdeas();
  const timestamp = new Date().toISOString();

  const record = {
    id: crypto.randomUUID(),
    ...normalizedPayload,
    suggestion: normalizedPayload.suggestion || '',
    timeSpent: normalizedPayload.timeSpent,
    status: IDEA_STATUSES[0],
    jiraId: null,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  ideas.push(record);
  await writeIdeas(ideas);

  return record;
}

async function getIdeas() {
  const ideas = await readIdeas();
  return ideas.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

async function getIdeasByUid(uid) {
  const ideas = await readIdeas();
  return ideas
    .filter((idea) => idea.uid === uid)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

async function getIdeaById(id, uid) {
  const ideas = await readIdeas();
  return ideas.find((idea) => idea.id === id && idea.uid === uid) ?? null;
}

module.exports = {
  ValidationError,
  createIdea,
  getIdeaById,
  getIdeas,
  getIdeasByUid,
};
