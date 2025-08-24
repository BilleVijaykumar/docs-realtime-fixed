import jwt from 'jsonwebtoken';
export const requireAuth = (req,res,next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if(!token) return res.status(401).json({ error:'Missing token' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'dev');
    next();
  } catch(e){ return res.status(401).json({ error:'Invalid token' }); }
};
export const requireRole = role => (req,res,next) => {
  if(req.user?.role === role || req.user?.role === 'admin') return next();
  return res.status(403).json({ error: 'Forbidden' });
};
