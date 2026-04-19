const router  = require('express').Router();
const { pool } = require('../config/database');
const auth     = require('../middleware/auth');
const { uploadProject } = require('../middleware/upload');

// GET /api/skills — public
router.get('/', async (req, res) => {
  try {
    const r = await pool.query('SELECT * FROM skills ORDER BY sort_order, id');
    res.json(r.rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/skills/:id — public
router.get('/:id', async (req, res) => {
  try {
    const r = await pool.query('SELECT * FROM skills WHERE id=$1', [req.params.id]);
    if (!r.rows[0]) return res.status(404).json({ error: 'Not found' });
    res.json(r.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/skills — admin
router.post('/', auth, uploadProject.fields([
  { name: 'image', maxCount: 1 },
  { name: 'file',  maxCount: 1 },
]), async (req, res) => {
  const { title, description, icon, color, sort_order } = req.body;
  const image_url = req.files?.image?.[0] ? `/uploads/projects/${req.files.image[0].filename}` : null;
  const file_url  = req.files?.file?.[0]  ? `/uploads/projects/${req.files.file[0].filename}`  : null;
  try {
    const r = await pool.query(
      'INSERT INTO skills (title,description,icon,color,image_url,file_url,sort_order) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
      [title, description, icon||'⚙️', color||'#4BBAB5', image_url, file_url, parseInt(sort_order)||0]
    );
    res.status(201).json(r.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PUT /api/skills/:id — admin
router.put('/:id', auth, uploadProject.fields([
  { name: 'image', maxCount: 1 },
  { name: 'file',  maxCount: 1 },
]), async (req, res) => {
  const { title, description, icon, color, sort_order } = req.body;
  try {
    const ex = await pool.query('SELECT * FROM skills WHERE id=$1', [req.params.id]);
    if (!ex.rows[0]) return res.status(404).json({ error: 'Not found' });
    const image_url = req.files?.image?.[0] ? `/uploads/projects/${req.files.image[0].filename}` : ex.rows[0].image_url;
    const file_url  = req.files?.file?.[0]  ? `/uploads/projects/${req.files.file[0].filename}`  : ex.rows[0].file_url;
    const r = await pool.query(
      'UPDATE skills SET title=$1,description=$2,icon=$3,color=$4,image_url=$5,file_url=$6,sort_order=$7,updated_at=NOW() WHERE id=$8 RETURNING *',
      [title, description, icon||'⚙️', color||'#4BBAB5', image_url, file_url, parseInt(sort_order)||0, req.params.id]
    );
    res.json(r.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE /api/skills/:id — admin
router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM skills WHERE id=$1', [req.params.id]);
    res.json({ message: 'Skill deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
