import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { internships, evaluations } from '../api/client';

export default function EncadreurDashboard() {
  const { user } = useAuth();
  const [internshipsList, setInternshipsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newEval, setNewEval] = useState({ internshipId: '', week: '', effort: 3, focus: 3, quality: 3, comment: '' });

  useEffect(() => {
    internships
      .list()
      .then((data) => setInternshipsList(Array.isArray(data) ? data : []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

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
      setNewEval((p) => ({ ...p, week: '', comment: '' }));
    } catch (e) {
      setError(e.message);
    }
  };

  const inputStyle = { width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '10px' };
  const cardStyle = { background: 'white', padding: '24px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0', marginBottom: '16px' };

  return (
    <Layout title="Tableau de bord encadreur">
      {error && <p style={{ color: '#dc2626', marginBottom: '12px' }}>{error}</p>}
      {loading && <p>Chargement...</p>}

      <section style={cardStyle}>
        <h2 style={{ marginBottom: '12px', color: '#1e293b' }}>Mes stages (stagiaires à suivre)</h2>
        <ul>
          {internshipsList.map((i) => (
            <li key={i._id}>{i.student?.name} — Prof faculté: {i.professor?.name || '—'}</li>
          ))}
          {internshipsList.length === 0 && !loading && <li style={{ color: '#64748b' }}>Aucun stage assigné</li>}
        </ul>
      </section>

      <section style={cardStyle}>
        <h2 style={{ marginBottom: '12px', color: '#1e293b' }}>Envoyer une évaluation hebdo au professeur</h2>
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '16px' }}>
          Chaque semaine, envoyez une évaluation (étoiles + commentaire) au professeur de la faculté.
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
          <label style={{ display: 'block', marginBottom: '4px' }}>Effort / Concentration / Qualité (1-5)</label>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
            <input type="number" min={1} max={5} value={newEval.effort} onChange={(e) => setNewEval((p) => ({ ...p, effort: +e.target.value }))} style={inputStyle} placeholder="Effort" />
            <input type="number" min={1} max={5} value={newEval.focus} onChange={(e) => setNewEval((p) => ({ ...p, focus: +e.target.value }))} style={inputStyle} placeholder="Concentration" />
            <input type="number" min={1} max={5} value={newEval.quality} onChange={(e) => setNewEval((p) => ({ ...p, quality: +e.target.value }))} style={inputStyle} placeholder="Qualité" />
          </div>
          <input placeholder="Commentaire" value={newEval.comment} onChange={(e) => setNewEval((p) => ({ ...p, comment: e.target.value }))} style={inputStyle} />
          <button type="submit" style={{ padding: '10px 20px', background: '#1e3a5f', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Envoyer au professeur</button>
        </form>
      </section>
    </Layout>
  );
}
