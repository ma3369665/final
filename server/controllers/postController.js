import { Post } from '../models/Post.js';

export const getPosts = (req, res) => {
  try {
    res.json(Post.getAll(req.user.userId));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
};

export const createPost = (req, res) => {
  try {
    res.status(201).json(Post.create(req.user.userId, req.body));
  } catch (error) {
    res.status(500).json({ error: 'Failed to create post' });
  }
};

export const deletePost = (req, res) => {
  try {
    Post.delete(req.params.id, req.user.userId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete post' });
  }
};

export const toggleLike = (req, res) => {
  try {
    const post = Post.toggleLike(req.params.id, req.user.userId);
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: 'Failed to toggle like' });
  }
};

export const addComment = (req, res) => {
  try {
    const post = Post.addComment(req.params.id, req.user.userId, req.body.text);
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add comment' });
  }
};
