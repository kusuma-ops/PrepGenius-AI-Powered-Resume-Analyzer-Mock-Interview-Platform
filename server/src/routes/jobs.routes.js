import express from 'express';
import Interview from '../models/Interview.js';
import Resume from '../models/Resume.js';
import { requireAuth } from '../middleware/auth.js';
import { recommendJobsFromResume } from '../services/recommendation.service.js';

const router = express.Router();

router.get('/recommendations', requireAuth, async (req, res, next) => {
  try {
    const latestResume = await Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({
      sourceResume: latestResume?.originalName || null,
      jobs: recommendJobsFromResume(latestResume)
    });
  } catch (error) {
    next(error);
  }
});

router.get('/leaderboard', requireAuth, async (_req, res, next) => {
  try {
    const leaders = await Interview.aggregate([
      { $match: { averageScore: { $gt: 0 } } },
      { $group: { _id: '$userId', bestScore: { $max: '$averageScore' }, sessions: { $sum: 1 } } },
      { $sort: { bestScore: -1, sessions: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      { $project: { _id: 0, name: '$user.name', bestScore: 1, sessions: 1 } }
    ]);

    res.json(leaders);
  } catch (error) {
    next(error);
  }
});

export default router;
