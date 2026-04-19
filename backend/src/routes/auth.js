const router  = require('express').Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { pool } = require('../config/database');
const auth     = require('../middleware/auth');

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Email and password required' });
  try {
    const r = await pool.query('SELECT * FROM admin WHERE email=$1', [email.trim().toLowerCase()]);
    const admin = r.rows[0];
    if (!admin) return res.status(401).json({ error: 'Invalid email or password' });
    const valid = await bcrypt.compare(password, admin.password);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password' });
    const token = jwt.sign(
      { id: admin.id, email: admin.email, name: admin.name },
      process.env.JWT_SECRET || 'fallback_secret_change_me',
      { expiresIn: '7d' }
    );
    res.json({ token, email: admin.email, name: admin.name });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/auth/admins — list admins (auth required)
router.get('/admins', auth, async (req, res) => {
  try {
    const r = await pool.query('SELECT id, name, email, role, created_at FROM admin ORDER BY id');
    res.json(r.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/auth/admins — create new admin (auth required)
router.post('/admins', auth, async (req, res) => {
  const { name, email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  try {
    const hash = await bcrypt.hash(password, 10);
    const r = await pool.query(
      'INSERT INTO admin (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email, role',
      [name || 'Admin', email.trim().toLowerCase(), hash]
    );
    res.status(201).json(r.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Email already exists' });
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/auth/admins/:id — remove admin
router.delete('/admins/:id', auth, async (req, res) => {
  try {
    const count = await pool.query('SELECT COUNT(*) FROM admin');
    if (parseInt(count.rows[0].count) <= 1)
      return res.status(400).json({ error: 'Cannot delete the last admin' });
    await pool.query('DELETE FROM admin WHERE id=$1', [req.params.id]);
    res.json({ message: 'Admin deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/auth/change-password
router.post('/change-password', auth, async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  try {
    const r = await pool.query('SELECT * FROM admin WHERE id=$1', [req.admin.id]);
    const admin = r.rows[0];
    if (!admin) return res.status(404).json({ error: 'Admin not found' });
    const valid = await bcrypt.compare(oldPassword, admin.password);
    if (!valid) return res.status(401).json({ error: 'Old password incorrect' });
    const hash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE admin SET password=$1 WHERE id=$2', [hash, admin.id]);
    res.json({ message: 'Password updated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
