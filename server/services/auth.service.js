const crypto = require('node:crypto');

const { readSessions, readUsers, writeSessions, writeUsers } = require('./user-storage.service');

const SESSION_DURATION_MS = 1000 * 60 * 60 * 12;

class AuthError extends Error {
  constructor(message, statusCode, code) {
    super(message);
    this.name = 'AuthError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

function normalizeUid(value) {
  return typeof value === 'string' ? value.trim().toUpperCase() : '';
}

function normalizePassword(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function createPasswordHash(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password, salt, storedHash) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(storedHash, 'hex'));
}

function validateCredentials(uid, password) {
  const errors = [];

  if (!uid) {
    errors.push('UID is required.');
  }

  if (!password) {
    errors.push('Password is required.');
  }

  if (password && password.length < 6) {
    errors.push('Password must be at least 6 characters long.');
  }

  if (errors.length > 0) {
    throw new AuthError(errors.join(' '), 400, 'INVALID_CREDENTIALS');
  }
}

function buildAuthResponse(session, user) {
  return {
    token: session.token,
    user: {
      uid: user.uid,
      hasPassword: Boolean(user.passwordHash),
      lastLoginAt: user.lastLoginAt ?? null,
    },
  };
}

async function createSession(uid) {
  const sessions = await readSessions();
  const createdAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS).toISOString();
  const session = {
    token: crypto.randomBytes(32).toString('hex'),
    uid,
    createdAt,
    expiresAt,
  };

  const activeSessions = sessions.filter(
    (existingSession) => existingSession.uid !== uid && existingSession.expiresAt > createdAt
  );

  activeSessions.push(session);
  await writeSessions(activeSessions);

  return session;
}

async function login(uidInput, passwordInput) {
  const uid = normalizeUid(uidInput);
  const password = normalizePassword(passwordInput);

  if (!uid) {
    throw new AuthError('UID is required.', 400, 'UID_REQUIRED');
  }

  if (!password) {
    throw new AuthError('Password is required.', 400, 'PASSWORD_REQUIRED');
  }

  const users = await readUsers();
  const user = users.find((record) => record.uid === uid);

  if (!user || !user.passwordHash || !user.passwordSalt) {
    throw new AuthError(
      'Password has not been set for this UID yet.',
      428,
      'PASSWORD_SETUP_REQUIRED'
    );
  }

  const isPasswordValid = verifyPassword(password, user.passwordSalt, user.passwordHash);

  if (!isPasswordValid) {
    throw new AuthError('Invalid UID or password.', 401, 'INVALID_LOGIN');
  }

  const session = await createSession(uid);
  user.lastLoginAt = new Date().toISOString();
  user.updatedAt = user.lastLoginAt;
  await writeUsers(users);

  return buildAuthResponse(session, user);
}

async function setPassword(uidInput, passwordInput) {
  const uid = normalizeUid(uidInput);
  const password = normalizePassword(passwordInput);
  validateCredentials(uid, password);

  const users = await readUsers();
  const existingUser = users.find((record) => record.uid === uid);

  if (existingUser?.passwordHash) {
    throw new AuthError('Password has already been created for this UID.', 409, 'PASSWORD_EXISTS');
  }

  const { hash, salt } = createPasswordHash(password);
  const timestamp = new Date().toISOString();

  const user = existingUser ?? {
    uid,
    createdAt: timestamp,
  };

  user.passwordHash = hash;
  user.passwordSalt = salt;
  user.updatedAt = timestamp;
  user.lastLoginAt = timestamp;

  if (!existingUser) {
    users.push(user);
  }

  await writeUsers(users);
  const session = await createSession(uid);

  return buildAuthResponse(session, user);
}

async function getSessionUser(token) {
  if (!token) {
    throw new AuthError('Authentication token is required.', 401, 'TOKEN_REQUIRED');
  }

  const sessions = await readSessions();
  const now = new Date().toISOString();
  const activeSessions = sessions.filter((session) => session.expiresAt > now);
  const session = activeSessions.find((record) => record.token === token);

  if (activeSessions.length !== sessions.length) {
    await writeSessions(activeSessions);
  }

  if (!session) {
    throw new AuthError('Session is invalid or has expired.', 401, 'SESSION_INVALID');
  }

  const users = await readUsers();
  const user = users.find((record) => record.uid === session.uid);

  if (!user) {
    throw new AuthError('User was not found for the active session.', 401, 'USER_NOT_FOUND');
  }

  return {
    session,
    user: {
      uid: user.uid,
      hasPassword: Boolean(user.passwordHash),
      lastLoginAt: user.lastLoginAt ?? null,
    },
  };
}

async function logout(token) {
  if (!token) {
    return;
  }

  const sessions = await readSessions();
  const filteredSessions = sessions.filter((session) => session.token !== token);

  if (filteredSessions.length !== sessions.length) {
    await writeSessions(filteredSessions);
  }
}

module.exports = {
  AuthError,
  getSessionUser,
  login,
  logout,
  setPassword,
};
