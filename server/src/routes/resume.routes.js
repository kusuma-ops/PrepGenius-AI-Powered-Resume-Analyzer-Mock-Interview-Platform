import express from 'express';
import multer from 'multer';
import Resume from '../models/Resume.js';
import { requireAuth } from '../middleware/auth.js';
import { analyzeResumeText } from '../services/ats.service.js';
import { parseResume } from '../services/resumeParser.service.js';

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(file.mimetype)) {
      const error = new Error('Only PDF and DOCX resumes are supported');
      error.status = 400;
      return cb(error);
    }
    cb(null, true);
  }
});

router.post('/upload', requireAuth, upload.single('resume'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Upload a PDF or DOCX resume' });
    const resumeText = await parseResume(req.file);
    if (!resumeText || resumeText.length < 80) {
      return res.status(400).json({ message: 'Could not extract enough text from the resume' });
    }

    const ats = analyzeResumeText(resumeText, req.body.targetRole);
    const resume = await Resume.create({
      userId: req.user._id,
      originalName: req.file.originalname,
      resumeText,
      ...ats
    });
    res.status(201).json(resume);
  } catch (error) {
    next(error);
  }
});

router.post('/analyze-text', requireAuth, async (req, res, next) => {
  try {
    const resumeText = (req.body.resumeText || '').trim();
    if (resumeText.length < 80) {
      return res.status(400).json({ message: 'Paste at least 80 characters of resume text for ATS analysis' });
    }

    const ats = analyzeResumeText(resumeText, req.body.targetRole);
    const resume = await Resume.create({
      userId: req.user._id,
      originalName: 'Pasted Resume Text',
      resumeText,
      ...ats
    });
    res.status(201).json(resume);
  } catch (error) {
    next(error);
  }
});
router.get('/:userId', requireAuth, async (req, res, next) => {
  try {
    if (req.params.userId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only view your own resumes' });
    }
    const resumes = await Resume.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(resumes);
  } catch (error) {
    next(error);
  }
});

export default router;

