const router  = require('express').Router();
const { pool } = require('../config/database');
const auth     = require('../middleware/auth');
const { uploadCertificate } = require('../middleware/upload');

// ── Certificates (must be BEFORE /:id) ──────────────────────────────────────

// GET /api/cv/certificates — public
router.get('/certificates', async (req, res) => {
  try {
    const r = await pool.query('SELECT * FROM certificates ORDER BY created_at DESC');
    res.json(r.rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/cv/certificates — admin
router.post('/certificates', auth, uploadCertificate.single('image'), async (req, res) => {
  const { title, description, date_obtained, issuer } = req.body;
  const image_url = req.file ? `/uploads/certificates/${req.file.filename}` : null;
  try {
    const r = await pool.query(
      'INSERT INTO certificates (title,description,image_url,date_obtained,issuer) VALUES($1,$2,$3,$4,$5) RETURNING *',
      [title, description, image_url, date_obtained, issuer]
    );
    res.status(201).json(r.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PUT /api/cv/certificates/:id — admin
router.put('/certificates/:id', auth, uploadCertificate.single('image'), async (req, res) => {
  const { title, description, date_obtained, issuer } = req.body;
  try {
    const ex = await pool.query('SELECT * FROM certificates WHERE id=$1', [req.params.id]);
    if (!ex.rows[0]) return res.status(404).json({ error: 'Not found' });
    const image_url = req.file ? `/uploads/certificates/${req.file.filename}` : ex.rows[0].image_url;
    const r = await pool.query(
      'UPDATE certificates SET title=$1,description=$2,image_url=$3,date_obtained=$4,issuer=$5 WHERE id=$6 RETURNING *',
      [title, description, image_url, date_obtained, issuer, req.params.id]
    );
    res.json(r.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE /api/cv/certificates/:id — admin
router.delete('/certificates/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM certificates WHERE id=$1', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── CV Sections ──────────────────────────────────────────────────────────────

// GET /api/cv — public
router.get('/', async (req, res) => {
  try {
    const r = await pool.query('SELECT * FROM cv_sections ORDER BY sort_order');
    res.json(r.rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PUT /api/cv/:id — admin update section
router.put('/:id', auth, async (req, res) => {
  const { content } = req.body;
  try {
    const r = await pool.query(
      'UPDATE cv_sections SET content=$1, updated_at=NOW() WHERE id=$2 RETURNING *',
      [content, req.params.id]
    );
    res.json(r.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
