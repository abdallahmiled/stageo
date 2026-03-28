import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, required: true, enum: ['student', 'company', 'professor', 'encadreur'] },
    name: { type: String, required: true, trim: true },
    // Étudiant
    specialty: { type: String, trim: true },
    skills: [String],
    location: { type: String, trim: true },
    // Entreprise
    companyName: { type: String, trim: true },
    encadreur: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    // Encadreur
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    // Professeur 
    department: { type: String, trim: true },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('User', userSchema);
