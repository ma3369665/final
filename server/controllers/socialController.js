import { Friend } from '../models/Friend.js';
import { DM } from '../models/DM.js';

export const getFriends = (req, res) => {
  try {
    res.json(Friend.getFriends(req.user.userId));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch friends' });
  }
};

export const sendFriendRequest = (req, res) => {
  try {
    Friend.sendRequest(req.user.userId, req.body.friendId);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const acceptFriendRequest = (req, res) => {
  try {
    Friend.acceptRequest(req.user.userId, req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const rejectFriendRequest = (req, res) => {
  try {
    Friend.rejectRequest(req.user.userId, req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const unfriend = (req, res) => {
  try {
    Friend.unfriend(req.user.userId, req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const getDMThreads = (req, res) => {
  try {
    res.json(DM.getThreads(req.user.userId));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch threads' });
  }
};

export const getDMMessages = (req, res) => {
  try {
    res.json(DM.getMessages(req.user.userId, req.params.partnerId));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
};

export const sendDM = (req, res) => {
  try {
    const msg = DM.sendMessage(req.user.userId, req.params.partnerId, req.body.text);
    res.status(201).json(msg);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
