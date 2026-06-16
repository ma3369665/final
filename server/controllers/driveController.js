import { Drive } from '../models/Drive.js';

export const getAssets = (req, res) => {
  try {
    res.json(Drive.getAll(req.user.userId));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch assets' });
  }
};

export const createAsset = (req, res) => {
  try {
    const asset = Drive.create(req.user.userId, req.body);
    res.status(201).json(asset);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const updateAsset = (req, res) => {
  try {
    const asset = Drive.update(req.params.id, req.user.userId, req.body);
    if (!asset) return res.status(404).json({ error: 'Asset not found' });
    res.json(asset);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteAsset = (req, res) => {
  try {
    Drive.delete(req.params.id, req.user.userId);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
