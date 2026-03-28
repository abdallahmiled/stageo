import express from 'express';
import Internship from '../models/Internship.js';
import User from '../models/User.js';
import { protect, role } from '../middleware/auth.js';

const router = express.Router();

// POST /api/internships — créer un stage (entreprise : stagiaire + encadreur + professeur faculté)
router.post('/', protect, role('company'), async (req, res) => {
  try {
    const { studentId, encadreurId, professorId, offerId, startDate, endDate } = req.body;
    if (!studentId || !encadreurId) {
      return res.status(400).json({ message: 'studentId et encadreurId requis' });
    }
    const encadreur = await User.findById(encadreurId);
    if (!encadreur || encadreur.role !== 'encadreur' || !encadreur.company?.equals(req.user._id)) {
      return res.status(400).json({ message: 'Encadreur invalide ou n\'appartient pas à votre entreprise' });
    }
    const internship = await Internship.create({
      student: studentId,
      company: req.user._id,
      encadreur: encadreurId,
      professor: professorId || undefined,
      offer: offerId,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });
    const populated = await Internship.findById(internship._id)
      .populate('student', 'name email specialty')
      .populate('encadreur', 'name email')
      .populate('professor', 'name email');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/internships — liste selon le rôle
router.get('/', protect, async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'company') filter.company = req.user._id;
    else if (req.user.role === 'professor') filter.professor = req.user._id;
    else if (req.user.role === 'student') filter.student = req.user._id;
    else if (req.user.role === 'encadreur') filter.encadreur = req.user._id;
    const list = await Internship.find(filter)
      .populate('student', 'name email specialty')
      .populate('company', 'name email')
      .populate('encadreur', 'name email')
      .populate('professor', 'name email')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/internships/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id)
      .populate('student', 'name email specialty')
      .populate('company', 'name email')
      .populate('encadreur', 'name email')
      .populate('professor', 'name email');
    if (!internship) return res.status(404).json({ message: 'Stage introuvable' });
    const isAllowed =
      (req.user.role === 'company' && internship.company?._id?.equals(req.user._id)) ||
      (req.user.role === 'professor' && internship.professor && internship.professor._id.equals(req.user._id)) ||
      (req.user.role === 'student' && internship.student._id.equals(req.user._id)) ||
      (req.user.role === 'encadreur' && internship.encadreur?._id?.equals(req.user._id));
    if (!isAllowed) return res.status(403).json({ message: 'Accès refusé' });
    res.json(internship);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
