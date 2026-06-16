import db from './init.js';

const INITIAL_CHALLENGES = [
  { id: 'c1', title: "Daily Deep Work", description: "Complete 1 hour of focused study time today.", total: 60, type: "minutes", xpReward: 50, coinsReward: 20, color: "bg-blue-500" },
  { id: 'c2', title: "7-Day Streak", description: "Study every day for 7 days straight.", total: 7, type: "days", xpReward: 500, coinsReward: 100, color: "bg-orange-500" },
  { id: 'c3', title: "Social Butterfly", description: "Join 3 different study rooms this week.", total: 3, type: "count", xpReward: 200, coinsReward: 50, color: "bg-purple-500" },
];

export function seedChallenges() {
  const insertStmt = db.prepare(`
    INSERT INTO challenges (id, title, description, total, type, xpReward, coinsReward, color)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET 
      title=excluded.title, 
      description=excluded.description, 
      total=excluded.total, 
      type=excluded.type,
      xpReward=excluded.xpReward,
      coinsReward=excluded.coinsReward,
      color=excluded.color
  `);

  const tx = db.transaction((challenges) => {
    for (const challenge of challenges) {
      insertStmt.run(
        challenge.id,
        challenge.title,
        challenge.description,
        challenge.total,
        challenge.type,
        challenge.xpReward,
        challenge.coinsReward,
        challenge.color
      );
    }
  });

  tx(INITIAL_CHALLENGES);
  console.log('Challenges seeded successfully.');
}

seedChallenges();
