const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
    try {
        // Fetch user info (assuming single user for portfolio)
        const [users] = await pool.query('SELECT * FROM users LIMIT 1');
        console.log('Fetched users:', users);
        const user = users[0];
        console.log('User object:', user);

        // Fetch skills
        const [skills] = await pool.query(`
      SELECT s.*, c.name as category_name 
      FROM skills s 
      JOIN skill_categories c ON s.category_id = c.category_id 
      ORDER BY c.display_order, s.display_order
    `);

        // Group skills by category
        const skillsByCategory = {};
        skills.forEach(skill => {
            if (!skillsByCategory[skill.category_name]) {
                skillsByCategory[skill.category_name] = [];
            }
            skillsByCategory[skill.category_name].push(skill);
        });

        // Fetch featured projects (limit 3)
        const [projects] = await pool.query('SELECT * FROM projects WHERE is_published = 1 ORDER BY created_at DESC LIMIT 3');

        // Helper for icons
        function getIconClass(name) {
            const lowerName = name.toLowerCase();
            if (lowerName.includes('react')) return 'devicon-react-original colored';
            if (lowerName.includes('node')) return 'devicon-nodejs-plain colored';
            if (lowerName.includes('mysql')) return 'devicon-mysql-plain colored';
            if (lowerName.includes('html')) return 'devicon-html5-plain colored';
            if (lowerName.includes('css')) return 'devicon-css3-plain colored';
            if (lowerName.includes('java')) return 'devicon-java-plain colored';
            if (lowerName.includes('python')) return 'devicon-python-plain colored';
            if (lowerName.includes('javascript') || lowerName.includes('js')) return 'devicon-javascript-plain colored';
            if (lowerName.includes('git')) return 'devicon-git-plain colored';
            if (lowerName.includes('docker')) return 'devicon-docker-plain colored';
            if (lowerName.includes('n8n')) return 'devicon-n8n-plain colored';
            return 'devicon-devicon-plain'; // Default
        }

        res.render('index', {
            title: 'Home',
            user,
            skillsByCategory,
            projects,
            getIconClass
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
