import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    originalName: { type: String, required: true },
    resumeText: { type: String, required: true },
    ATSScore: { type: Number, min: 0, max: 100, default: 0 },
    suggestions: [{ type: String }],
    analysis: {
      keywords: [{ type: String }],
      missingKeywords: [{ type: String }],
      sectionsFound: [{ type: String }],
      weakAreas: [{ type: String }]
    }
  },
  { timestamps: true }
);

export default mongoose.model('Resume', resumeSchema);
