const router  = require('express').Router();
const { pool } = require('../config/database');
const auth     = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const r = await pool.query('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 50');
    res.json(r.rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/unread-count', auth, async (req, res) => {
  try {
    const r = await pool.query('SELECT COUNT(*)::int AS count FROM notifications WHERE is_read=false');
    res.json({ count: r.rows[0].count });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/mark-all-read', auth, async (req, res) => {
  try {
    await pool.query('UPDATE notifications SET is_read=true');
    res.json({ message: 'All read' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/:id/read', auth, async (req, res) => {
  try {
    await pool.query('UPDATE notifications SET is_read=true WHERE id=$1', [req.params.id]);
    res.json({ message: 'Read' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Log visitor — public (no auth)
router.post('/visit', async (req, res) => {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const { page } = req.body;
  const ua = req.headers['user-agent'];
  try {
    await pool.query('INSERT INTO visitor_log (ip,page,user_agent) VALUES($1,$2,$3)', [ip, page, ua]);
    await pool.query(
      'INSERT INTO notifications (type,title,body) VALUES($1,$2,$3)',
      ['new_visitor','New Visitor 👁',`Someone visited: ${page||'portfolio'}`]
    );
    req.app.get('io').emit('admin_notification', {
      type:'new_visitor', title:'New Visitor!', body:`Someone is browsing ${page}`
    });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
