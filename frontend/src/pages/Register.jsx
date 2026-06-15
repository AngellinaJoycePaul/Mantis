import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { apiBaseUrl, getApiErrorMessage } from '../api';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user', companyName: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${apiBaseUrl}/api/auth/register`, form);
      login(res.data.user, res.data.token);
      if (res.data.user.role === 'company') {
        navigate('/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.logo}>🔧 MANTIS</h1>
        <h2 style={styles.title}>Create Account</h2>
        {error && <p style={styles.error}>{error}</p>}
        <form onSubmit={handleSubmit}>
          <input
            style={styles.input}
            type="text"
            placeholder="Full Name"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            style={styles.input}
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            style={styles.input}
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            required
          />
          <select
            style={styles.input}
            value={form.role}
            onChange={e => setForm({ ...form, role: e.target.value })}
          >
            <option value="user">I am a User</option>
            <option value="company">I am a Company</option>
          </select>
          {form.role === 'company' && (
            <input
              style={styles.input}
              type="text"
              placeholder="Company Name"
              value={form.companyName}
              onChange={e => setForm({ ...form, companyName: e.target.value })}
              required
            />
          )}
          <button style={styles.button} type="submit">Register</button>
        </form>
        <p style={styles.link}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #04070f 0%, #0b1320 45%, #111827 100%)' },
  card: { background: 'rgba(15, 23, 42, 0.88)', padding: '2rem', borderRadius: '18px', width: '100%', maxWidth: '420px', boxShadow: '0 22px 35px rgba(15, 23, 42, 0.45)', border: '1px solid rgba(148, 163, 184, 0.18)', backdropFilter: 'blur(14px)' },
  logo: { color: '#00C896', textAlign: 'center', fontSize: '2rem', marginBottom: '0.5rem' },
  title: { color: '#fff', textAlign: 'center', marginBottom: '1.5rem' },
  input: { width: '100%', padding: '0.75rem', marginBottom: '1rem', borderRadius: '8px', border: '1px solid #333', background: '#2a2a2a', color: '#fff', fontSize: '1rem', boxSizing: 'border-box' },
  button: { width: '100%', padding: '0.75rem', background: '#00C896', color: '#000', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer' },
  error: { color: '#ff4444', textAlign: 'center', marginBottom: '1rem' },
  link: { color: '#aaa', textAlign: 'center', marginTop: '1rem' },
};