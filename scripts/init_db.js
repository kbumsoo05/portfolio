require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function initDb() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        multipleStatements: true
    });

    try {
        console.log('Reading schema file...');
        const schemaSql = fs.readFileSync(path.join(__dirname, '../202145091_schema.sql'), 'utf8');

        console.log('Executing schema...');
        await connection.query(schemaSql);
        console.log('Schema executed successfully.');

        console.log('Seeding data...');
        await connection.query('USE portfolio_db');

        // Check if user exists
        const [users] = await connection.query('SELECT * FROM users LIMIT 1');
        if (users.length === 0) {
            // Create default user
            const [result] = await connection.query(`
        INSERT INTO users (email, password_hash, display_name, bio) 
        VALUES (?, ?, ?, ?)
      `, ['kbumsoo12@gmail.com', 'hashed_password', 'Bumsoo Kim', 'Full Stack Developer']);

            const userId = result.insertId;

            // Add some skills
            await connection.query(`
        INSERT INTO skills (user_id, category_id, name, level) VALUES
        (?, 1, 'React', 5),
        (?, 1, 'HTML/CSS', 5),
        (?, 2, 'Node.js', 4),
        (?, 3, 'MySQL', 4)
      `, [userId, userId, userId, userId]);

            // Add a project
            await connection.query(`
        INSERT INTO projects (user_id, title, summary, tech_stack, is_published) VALUES
        (?, 'Portfolio Website', 'My personal portfolio website built with Node.js and EJS.', 'Node.js, Express, MySQL, EJS', 1)
      `, [userId]);

            console.log('Seed data inserted.');
        } else {
            console.log('Data already exists, skipping seed.');
        }

    } catch (err) {
        console.error('Error initializing database:', err);
    } finally {
        await connection.end();
    }
}

initDb();
