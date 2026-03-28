import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import offersRoutes from './routes/offers.js';
import applicationsRoutes from './routes/applications.js';
import internshipsRoutes from './routes/internships.js';
import evaluationsRoutes from './routes/evaluations.js';
import companiesRoutes from './routes/companies.js';

await connectDB();

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/offers', offersRoutes);
app.use('/api/applications', applicationsRoutes);
app.use('/api/internships', internshipsRoutes);
app.use('/api/evaluations', evaluationsRoutes);
app.use('/api/companies', companiesRoutes);

app.get('/api/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Serveur sur http://localhost:${PORT}`));
