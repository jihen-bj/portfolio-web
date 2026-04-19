const router  = require('express').Router();
const { pool } = require('../config/database');
const auth     = require('../middleware/auth');
const { uploadProject } = require('../middleware/upload');

// GET /api/projects — public
router.get('/', async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT p.*,
        COUNT(DISTINCT l.id)::int AS likes_count,
        COUNT(DISTINCT c.id)::int AS comments_count
       FROM projects p
       LEFT JOIN likes l ON l.project_id=p.id
       LEFT JOIN comments c ON c.project_id=p.id
       GROUP BY p.id ORDER BY p.created_at DESC`
    );
    res.json(r.rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/projects/stats — public (for home page)
router.get('/stats', async (req, res) => {
  try {
    const r = await pool.query(`
      SELECT
        COUNT(DISTINCT id)::int AS total_projects,
        COUNT(DISTINCT company)::int AS total_companies,
        MIN(start_date) AS first_start_date
      FROM projects
    `);
    res.json(r.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/projects/:id
router.get('/:id', async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT p.*, COUNT(DISTINCT l.id)::int AS likes_count
       FROM projects p LEFT JOIN likes l ON l.project_id=p.id
       WHERE p.id=$1 GROUP BY p.id`,
      [req.params.id]
    );
    if (!r.rows[0]) return res.status(404).json({ error: 'Not found' });
    res.json(r.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/projects — admin
router.post('/', auth, uploadProject.single('image'), async (req, res) => {
  const { title, short_desc, description, link, tags, date_project, company, start_date } = req.body;
  const image_url = req.file ? `/uploads/projects/${req.file.filename}` : null;
  const tagsArr = tags ? JSON.parse(tags) : [];
  try {
    const r = await pool.query(
      `INSERT INTO projects (title,short_desc,description,image_url,link,tags,date_project,company,start_date)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [title, short_desc, description, image_url, link, tagsArr, date_project, company, start_date||null]
    );
    req.app.get('io').emit('admin_notification', { type:'project_added', title:'New Project', body:`"${title}" published` });
    res.status(201).json(r.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PUT /api/projects/:id — admin
router.put('/:id', auth, uploadProject.single('image'), async (req, res) => {
  const { title, short_desc, description, link, tags, date_project, company, start_date } = req.body;
  const tagsArr = tags ? JSON.parse(tags) : [];
  try {
    const ex = await pool.query('SELECT * FROM projects WHERE id=$1', [req.params.id]);
    if (!ex.rows[0]) return res.status(404).json({ error: 'Not found' });
    const image_url = req.file ? `/uploads/projects/${req.file.filename}` : ex.rows[0].image_url;
    const r = await pool.query(
      `UPDATE projects SET title=$1,short_desc=$2,description=$3,image_url=$4,link=$5,
        tags=$6,date_project=$7,company=$8,start_date=$9,updated_at=NOW()
       WHERE id=$10 RETURNING *`,
      [title, short_desc, description, image_url, link, tagsArr, date_project, company, start_date||null, req.params.id]
    );
    req.app.get('io').emit('admin_notification', { type:'project_updated', title:'Project Updated', body:`"${title}" updated` });
    res.json(r.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE /api/projects/:id — admin
router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM projects WHERE id=$1', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/projects/:id/like
router.post('/:id/like', async (req, res) => {
  const ip = req.ip || req.socket.remoteAddress;
  try {
    const ex = await pool.query('SELECT id FROM likes WHERE project_id=$1 AND visitor_ip=$2', [req.params.id, ip]);
    if (ex.rows.length > 0) {
      await pool.query('DELETE FROM likes WHERE project_id=$1 AND visitor_ip=$2', [req.params.id, ip]);
      return res.json({ liked: false });
    }
    await pool.query('INSERT INTO likes (project_id,visitor_ip) VALUES($1,$2)', [req.params.id, ip]);
    await pool.query('INSERT INTO notifications (type,title,body,ref_id) VALUES($1,$2,$3,$4)',
      ['new_like','New Like ❤️','Someone liked your project', req.params.id]);
    req.app.get('io').emit('admin_notification', { type:'new_like', title:'New Like!' });
    res.json({ liked: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/projects/:id/comments
router.get('/:id/comments', async (req, res) => {
  try {
    const r = await pool.query(
      'SELECT * FROM comments WHERE project_id=$1 AND is_approved=true ORDER BY created_at ASC',
      [req.params.id]
    );
    res.json(r.rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/projects/:id/comments
router.post('/:id/comments', async (req, res) => {
  const { author_name, author_email, content } = req.body;
  if (!author_name || !content) return res.status(400).json({ error: 'Name and comment required' });
  try {
    const r = await pool.query(
      'INSERT INTO comments (project_id,author_name,author_email,content) VALUES($1,$2,$3,$4) RETURNING *',
      [req.params.id, author_name, author_email, content]
    );
    await pool.query('INSERT INTO notifications (type,title,body,ref_id) VALUES($1,$2,$3,$4)',
      ['new_comment','New Comment 💬',`${author_name} commented`, req.params.id]);
    req.app.get('io').emit('admin_notification', { type:'new_comment', title:'New Comment!', body:`${author_name}: ${content.substring(0,50)}` });
    res.status(201).json(r.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE comment — admin
router.delete('/:id/comments/:cid', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM comments WHERE id=$1', [req.params.cid]);
    res.json({ message: 'Comment deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
