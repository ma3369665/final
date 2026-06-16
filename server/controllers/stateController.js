import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, '../database.json');

let writeQueue = Promise.resolve();

// Helper to read the database
async function readDB() {
  try {
    const data = await fs.readFile(DB_PATH, 'utf-8');
    if (!data || data.trim() === '') {
      return {};
    }
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await fs.writeFile(DB_PATH, '{}', 'utf-8');
      return {};
    }
    console.error('Error reading DB:', error.message);
    throw error;
  }
}

// Helper to write to the database
async function writeDB(data) {
  // Use a queue to ensure atomic-ish writes and prevent corruption
  writeQueue = writeQueue.then(async () => {
    try {
      const jsonData = JSON.stringify(data, null, 2);
      await fs.writeFile(DB_PATH, jsonData, 'utf-8');
    } catch (error) {
      console.error('Failed to write to DB:', error.message);
    }
  });
  return writeQueue;
}

export const getState = async (req, res) => {
  try {
    const storeName = req.params.storeName;
    const db = await readDB();
    
    if (db[storeName]) {
      res.json(db[storeName]);
    } else {
      // If store doesn't exist yet, return null (Zustand persist handles this)
      res.json(null);
    }
  } catch (error) {
    console.error('Error reading state:', error.message);
    res.status(500).json({ error: 'Failed to read state from database' });
  }
};

export const setState = async (req, res) => {
  try {
    const storeName = req.params.storeName;
    const stateData = req.body;
    
    const db = await readDB();
    db[storeName] = stateData;
    
    await writeDB(db);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error saving state:', error.message);
    res.status(500).json({ error: 'Failed to save state to database' });
  }
};

export const removeState = async (req, res) => {
  try {
    const storeName = req.params.storeName;
    
    const db = await readDB();
    if (db[storeName]) {
      delete db[storeName];
      await writeDB(db);
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error removing state:', error.message);
    res.status(500).json({ error: 'Failed to remove state from database' });
  }
};
