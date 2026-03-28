import express from 'express';
import Evaluation from '../models/Evaluation.js';
import Internship from '../models/Internship.js';
import { protect, role } from '../middleware/auth.js';

const router = express.Router();

// POST /api/evaluations — l'encadreur (ou l'entreprise) envoie une évaluation hebdo vers le professeur
router.post('/', protect, role('encadreur', 'company'), async (req, res) => {
  try {
    const { internshipId, week, effort, focus, quality, comment } = req.body;
    if (!internshipId || week == null) {
      return res.status(400).json({ message: 'internshipId et week requis' });
    }
    const internship = await Internship.findById(internshipId).populate('student', 'name');
    if (!internship) return res.status(404).json({ message: 'Stage introuvable' });
    const isEncadreur = req.user.role === 'encadreur' && internship.encadreur?.equals(req.user._id);
    const isCompany = req.user.role === 'company' && internship.company?.equals(req.user._id);
    if (!isEncadreur && !isCompany) {
      return res.status(403).json({ message: 'Seul l\'encadreur ou l\'entreprise de ce stage peut envoyer une évaluation' });
    }
    const evaluatorId = req.user.role === 'encadreur' ? req.user._id : internship.encadreur;
    const existing = await Evaluation.findOne({ internship: internshipId, week });
    if (existing) {
      return res.status(400).json({ message: 'Une évaluation existe déjà pour cette semaine' });
    }
    const evaluation = await Evaluation.create({
      internship: internshipId,
      student: internship.student._id,
      evaluator: evaluatorId,
      week: Number(week),
      effort: effort != null ? Number(effort) : undefined,
      focus: focus != null ? Number(focus) : undefined,
      quality: quality != null ? Number(quality) : undefined,
      comment: comment || '',
    });
    const populated = await Evaluation.findById(evaluation._id)
      .populate('student', 'name email')
      .populate('evaluator', 'name email');
    console.log('[Évaluation] Envoyée au professeur — stage', internshipId, 'semaine', week, '→ prof', internship.professor);
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/evaluations/for-professor — le professeur (faculté) reçoit les évaluations de ses étudiants
router.get('/for-professor', protect, role('professor'), async (req, res) => {
  try {
    const internships = await Internship.find({ professor: req.user._id }).select('_id');
    const ids = internships.map((i) => i._id);
    const list = await Evaluation.find({ internship: { $in: ids } })
      .populate('internship')
      .populate('student', 'name email specialty')
      .populate('evaluator', 'name email')
      .sort({ week: -1, createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/evaluations/internship/:id — liste des évaluations d'un stage (encadreur, entreprise, professeur)
router.get('/internship/:id', protect, async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) return res.status(404).json({ message: 'Stage introuvable' });
    const isAllowed =
      req.user.role === 'company' && internship.company.equals(req.user._id) ||
      req.user.role === 'professor' && internship.professor?.equals(req.user._id) ||
      req.user.role === 'encadreur' && internship.encadreur?.equals(req.user._id) ||
      req.user.role === 'student' && internship.student.equals(req.user._id);
    if (!isAllowed) return res.status(403).json({ message: 'Accès refusé' });
    const list = await Evaluation.find({ internship: req.params.id })
      .populate('evaluator', 'name email')
      .sort({ week: 1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
