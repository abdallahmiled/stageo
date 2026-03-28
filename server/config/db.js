import mongoose from 'mongoose';


export async function connectDB() {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/stagelink';
    await mongoose.connect(uri);
    const dbName = mongoose.connection.db.databaseName;
    console.log('MongoDB connecté → base de données:', dbName, '| Dans Compass: ouvrir la base', `"${dbName}"`, '→ collection "users"');
  } catch (err) {
    console.error('Erreur MongoDB:', err.message);
    process.exit(1);
  }
}
