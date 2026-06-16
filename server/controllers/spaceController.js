import { Space } from '../models/Space.js';

export const getSpaces = (req, res) => {
  try {
    res.json(Space.getAllForUser(req.user.userId));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch spaces' });
  }
};

export const createSpace = (req, res) => {
  try {
    const space = Space.create(req.user.userId, req.body);
    res.status(201).json(space);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create space' });
  }
};

export const joinSpace = (req, res) => {
  try {
    const space = Space.join(req.params.id, req.user.userId, req.body.role || 'student');
    res.json(space);
  } catch (error) {
    res.status(500).json({ error: 'Failed to join space' });
  }
};

export const addAssignment = (req, res) => {
  try {
    const space = Space.addAssignment(req.params.id, req.body);
    res.status(201).json(space);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add assignment' });
  }
};
export const inviteMember = (req, res) => {
  try {
    const space = Space.inviteMember(req.params.id, req.body.userId, req.body.role);
    res.json(space);
  } catch (error) {
    res.status(500).json({ error: 'Failed to invite member' });
  }
};

export const removeMember = (req, res) => {
  try {
    const space = Space.removeMember(req.params.id, req.params.memberId);
    res.json(space);
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove member' });
  }
};

export const updatePermissions = (req, res) => {
  try {
    const space = Space.updatePermissions(req.params.id, req.params.memberId, req.body);
    res.json(space);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update permissions' });
  }
};

export const giveMemberXp = (req, res) => {
  try {
    const space = Space.giveXp(req.params.id, req.params.memberId, req.body.amount || 0);
    res.json(space);
  } catch (error) {
    res.status(500).json({ error: 'Failed to give XP' });
  }
};

export const submitAssignment = (req, res) => {
  try {
    Space.submitAssignment(req.params.id, req.body.memberId, req.body.answer);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit assignment' });
  }
};

export const gradeSubmission = (req, res) => {
  try {
    Space.gradeSubmission(req.params.id, req.params.memberId, req.body.status, req.body.feedback);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to grade submission' });
  }
};

export const updateAssignmentStatus = (req, res) => {
  try {
    Space.updateAssignmentStatus(req.params.id, req.body.status);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update assignment status' });
  }
};

export const addAnnouncement = (req, res) => {
  try {
    const space = Space.addAnnouncement(req.params.id, req.body.author, req.body.text, req.body.type);
    res.status(201).json(space);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add announcement' });
  }
};

export const addResource = (req, res) => {
  try {
    const space = Space.addResource(req.params.id, req.body.name, req.body.type, req.body.size, req.body.url);
    res.status(201).json(space);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add resource' });
  }
};

export const addChatMessage = (req, res) => {
  try {
    const space = Space.addChatMessage(req.params.id, req.body.sender, req.body.text, req.body.isAdvisor);
    res.status(201).json(space);
  } catch (error) {
    res.status(500).json({ error: 'Failed to send chat message' });
  }
};
