import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'graduation-system-secret-key-2026';

export function generateToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role, real_name: user.real_name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function authRequired(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: '未登录或令牌已过期' });
  }
  try {
    const token = header.split(' ')[1];
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: '令牌无效或已过期' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: '未登录' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: '权限不足' });
    }
    next();
  };
}
