import React, { useState } from 'react';

export default function AddTaskModal({ skills, onSubmit, onClose }) {
  const [label, setLabel] = useState('')
  const [skill, setSkill] = useState('')
  const [priority, setPriority] = useState('medium')
  const [xp, setXp] = useState(20)

  function handleSubmit() {
    if (!label.trim()) return
    onSubmit({ label: label.trim(), skill: skill || null, priority, xp: Math.max(5, Math.min(100, Number(xp) || 20)) })
    onClose()
  }

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.7)', zIndex: 8888, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div style={{ background: 'var(--card, #111)', backdropFilter: 'blur(10px)', border: '1px solid var(--border2, #333)', borderRadius: 18, padding: 24, width: 360, maxWidth: '90vw', boxShadow: '0 20px 60px rgba(0,0,0,.6)' }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#fff', marginBottom: 18 }}>➕ Add New Task</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ fontSize: 11, color: 'var(--muted, #888)', display: 'block', marginBottom: 5 }}>Task Description *</label>
            <input
              autoFocus
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="What do you need to do?"
              style={{ width: '100%', fontSize: 12.5, padding: '7px 11px', borderRadius: 8, color: 'var(--text, #fff)', background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.07)', outline: 'none', fontFamily: 'inherit' }}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: 11, color: 'var(--muted, #888)', display: 'block', marginBottom: 5 }}>Skill Tag</label>
              <select
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border, #333)', borderRadius: 8, padding: '7px 10px', color: 'var(--text, #fff)', fontSize: 12.5, fontFamily: 'inherit', outline: 'none' }}
              >
                <option value="">(No skill)</option>
                {skills.map((s) => <option key={s.name} value={s.name}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, color: 'var(--muted, #888)', display: 'block', marginBottom: 5 }}>Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border, #333)', borderRadius: 8, padding: '7px 10px', color: 'var(--text, #fff)', fontSize: 12.5, fontFamily: 'inherit', outline: 'none' }}
              >
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🔵 Low</option>
              </select>
            </div>
          </div>
          <div>
            <label style={{ fontSize: 11, color: 'var(--muted, #888)', display: 'block', marginBottom: 5 }}>XP Reward (5–100)</label>
            <input
              type="number"
              value={xp}
              onChange={(e) => setXp(e.target.value)}
              min={5} max={100}
              style={{ width: '100%', fontSize: 12.5, padding: '7px 11px', borderRadius: 8, color: 'var(--text, #fff)', background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.07)', outline: 'none', fontFamily: 'inherit' }}
            />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
          <button
            onClick={handleSubmit}
            style={{ flex: 1, padding: 10, background: '#22c55e', color: '#061008', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
          >Add Task ✓</button>
          <button
            onClick={onClose}
            style={{ padding: '10px 16px', background: 'rgba(255,255,255,.06)', color: 'var(--muted, #888)', border: '1px solid var(--border, #333)', borderRadius: 10, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}
          >Cancel</button>
        </div>
      </div>
    </div>
  )
}
