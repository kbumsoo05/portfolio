require('dotenv').config();
const mysql = require('mysql2/promise');

async function addSkill() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        // Find 'Tools' category id
        const [categories] = await connection.query("SELECT category_id FROM skill_categories WHERE name = 'Tools'");
        let categoryId;

        if (categories.length > 0) {
            categoryId = categories[0].category_id;
        } else {
            // Create if not exists (though schema says it should)
            const [result] = await connection.query("INSERT INTO skill_categories (name, display_order) VALUES ('Tools', 5)");
            categoryId = result.insertId;
        }

        // Get user id (assuming 1 for now as per seed)
        const [users] = await connection.query("SELECT user_id FROM users LIMIT 1");
        const userId = users[0].user_id;

        // Check if n8n already exists
        const [existing] = await connection.query("SELECT * FROM skills WHERE name = 'n8n' AND user_id = ?", [userId]);

        if (existing.length === 0) {
            await connection.query("INSERT INTO skills (user_id, category_id, name, level) VALUES (?, ?, 'n8n', 4)", [userId, categoryId]);
            console.log('n8n skill added successfully.');
        } else {
            console.log('n8n skill already exists.');
        }

    } catch (err) {
        console.error('Error adding skill:', err);
    } finally {
        await connection.end();
    }
}

addSkill();
