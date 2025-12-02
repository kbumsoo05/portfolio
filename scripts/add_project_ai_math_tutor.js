require('dotenv').config();
const mysql = require('mysql2/promise');

async function addProject() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        // Get user id (assuming 1)
        const [users] = await connection.query("SELECT user_id FROM users LIMIT 1");
        const userId = users[0].user_id;

        const title = 'AI Math Tutor';
        const summary = 'A comprehensive math tutoring platform powered by a local LLM via n8n. Features include real-time chat, learning dashboard, skill assessments, and an incorrect answer review system. Built with React for the frontend and includes secure user authentication.';
        const techStack = 'React, n8n, Node.js, Firebase';
        const liveUrl = 'https://aitutor-94f47.web.app/';

        // Check if project already exists
        const [existing] = await connection.query("SELECT * FROM projects WHERE title = ? AND user_id = ?", [title, userId]);

        if (existing.length === 0) {
            await connection.query(`
        INSERT INTO projects (user_id, title, summary, tech_stack, live_url, is_published) 
        VALUES (?, ?, ?, ?, ?, 1)
      `, [userId, title, summary, techStack, liveUrl]);
            console.log('AI Math Tutor project added successfully.');
        } else {
            console.log('AI Math Tutor project already exists.');
        }

    } catch (err) {
        console.error('Error adding project:', err);
    } finally {
        await connection.end();
    }
}

addProject();
