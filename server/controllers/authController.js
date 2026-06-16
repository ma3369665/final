import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import db from '../db/init.js';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-fallback-key';

// Helper to create initial user state (Pet, Economy, Notebooks, etc.)
function initializeUserData(userId, name) {
  const insertEconomy = db.prepare('INSERT INTO user_economy (userId) VALUES (?)');
  insertEconomy.run(userId);

  const insertPet = db.prepare(`
    INSERT INTO pets (id, userId, petId, petName)
    VALUES (?, ?, ?, ?)
  `);
  insertPet.run('pet_' + Date.now(), userId, 'fox', 'Pixel');

  const insertNotebook = db.prepare(`
    INSERT INTO notebooks (id, userId, label, icon)
    VALUES (?, ?, ?, ?)
  `);
  insertNotebook.run('notebook_' + Date.now(), userId, 'Getting Started', '🚀');
}

export const register = async (req, res) => {
  try {
    const { name, email, password, dateOfBirth, gender, mode } = req.body;

    const existingUser = User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const userId = 'u_' + Date.now() + Math.random().toString(36).substr(2, 5);
    const baseHandle = '@' + name.toLowerCase().replace(/[^a-z0-9]/g, '');
    let handle = baseHandle;
    
    // Fallback images
    const defaultProfile = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=256';
    const defaultCover = 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=1200';

    // Wrap user creation in transaction to initialize economy/pet
    const transaction = db.transaction(() => {
      User.create({
        id: userId,
        name,
        email,
        password: hashedPassword,
        dateOfBirth: dateOfBirth || null,
        gender: gender || null,
        mode: mode || 'professional',
        handle,
        profileImage: defaultProfile,
        coverImage: defaultCover
      });

      initializeUserData(userId, name);
    });

    transaction();

    const token = jwt.sign({ userId, email }, JWT_SECRET, { expiresIn: '7d' });
    
    const user = User.findById(userId);
    delete user.password;

    res.status(201).json({ token, user });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    
    const userData = { ...user };
    delete userData.password;

    res.json({ token, user: userData });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
};

export const getMe = (req, res) => {
  try {
    const user = User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const userData = { ...user };
    delete userData.password;
    res.json({ user: userData });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
