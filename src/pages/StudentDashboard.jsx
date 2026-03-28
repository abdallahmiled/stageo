import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export default function StudentDashboard() {
  const { user } = useAuth();

  return (
    <Layout title="Tableau de bord étudiant">
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '20px'
      }}>
        <Card
          title="Mon stage"
          description="Enregistrer votre stage et consulter votre convention."
        
        />
        <Card
          title="Mes rapports"
          description="Rédiger et déposer vos rapports de stage."
         
        />
        <Card
          title="Offres de stage"
          description="Rechercher des offres selon votre spécialité et lieu."
         
        />
        <Card
          title="Mes évaluations"
          description="Voir les évaluations de l'encadreur et du professeur."
         
        />
      </div>
      <section style={{ marginTop: '32px' }}>
        <h2 style={{ marginBottom: '16px', color: '#1e293b' }}>Résumé</h2>
        <p style={{ color: '#64748b' }}>
          Bienvenue, {user?.name}. Vous pouvez gérer votre stage, déposer des rapports et consulter les retours de votre encadreur et professeur.
        </p>
      </section>
    </Layout>
  );
}

function Card({ title, description, icon }) {
  return (
    <div style={{
      background: 'white',
      padding: '24px',
      borderRadius: '16px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      border: '1px solid #e2e8f0'
    }}>
      <span style={{ fontSize: '32px', marginBottom: '12px', display: 'block' }}>{icon}</span>
      <h3 style={{ marginBottom: '8px', color: '#1e293b' }}>{title}</h3>
      <p style={{ color: '#64748b', fontSize: '14px' }}>{description}</p>
    </div>
  );
}
