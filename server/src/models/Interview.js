import mongoose from 'mongoose';

const interviewQuestionSchema = new mongoose.Schema(
  {
    prompt: String,
    type: { type: String, enum: ['technical', 'behavioral'], default: 'technical' },
    category: String,
    answer: String,
    score: { type: Number, min: 0, max: 100 },
    feedback: String,
    suggestedAnswer: String,
    hint: String
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, required: true },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
    company: { type: String, default: '' },
    skills: [{ type: String }],
    questionCount: { type: Number, default: 3 },
    questions: [interviewQuestionSchema],
    averageScore: { type: Number, default: 0 },
    weakAreas: [{ type: String }]
  },
  { timestamps: true }
);

export default mongoose.model('Interview', interviewSchema);

