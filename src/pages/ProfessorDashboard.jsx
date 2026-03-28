import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { evaluations } from '../api/client';

export default function ProfessorDashboard() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    evaluations
      .forProfessor()
      .then((data) => setList(Array.isArray(data) ? data : []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const cardStyle = {
    background: 'white',
    padding: '24px',
    borderRadius: '16px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
    border: '1px solid #e2e8f0',
    marginBottom: '16px',
  };

  return (
    <Layout title="Tableau de bord professeur">
      {error && <p style={{ color: '#dc2626', marginBottom: '12px' }}>{error}</p>}
      {loading && <p>Chargement...</p>}

      <section style={cardStyle}>
        <h2 style={{ marginBottom: '12px', color: '#1e293b' }}>Évaluations reçues des encadreurs (entreprise)</h2>
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '16px' }}>
          Les encadreurs des entreprises envoient chaque semaine ces évaluations. Vous pouvez suivre la progression de vos étudiants et les alerter ou les encourager.
        </p>
        {list.length === 0 && !loading && (
          <p style={{ color: '#64748b' }}>Aucune évaluation reçue pour l'instant. Dès qu'un stage vous est assigné et que l'encadreur envoie une évaluation, elle apparaîtra ici.</p>
        )}
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {list.map((ev) => (
            <li
              key={ev._id}
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '16px',
                marginBottom: '12px',
                background: '#f8fafc',
              }}
            >
              <strong>{ev.student?.name}</strong> — Semaine {ev.week}
              {ev.evaluator && <span style={{ color: '#64748b' }}> (encadreur: {ev.evaluator.name})</span>}
              <div style={{ marginTop: '8px' }}>
                Effort: {'★'.repeat(ev.effort || 0)}{'☆'.repeat(5 - (ev.effort || 0))} —
                Concentration: {'★'.repeat(ev.focus || 0)}{'☆'.repeat(5 - (ev.focus || 0))} —
                Qualité: {'★'.repeat(ev.quality || 0)}{'☆'.repeat(5 - (ev.quality || 0))}
              </div>
              {ev.comment && <p style={{ marginTop: '8px', color: '#475569' }}>{ev.comment}</p>}
            </li>
          ))}
        </ul>
      </section>
    </Layout>
  );
}
