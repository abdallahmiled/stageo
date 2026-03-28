import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { companies, internships, evaluations } from '../api/client';

export default function CompanyDashboard() {
  const { user } = useAuth();
  const [encadreurs, setEncadreurs] = useState([]);
  const [professors, setProfessors] = useState([]);
  const [internshipsList, setInternshipsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newEncadreur, setNewEncadreur] = useState({ name: '', email: '', password: '' });
  const [newInternship, setNewInternship] = useState({ studentId: '', encadreurId: '', professorId: '' });
  const [newEval, setNewEval] = useState({ internshipId: '', week: '', effort: 3, focus: 3, quality: 3, comment: '' });

  useEffect(() => {
    const load = async () => {
      try {
        const [enc, prof, intern] = await Promise.all([
          companies.encadreurs(),
          companies.professors(),
          internships.list(),
        ]);
        setEncadreurs(Array.isArray(enc) ? enc : []);
        setProfessors(Array.isArray(prof) ? prof : []);
        setInternshipsList(Array.isArray(intern) ? intern : []);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleCreateEncadreur = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await companies.createEncadreur(newEncadreur);
      setEncadreurs(data.list || encadreurs);
      setNewEncadreur({ name: '', email: '', password: '' });
    } catch (e) {
      setError(e.message);
    }
  };

  const handleCreateInternship = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await internships.create({
        studentId: newInternship.studentId,
        encadreurId: newInternship.encadreurId,
        professorId: newInternship.professorId || undefined,
      });
      const list = await internships.list();
      setInternshipsList(list);
      setNewInternship({ studentId: '', encadreurId: '', professorId: '' });
    } catch (e) {
      setError(e.message);
    }
  };

  const handleSendEval = async (e) => {
    e.preventDefault();
    setError('');
    if (!newEval.internshipId || !newEval.week) return;
    try {
      await evaluations.create({
        internshipId: newEval.internshipId,
        week: Number(newEval.week),
        effort: newEval.effort,
        focus: newEval.focus,
        quality: newEval.quality,
        comment: newEval.comment,
      });
      setNewEval({ ...newEval, week: '', comment: '' });
    } catch (e) {
      setError(e.message);
    }
  };

  const cardStyle = {
    background: 'white',
    padding: '24px',
    borderRadius: '16px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
    border: '1px solid #e2e8f0',
    marginBottom: '16px',
  };
  const inputStyle = { width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '10px' };
  const btnStyle = { padding: '10px 20px', background: '#1e3a5f', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' };

  return (
    <Layout title="Tableau de bord entreprise">
      {error && <p style={{ color: '#dc2626', marginBottom: '12px' }}>{error}</p>}
      {loading && <p>Chargement...</p>}

      <section style={cardStyle}>
        <h2 style={{ marginBottom: '12px', color: '#1e293b' }}>Encadreurs (entreprise)</h2>
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '16px' }}>
          Ajoutez un encadreur qui suivra les stagiaires et enverra les évaluations hebdomadaires au professeur de la faculté.
        </p>
        <ul style={{ marginBottom: '16px' }}>
          {encadreurs.map((e) => (
            <li key={e._id}>{e.name} — {e.email}</li>
          ))}
          {encadreurs.length === 0 && <li style={{ color: '#64748b' }}>Aucun encadreur</li>}
        </ul>
        <form onSubmit={handleCreateEncadreur}>
          <input
            placeholder="Nom encadreur"
            value={newEncadreur.name}
            onChange={(e) => setNewEncadreur((p) => ({ ...p, name: e.target.value }))}
            style={inputStyle}
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={newEncadreur.email}
            onChange={(e) => setNewEncadreur((p) => ({ ...p, email: e.target.value }))}
            style={inputStyle}
            required
          />
          <input
            type="password"
            placeholder="Mot de passe"
            value={newEncadreur.password}
            onChange={(e) => setNewEncadreur((p) => ({ ...p, password: e.target.value }))}
            style={inputStyle}
            required
            minLength={6}
          />
          <button type="submit" style={btnStyle}>Ajouter l'encadreur</button>
        </form>
      </section>

      <section style={cardStyle}>
        <h2 style={{ marginBottom: '12px', color: '#1e293b' }}>Créer un stage (lier stagiaire, encadreur, professeur faculté)</h2>
        <form onSubmit={handleCreateInternship}>
          <input
            placeholder="ID étudiant (MongoDB _id)"
            value={newInternship.studentId}
            onChange={(e) => setNewInternship((p) => ({ ...p, studentId: e.target.value }))}
            style={inputStyle}
            required
          />
          <select
            value={newInternship.encadreurId}
            onChange={(e) => setNewInternship((p) => ({ ...p, encadreurId: e.target.value }))}
            style={inputStyle}
            required
          >
            <option value="">Choisir l'encadreur</option>
            {encadreurs.map((e) => (
              <option key={e._id} value={e._id}>{e.name}</option>
            ))}
          </select>
          <select
            value={newInternship.professorId}
            onChange={(e) => setNewInternship((p) => ({ ...p, professorId: e.target.value }))}
            style={inputStyle}
          >
            <option value="">Choisir le professeur (faculté)</option>
            {professors.map((p) => (
              <option key={p._id} value={p._id}>{p.name} — {p.department || p.email}</option>
            ))}
          </select>
          <button type="submit" style={btnStyle}>Créer le stage</button>
        </form>
      </section>

      <section style={cardStyle}>
        <h2 style={{ marginBottom: '12px', color: '#1e293b' }}>Stages en cours</h2>
        <ul>
          {internshipsList.map((i) => (
            <li key={i._id}>
              {i.student?.name} — Encadreur: {i.encadreur?.name} — Prof: {i.professor?.name || '—'}
            </li>
          ))}
          {internshipsList.length === 0 && <li style={{ color: '#64748b' }}>Aucun stage</li>}
        </ul>
      </section>

      <section style={cardStyle}>
        <h2 style={{ marginBottom: '12px', color: '#1e293b' }}>Envoyer une évaluation hebdo au professeur</h2>
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '16px' }}>
          Chaque semaine, l'encadreur (ou l'entreprise) envoie une évaluation (étoiles + commentaire) au professeur de la faculté.
        </p>
        <form onSubmit={handleSendEval}>
          <select
            value={newEval.internshipId}
            onChange={(e) => setNewEval((p) => ({ ...p, internshipId: e.target.value }))}
            style={inputStyle}
            required
          >
            <option value="">Choisir le stage</option>
            {internshipsList.map((i) => (
              <option key={i._id} value={i._id}>{i.student?.name}</option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Numéro de semaine"
            value={newEval.week}
            onChange={(e) => setNewEval((p) => ({ ...p, week: e.target.value }))}
            style={inputStyle}
            min={1}
            required
          />
          <label style={{ display: 'block', marginBottom: '4px' }}>Effort (1-5 étoiles)</label>
          <input type="number" min={1} max={5} value={newEval.effort} onChange={(e) => setNewEval((p) => ({ ...p, effort: +e.target.value }))} style={inputStyle} />
          <label style={{ display: 'block', marginBottom: '4px' }}>Concentration (1-5)</label>
          <input type="number" min={1} max={5} value={newEval.focus} onChange={(e) => setNewEval((p) => ({ ...p, focus: +e.target.value }))} style={inputStyle} />
          <label style={{ display: 'block', marginBottom: '4px' }}>Qualité (1-5)</label>
          <input type="number" min={1} max={5} value={newEval.quality} onChange={(e) => setNewEval((p) => ({ ...p, quality: +e.target.value }))} style={inputStyle} />
          <input
            placeholder="Commentaire (optionnel)"
            value={newEval.comment}
            onChange={(e) => setNewEval((p) => ({ ...p, comment: e.target.value }))}
            style={inputStyle}
          />
          <button type="submit" style={btnStyle}>Envoyer l'évaluation au professeur</button>
        </form>
      </section>
    </Layout>
  );
}
