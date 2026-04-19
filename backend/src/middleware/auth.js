const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer '))
    return res.status(401).json({ error: 'No token — please login' });
  const token = header.split(' ')[1];
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_change_me');
    next();
  } catch {
    return res.status(401).json({ error: 'Token expired or invalid — please login again' });
  }
}

module.exports = authMiddleware;
