import mongoose from 'mongoose';

const internshipSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    professor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    encadreur: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    offer: { type: mongoose.Schema.Types.ObjectId, ref: 'Offer' },
    startDate: { type: Date },
    endDate: { type: Date },
    status: { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active' },
  },
  { timestamps: true }
);

export default mongoose.model('Internship', internshipSchema);
