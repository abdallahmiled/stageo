import express from 'express';
import User from '../models/User.js';
import { protect, role } from '../middleware/auth.js';

const router = express.Router();

// POST /api/companies/encadreurs 
router.post('/encadreurs', protect, role('company'), async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ message: 'Email, mot de passe et nom requis' });
    }
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email déjà utilisé' });
    const encadreur = await User.create({
      email,
      password,
      name,
      role: 'encadreur',
      company: req.user._id,
    });
    const list = await User.find({ role: 'encadreur', company: req.user._id }).select('_id name email').lean();
    res.status(201).json({ encadreur: { id: encadreur._id, name: encadreur.name, email: encadreur.email }, list });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/companies/encadreurs 
router.get('/encadreurs', protect, role('company'), async (req, res) => {
  try {
    const list = await User.find({ role: 'encadreur', company: req.user._id })
      .select('_id name email')
      .lean();
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/companies/professors 
router.get('/professors', protect, role('company'), async (req, res) => {
  try {
    const list = await User.find({ role: 'professor' }).select('_id name email department').lean();
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
