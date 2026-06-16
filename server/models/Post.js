import db from '../db/init.js';

export const Post = {
  getAll: (userId) => {
    // Basic feed: return all posts ordered by date.
    // Also include author details, like count, comment count, and whether current user liked it.
    const stmt = db.prepare(`
      SELECT 
        p.*, 
        u.name as authorName, 
        u.handle as authorHandle, 
        u.avatar as authorAvatar,
        (SELECT COUNT(*) FROM post_likes pl WHERE pl.postId = p.id) as likes,
        (SELECT COUNT(*) FROM post_comments pc WHERE pc.postId = p.id) as commentsCount,
        EXISTS(SELECT 1 FROM post_likes pl WHERE pl.postId = p.id AND pl.userId = ?) as likedByMe
      FROM posts p
      JOIN users u ON p.authorId = u.id
      ORDER BY p.createdAt DESC
      LIMIT 100
    `);
    
    const posts = stmt.all(userId);
    
    // Fetch comments for each post
    const commentStmt = db.prepare(`
      SELECT c.*, u.name as authorName, u.handle as authorHandle, u.avatar as authorAvatar 
      FROM post_comments c
      JOIN users u ON c.authorId = u.id
      WHERE c.postId = ?
      ORDER BY c.createdAt ASC
    `);

    for (let post of posts) {
      post.likedByMe = !!post.likedByMe;
      post.author = {
        id: post.authorId,
        name: post.authorName,
        handle: post.authorHandle,
        avatar: post.authorAvatar,
      };
      
      const comments = commentStmt.all(post.id);
      post.comments = comments.map(c => ({
        ...c,
        handle: c.authorHandle
      }));
    }

    return posts;
  },

  create: (authorId, data) => {
    const id = 'post_' + Date.now();
    const stmt = db.prepare(`
      INSERT INTO posts (id, authorId, content, imageUrl)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(id, authorId, data.content, data.imageUrl || null);
    
    // Fetch newly created post
    return Post.getById(id, authorId);
  },

  getById: (id, userId) => {
    const stmt = db.prepare(`
      SELECT 
        p.*, 
        u.name as authorName, 
        u.handle as authorHandle, 
        u.avatar as authorAvatar,
        (SELECT COUNT(*) FROM post_likes pl WHERE pl.postId = p.id) as likes,
        (SELECT COUNT(*) FROM post_comments pc WHERE pc.postId = p.id) as commentsCount,
        EXISTS(SELECT 1 FROM post_likes pl WHERE pl.postId = p.id AND pl.userId = ?) as likedByMe
      FROM posts p
      JOIN users u ON p.authorId = u.id
      WHERE p.id = ?
    `);
    
    const post = stmt.get(userId, id);
    if (!post) return null;
    
    post.likedByMe = !!post.likedByMe;
    post.author = {
      id: post.authorId,
      name: post.authorName,
      handle: post.authorHandle,
      avatar: post.authorAvatar,
    };
    
    const commentStmt = db.prepare(`
      SELECT c.*, u.name as authorName, u.handle as authorHandle, u.avatar as authorAvatar 
      FROM post_comments c
      JOIN users u ON c.authorId = u.id
      WHERE c.postId = ?
      ORDER BY c.createdAt ASC
    `);
    const comments = commentStmt.all(id);
    post.comments = comments.map(c => ({
      ...c,
      handle: c.authorHandle
    }));
    
    return post;
  },

  delete: (id, userId) => {
    const stmt = db.prepare('DELETE FROM posts WHERE id = ? AND authorId = ?');
    stmt.run(id, userId);
  },

  toggleLike: (postId, userId) => {
    const checkStmt = db.prepare('SELECT 1 FROM post_likes WHERE postId = ? AND userId = ?');
    const exists = checkStmt.get(postId, userId);

    if (exists) {
      db.prepare('DELETE FROM post_likes WHERE postId = ? AND userId = ?').run(postId, userId);
    } else {
      db.prepare('INSERT INTO post_likes (postId, userId) VALUES (?, ?)').run(postId, userId);
    }
    
    return Post.getById(postId, userId);
  },

  addComment: (postId, authorId, text) => {
    const id = 'comment_' + Date.now();
    const stmt = db.prepare(`
      INSERT INTO post_comments (id, postId, authorId, text)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(id, postId, authorId, text);
    
    return Post.getById(postId, authorId);
  }
};
