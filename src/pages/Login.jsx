import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; 
export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password: password.trim() })
      });

      const j = await res.json();

      if (!res.ok) {
        if (res.status === 404) {
          // User not found → show signup option
          setErr("User not found. Don't have an account? Click here to Sign Up.");
        } else {
          setErr(j.message || 'Login failed');
        }
        return;
      }

      // Login successful
      onLogin(j.token, j.user);

      // Redirect based on role
      if (j.user.role === 'admin') navigate('/dashboard');
      else navigate('/home');

    } catch (err) {
      setErr(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f0f4f8', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ background: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '10px' }}>Sign In</h2>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '14px' }} />
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '14px' }} />
          <button type="submit" disabled={loading} style={{ padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: '#1e40af', color: '#fff', fontSize: '16px', cursor: loading ? 'not-allowed' : 'pointer' }}>
            {loading ? 'Logging in...' : 'Sign In'}
          </button>
        </form>

        {err && (
          <p style={{ color: 'red', marginTop: '15px', textAlign: 'center', cursor: 'pointer' }}
             onClick={() => err.includes('Sign Up') && navigate('/signup')}>
            {err}
          </p>
        )}

        <p style={{ marginTop: '20px', textAlign: 'center', color: '#555' }}>
          New user? <span style={{ color: '#1e40af', cursor: 'pointer' }} onClick={() => navigate('/signup')}>Sign Up</span>
        </p>
      </div>
    </div>
  );
}
