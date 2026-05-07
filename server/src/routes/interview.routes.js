import express from 'express';
import { z } from 'zod';
import Interview from '../models/Interview.js';
import { requireAuth } from '../middleware/auth.js';
import { evaluateAnswer, generateQuestions } from '../services/ai.service.js';

const router = express.Router();

router.post('/start', requireAuth, async (req, res, next) => {
  try {
    const { role, difficulty, company, skills, questionCount } = z.object({
      role: z.string().min(2),
      difficulty: z.enum(['beginner', 'intermediate', 'advanced']).default('intermediate'),
      company: z.string().max(80).optional().default(''),
      skills: z.array(z.string().min(1).max(40)).max(12).optional().default([]),
      questionCount: z.number().int().min(1).max(25).default(3)
    }).parse(req.body);

    const questions = await generateQuestions({ role, difficulty, company, skills, questionCount });
    const interview = await Interview.create({
      userId: req.user._id,
      role,
      difficulty,
      company,
      skills,
      questionCount,
      questions
    });

    res.status(201).json(interview);
  } catch (error) {
    next(error);
  }
});

router.post('/answer', requireAuth, async (req, res, next) => {
  try {
    const { interviewId, questionIndex, answer } = z.object({
      interviewId: z.string(),
      questionIndex: z.number().int().min(0),
      answer: z.string().default('')
    }).parse(req.body);

    const interview = await Interview.findOne({ _id: interviewId, userId: req.user._id });
    if (!interview) return res.status(404).json({ message: 'Interview not found' });
    const question = interview.questions[questionIndex];
    if (!question) return res.status(400).json({ message: 'Question not found' });

    const evaluation = await evaluateAnswer({ role: interview.role, question: question.prompt, answer });
    question.answer = answer;
    question.score = evaluation.score;
    question.feedback = evaluation.feedback;
    question.suggestedAnswer = evaluation.suggestedAnswer;

    const scored = interview.questions.filter((item) => typeof item.score === 'number');
    interview.averageScore = scored.length
      ? Math.round(scored.reduce((sum, item) => sum + item.score, 0) / scored.length)
      : 0;
    interview.weakAreas = scored.filter((item) => item.score < 70).map((item) => item.category || item.type);
    await interview.save();

    res.json({ evaluation, interview });
  } catch (error) {
    next(error);
  }
});

router.get('/history', requireAuth, async (req, res, next) => {
  try {
    const interviews = await Interview.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(interviews);
  } catch (error) {
    next(error);
  }
});

export default router;
