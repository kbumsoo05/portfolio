const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', (req, res) => {
    res.render('contact', { title: 'Contact' });
});

router.post('/', async (req, res) => {
    const { name, email, subject, message } = req.body;
    try {
        await pool.query('INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)', [name, email, subject, message]);
        res.render('contact', { title: 'Contact', success: 'Message sent successfully!' });
    } catch (err) {
        console.error(err);
        res.render('contact', { title: 'Contact', error: 'Failed to send message.' });
    }
});

module.exports = router;
