const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// List all projects
router.get('/', async (req, res) => {
    try {
        const [projects] = await pool.query('SELECT * FROM projects WHERE is_published = 1 ORDER BY created_at DESC');
        res.render('projects', { title: 'Projects', projects });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// Project detail
router.get('/:id', async (req, res) => {
    try {
        const [projects] = await pool.query('SELECT * FROM projects WHERE project_id = ?', [req.params.id]);
        if (projects.length === 0) {
            return res.status(404).send('Project not found');
        }
        const project = projects[0];

        // Fetch project images
        const [images] = await pool.query('SELECT * FROM project_images WHERE project_id = ? ORDER BY display_order', [req.params.id]);

        res.render('project-detail', { title: project.title, project, images });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
