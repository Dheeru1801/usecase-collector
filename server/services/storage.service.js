const fs = require('node:fs/promises');
const path = require('node:path');

const dataDirectory = path.join(__dirname, '..', 'data');
const ideasFilePath = path.join(dataDirectory, 'ideas.json');

async function ensureIdeasFile() {
  await fs.mkdir(dataDirectory, { recursive: true });

  try {
    await fs.access(ideasFilePath);
  } catch {
    await fs.writeFile(ideasFilePath, '[]', 'utf-8');
  }
}

async function readIdeas() {
  await ensureIdeasFile();
  const fileContent = await fs.readFile(ideasFilePath, 'utf-8');

  try {
    const ideas = JSON.parse(fileContent);
    return Array.isArray(ideas) ? ideas : [];
  } catch {
    return [];
  }
}

async function writeIdeas(ideas) {
  await ensureIdeasFile();
  await fs.writeFile(ideasFilePath, JSON.stringify(ideas, null, 2), 'utf-8');
}

module.exports = {
  readIdeas,
  writeIdeas,
};
