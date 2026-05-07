import express from 'express';
import Interview from '../models/Interview.js';
import Resume from '../models/Resume.js';
import { requireAuth } from '../middleware/auth.js';
import { buildNotifications } from '../services/recommendation.service.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const [resumes, interviews] = await Promise.all([
      Resume.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(5),
      Interview.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(10)
    ]);

    const averageInterviewScore = interviews.length
      ? Math.round(interviews.reduce((sum, item) => sum + item.averageScore, 0) / interviews.length)
      : 0;

    const weakAreas = interviews.flatMap((item) => item.weakAreas).reduce((acc, area) => {
      acc[area] = (acc[area] || 0) + 1;
      return acc;
    }, {});

    res.json({
      user: req.user,
      resumes,
      interviews,
      analytics: {
        latestATSScore: resumes[0]?.ATSScore || 0,
        averageInterviewScore,
        interviewCount: interviews.length,
        resumeCount: resumes.length,
        weakAreas: Object.entries(weakAreas).map(([name, count]) => ({ name, count }))
      },
      notifications: buildNotifications({ resumes, interviews })
    });
  } catch (error) {
    next(error);
  }
});

export default router;
