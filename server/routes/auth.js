import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

function generateToken(id) {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'stagelink-secret',
    { expiresIn: '7d' }
  );
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password, role, name, specialty, companyName, department, companyId } = req.body;
    if (!email || !password || !role || !name) {
      return res.status(400).json({ message: 'Email, mot de passe, rôle et nom requis' });
    }
    if (!['student', 'company', 'professor', 'encadreur'].includes(role)) {
      return res.status(400).json({ message: 'Rôle invalide' });
    }
    if (role === 'encadreur' && !companyId) {
      return res.status(400).json({ message: 'L\'encadreur doit être lié à une entreprise (companyId)' });
    }
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email déjà utilisé' });

    const user = await User.create({
      email,
      password,
      role,
      name: companyName || name,
      ...(role === 'student' && { specialty }),
      ...(role === 'company' && { companyName: name }),
      ...(role === 'professor' && { department }),
      ...(role === 'encadreur' && { company: companyId }),
    });

    console.log('[Inscription] Compte créé:', user.role, '-', user.email);
    const token = generateToken(user._id);
    res.status(201).json({
      user: { id: user._id, email: user.email, role: user.role, name: user.name, specialty: user.specialty, company: user.company },
      token,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Erreur serveur' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email et mot de passe requis' });
    }
    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(401).json({ message: 'Identifiants incorrects' });
    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ message: 'Identifiants incorrects' });

    const token = generateToken(user._id);
    res.json({
      user: { id: user._id, email: user.email, role: user.role, name: user.name, specialty: user.specialty, company: user.company },
      token,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Erreur serveur' });
  }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => {
  res.json({ user: req.user });
});

export default router;
