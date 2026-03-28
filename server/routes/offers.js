import express from 'express';
import Offer from '../models/Offer.js';
import { protect, role } from '../middleware/auth.js';

const router = express.Router();

// GET /api/offers — liste des offres (filtres optionnels)
router.get('/', async (req, res) => {
  try {
    const { specialty, location, search } = req.query;
    const filter = { status: 'open' };
    if (specialty) filter.specialty = new RegExp(specialty, 'i');
    if (location) filter.location = new RegExp(location, 'i');
    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
      ];
    }
    const offers = await Offer.find(filter).populate('company', 'name email').sort({ createdAt: -1 });
    res.json(offers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/offers — créer une offre (entreprise)
router.post('/', protect, role('company'), async (req, res) => {
  try {
    const offer = await Offer.create({ ...req.body, company: req.user._id });
    res.status(201).json(offer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/offers/:id
router.get('/:id', async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id).populate('company', 'name email');
    if (!offer) return res.status(404).json({ message: 'Offre introuvable' });
    res.json(offer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
