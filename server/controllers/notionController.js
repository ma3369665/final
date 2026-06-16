import { Client } from '@notionhq/client';
import dotenv from 'dotenv';

dotenv.config();

// Initialize the Notion client
const notion = new Client({ auth: process.env.NOTION_API_KEY });

export const getDatabaseData = async (req, res) => {
  try {
    const databaseId = process.env.NOTION_DATABASE_ID;
    
    if (!databaseId || !process.env.NOTION_API_KEY) {
      return res.status(400).json({ error: 'Notion API key or Database ID is missing in .env' });
    }

    const response = await notion.databases.query({
      database_id: databaseId,
    });

    res.json(response.results);
  } catch (error) {
    console.error('Error fetching data from Notion:', error.message);
    res.status(500).json({ error: error.message });
  }
};
