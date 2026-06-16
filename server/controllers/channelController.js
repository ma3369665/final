import { Channel } from '../models/Channel.js';

export const getChannels = (req, res) => {
  try {
    res.json(Channel.getAll());
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch channels' });
  }
};

export const sendMessage = (req, res) => {
  try {
    Channel.sendMessage(req.params.id, req.user.userId, req.body.text);
    
    // Broadcast via socket io if accessible
    if (req.io) {
      req.io.to(`channel_${req.params.id}`).emit('channel_message', {
        channelId: req.params.id,
        text: req.body.text,
        senderId: req.user.userId,
        sender: req.user.name || 'User'
      });
    }

    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
