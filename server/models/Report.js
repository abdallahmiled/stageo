import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    internship: { type: mongoose.Schema.Types.ObjectId, ref: 'Internship', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    content: { type: String },
    fileUrl: { type: String, trim: true },
    week: { type: Number },
  },
  { timestamps: true }
);

export default mongoose.model('Report', reportSchema);
