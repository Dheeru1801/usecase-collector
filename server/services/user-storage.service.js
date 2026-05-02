const fs = require('node:fs/promises');
const path = require('node:path');

const dataDirectory = path.join(__dirname, '..', 'data');
const usersFilePath = path.join(dataDirectory, 'users.json');
const sessionsFilePath = path.join(dataDirectory, 'sessions.json');

async function ensureDataFile(filePath) {
  await fs.mkdir(dataDirectory, { recursive: true });

  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(filePath, '[]', 'utf-8');
  }
}

async function readCollection(filePath) {
  await ensureDataFile(filePath);
  const fileContent = await fs.readFile(filePath, 'utf-8');

  try {
    const records = JSON.parse(fileContent);
    return Array.isArray(records) ? records : [];
  } catch {
    return [];
  }
}

async function writeCollection(filePath, records) {
  await ensureDataFile(filePath);
  await fs.writeFile(filePath, JSON.stringify(records, null, 2), 'utf-8');
}

async function readUsers() {
  return readCollection(usersFilePath);
}

async function writeUsers(users) {
  await writeCollection(usersFilePath, users);
}

async function readSessions() {
  return readCollection(sessionsFilePath);
}

async function writeSessions(sessions) {
  await writeCollection(sessionsFilePath, sessions);
}

module.exports = {
  readSessions,
  readUsers,
  writeSessions,
  writeUsers,
};
