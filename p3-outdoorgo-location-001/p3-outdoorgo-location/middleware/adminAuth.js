module.exports = function adminAuth(req, res, next) {
  // suppose que req.user est défini par votre logique d'authentification (JWT/session)
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: 'Accès administrateur requis' });
};
