import { StudyRoom } from '../models/StudyRoom.js';

export const getRooms = (req, res) => {
  try {
    res.json(StudyRoom.getAll());
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch rooms' });
  }
};

export const getRoom = (req, res) => {
  try {
    const room = StudyRoom.getById(req.params.id);
    if (!room) return res.status(404).json({ error: 'Room not found' });
    res.json(room);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch room' });
  }
};

export const createRoom = (req, res) => {
  try {
    const room = StudyRoom.create(req.user.userId, req.body);
    res.status(201).json(room);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create room' });
  }
};

export const joinRoom = (req, res) => {
  try {
    const room = StudyRoom.join(req.params.id, req.user.userId);
    res.json(room);
  } catch (error) {
    res.status(500).json({ error: 'Failed to join room' });
  }
};

export const leaveRoom = (req, res) => {
  try {
    const room = StudyRoom.leave(req.params.id, req.user.userId);
    res.json(room);
  } catch (error) {
    res.status(500).json({ error: 'Failed to leave room' });
  }
};

export const addMessage = (req, res) => {
  try {
    const message = StudyRoom.addMessage(req.params.id, req.user.userId, req.body.text);
    
    // Emit via socket.io
    req.io.to(req.params.id).emit('room_message', message);
    
    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add message' });
  }
};

export const matchmake = (req, res) => {
  try {
    const room = StudyRoom.matchmake(req.user.userId);
    if (!room) return res.status(404).json({ error: 'No available rooms found' });
    res.json(room);
  } catch (error) {
    res.status(500).json({ error: 'Matchmaking failed' });
  }
};
