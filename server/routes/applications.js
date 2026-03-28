import express from 'express';
import Application from '../models/Application.js';
import Offer from '../models/Offer.js';
import { protect, role } from '../middleware/auth.js';

const router = express.Router();

// POST /api/applications — candidater (étudiant)
router.post('/', protect, role('student'), async (req, res) => {
  try {
    const { offerId, message } = req.body;
    if (!offerId) return res.status(400).json({ message: 'offerId requis' });
    const existing = await Application.findOne({ student: req.user._id, offer: offerId });
    if (existing) return res.status(400).json({ message: 'Candidature déjà envoyée' });
    const application = await Application.create({
      student: req.user._id,
      offer: offerId,
      message: message || '',
    });
    const appWithOffer = await Application.findById(application._id).populate('offer');
    res.status(201).json(appWithOffer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/applications/me — mes candidatures (étudiant)
router.get('/me', protect, role('student'), async (req, res) => {
  try {
    const list = await Application.find({ student: req.user._id }).populate('offer').sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/applications/offer/:offerId — candidatures pour une offre (entreprise)
router.get('/offer/:offerId', protect, role('company'), async (req, res) => {
  try {
    const list = await Application.find({ offer: req.params.offerId })
      .populate('student', 'name email specialty')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
