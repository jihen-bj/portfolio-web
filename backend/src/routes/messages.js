const router  = require('express').Router();
const { pool } = require('../config/database');
const auth     = require('../middleware/auth');

// POST /api/messages — visitor sends first message
router.post('/', async (req, res) => {
  const { visitor_name, visitor_email, content } = req.body;
  if (!visitor_name || !visitor_email || !content)
    return res.status(400).json({ error: 'Name, email and message are required' });
  try {
    // Reuse open conversation for same email
    let conv = await pool.query(
      "SELECT * FROM conversations WHERE visitor_email=$1 AND status!='blocked' ORDER BY created_at DESC LIMIT 1",
      [visitor_email]
    );
    let convId;
    if (conv.rows.length === 0) {
      const c = await pool.query(
        'INSERT INTO conversations (visitor_name,visitor_email) VALUES($1,$2) RETURNING *',
        [visitor_name, visitor_email]
      );
      convId = c.rows[0].id;
    } else {
      convId = conv.rows[0].id;
    }
    const msg = await pool.query(
      'INSERT INTO messages (conversation_id,sender,content) VALUES($1,$2,$3) RETURNING *',
      [convId, 'visitor', content]
    );
    await pool.query('UPDATE conversations SET updated_at=NOW() WHERE id=$1', [convId]);
    await pool.query(
      'INSERT INTO notifications (type,title,body,ref_id) VALUES($1,$2,$3,$4)',
      ['new_message','New Message 💬',`${visitor_name}: ${content.substring(0,60)}`, convId]
    );
    req.app.get('io').emit('admin_notification', {
      type:'new_message', title:'New Message!',
      body:`${visitor_name}: ${content.substring(0,50)}`
    });
    res.status(201).json({ conversation_id: convId, message: msg.rows[0] });
  } catch (e) { console.error(e); res.status(500).json({ error: e.message }); }
});

// GET /api/messages — admin list conversations
router.get('/', auth, async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT c.*,
        (SELECT content FROM messages WHERE conversation_id=c.id ORDER BY created_at DESC LIMIT 1) AS last_message,
        (SELECT COUNT(*)::int FROM messages WHERE conversation_id=c.id) AS message_count
       FROM conversations c ORDER BY c.updated_at DESC`
    );
    res.json(r.rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/messages/visitor/:email — visitor polls for replies (must be before /:id)
router.get('/visitor/:email', async (req, res) => {
  try {
    const conv = await pool.query(
      "SELECT * FROM conversations WHERE visitor_email=$1 AND status!='blocked' ORDER BY created_at DESC LIMIT 1",
      [req.params.email]
    );
    if (!conv.rows[0]) return res.json({ messages: [] });
    const msgs = await pool.query(
      'SELECT * FROM messages WHERE conversation_id=$1 ORDER BY created_at ASC',
      [conv.rows[0].id]
    );
    res.json({ conversation_id: conv.rows[0].id, messages: msgs.rows });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/messages/:id — full conversation (admin)
router.get('/:id', auth, async (req, res) => {
  try {
    const conv = await pool.query('SELECT * FROM conversations WHERE id=$1', [req.params.id]);
    if (!conv.rows[0]) return res.status(404).json({ error: 'Not found' });
    const msgs = await pool.query(
      'SELECT * FROM messages WHERE conversation_id=$1 ORDER BY created_at ASC',
      [req.params.id]
    );
    res.json({ conversation: conv.rows[0], messages: msgs.rows });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/messages/:id/reply — admin reply
router.post('/:id/reply', auth, async (req, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: 'Content required' });
  try {
    const r = await pool.query(
      'INSERT INTO messages (conversation_id,sender,content) VALUES($1,$2,$3) RETURNING *',
      [req.params.id, 'admin', content]
    );
    await pool.query('UPDATE conversations SET updated_at=NOW() WHERE id=$1', [req.params.id]);
    req.app.get('io').to(`conv_${req.params.id}`).emit('new_reply', r.rows[0]);
    res.status(201).json(r.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PUT /api/messages/:id/block
router.put('/:id/block', auth, async (req, res) => {
  try {
    await pool.query("UPDATE conversations SET is_blocked=true,status='blocked' WHERE id=$1", [req.params.id]);
    res.json({ message: 'Blocked' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PUT /api/messages/:id/report
router.put('/:id/report', auth, async (req, res) => {
  try {
    await pool.query('UPDATE conversations SET is_reported=true WHERE id=$1', [req.params.id]);
    res.json({ message: 'Reported' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE /api/messages/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM conversations WHERE id=$1', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
