import { User } from '../models/User.js';
import NodeCache from 'node-cache';

// Cache for 5 minutes (300 seconds)
const myCache = new NodeCache({ stdTTL: 300 });

export const getDirectory = (req, res) => {
  try {
    const cachedData = myCache.get('directory');
    if (cachedData) {
      return res.json(cachedData);
    }
    
    const users = User.getAllDirectory();
    myCache.set('directory', users);
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user directory' });
  }
};

export const getUser = (req, res) => {
  try {
    const user = User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    // Remove password hash from public profile
    const { password, ...publicProfile } = user;
    res.json(publicProfile);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
};

export const updateMe = (req, res) => {
  try {
    // Prevent updating restricted fields
    const { id, email, password, createdAt, updatedAt, ...updates } = req.body;
    User.updateProfile(req.user.userId, updates);
    res.json({ success: true, message: 'Profile updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

export const uploadImage = (req, res) => {
  try {
    const type = req.params.type; // 'avatar' or 'cover'
    if (!['avatar', 'cover'].includes(type)) {
      return res.status(400).json({ error: 'Invalid image type' });
    }
    
    // In a real app we'd use multer and upload to S3. 
    // Here we're accepting a base64 string or URL in req.body.image
    const updates = {};
    if (type === 'avatar') {
      updates.profileImage = req.body.image;
    } else {
      updates.coverImage = req.body.image;
    }
    
    User.updateProfile(req.user.userId, updates);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to upload image' });
  }
};
