import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../api/client';

const ROLES = [
  { value: 'student', label: 'Étudiant' },
  { value: 'company', label: 'Entreprise' },
  { value: 'professor', label: 'Professeur' }
];

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await auth.login(email, password);
      login(
        { id: data.user.id, email: data.user.email, role: data.user.role, name: data.user.name, specialty: data.user.specialty },
        data.token
      );
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Connexion impossible');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      <div style={{
        background: 'white',
        padding: '40px',
        borderRadius: '24px',
        boxShadow: '0 25px 50px rgba(0,0,0,0.15)',
        width: '100%',
        maxWidth: '450px',
        textAlign: 'center'
      }}>
        <h1 style={{
          fontSize: '42px',
          fontWeight: 'bold',
          marginBottom: '16px',
          background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          StageLink
        </h1>
        <p style={{ color: '#6b7280', fontSize: '18px', marginBottom: '24px' }}>
          Connectez-vous ou créez un compte pour accéder à la plateforme.
        </p>

        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
              Type de compte
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '12px',
                border: '1px solid #d1d5db',
                fontSize: '16px'
              }}
            >
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="vous@exemple.com"
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '12px',
                border: '1px solid #d1d5db',
                fontSize: '16px'
              }}
            />
          </div>
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
              Mot de passe
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '12px',
                border: '1px solid #d1d5db',
                fontSize: '16px'
              }}
            />
          </div>
          {error && (
            <p style={{ color: '#dc2626', marginBottom: '8px', fontSize: '14px' }}>{error}</p>
          )}
          {error && (
            <button
              type="button"
              onClick={() => {
                login({
                  id: Date.now(),
                  email: email || 'demo@stagelink.com',
                  role,
                  name: (email || 'demo').split('@')[0]
                });
                navigate('/dashboard');
              }}
              style={{
                width: '100%',
                marginBottom: '12px',
                padding: '12px',
                background: '#f1f5f9',
                color: '#475569',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              Continuer en mode démo (sans serveur)
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
              color: 'white',
              padding: '18px 32px',
              borderRadius: '20px',
              fontSize: '18px',
              fontWeight: '600',
              border: 'none',
              cursor: submitting ? 'wait' : 'pointer',
              opacity: submitting ? 0.8 : 1
            }}
          >
            {submitting ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px', color: '#6b7280' }}>
          Pas encore de compte ? <Link to="/register" style={{ color: '#3b82f6', fontWeight: '600' }}>S'inscrire</Link>
        </p>
      </div>
    </div>
  );
}
