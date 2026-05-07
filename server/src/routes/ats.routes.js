import express from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { analyzeResumeText } from '../services/ats.service.js';

const router = express.Router();

router.post('/analyze', requireAuth, (req, res, next) => {
  try {
    const { resumeText, targetRole } = z.object({
      resumeText: z.string().min(80),
      targetRole: z.string().optional()
    }).parse(req.body);
    res.json(analyzeResumeText(resumeText, targetRole));
  } catch (error) {
    next(error);
  }
});

export default router;
