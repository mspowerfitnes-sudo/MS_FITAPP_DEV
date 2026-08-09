import jwt from 'jsonwebtoken';

export function createToken(admin) {
  return jwt.sign({ sub: admin._id.toString(), email: admin.email, name: admin.name }, process.env.JWT_SECRET || 'local-development-secret-change-before-hosting', { expiresIn: '12h' });
}

export function requireAdmin(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'Admin access is required.' });
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET || 'local-development-secret-change-before-hosting');
    next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
  }
}
