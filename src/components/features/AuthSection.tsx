import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api, parseInterestsInput } from '../../lib/api';
import { StatusBanner } from '../ui/StatusBanner';

export function AuthSection() {
  const { setSession } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [interestsRaw, setInterestsRaw] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api.login({ email, password });
        setSession(res.data.token, res.data.user);
      } else {
        const res = await api.register({
          name,
          email,
          password,
          interests: parseInterestsInput(interestsRaw),
        });
        setSession(res.data.token, res.data.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section aria-labelledby="auth-heading" className="panel narrow">
      <div className="row-between">
        <h2 id="auth-heading">{mode === 'login' ? 'Sign In' : 'Register Account'}</h2>
        <button
          type="button"
          className="secondary"
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setError(null);
          }}
        >
          {mode === 'login' ? 'Need an account? Register' : 'Have an account? Sign In'}
        </button>
      </div>

      <StatusBanner error={error} />

      <form onSubmit={handleSubmit} className="stack">
        {mode === 'register' && (
          <div className="field">
            <label htmlFor="auth-name">Name</label>
            <input
              id="auth-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        )}

        <div className="field">
          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={mode === 'register' ? 8 : 1}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {mode === 'register' && (
          <div className="field">
            <label htmlFor="auth-interests">Interests (comma-separated)</label>
            <input
              id="auth-interests"
              type="text"
              placeholder="chess, reading, coding"
              value={interestsRaw}
              onChange={(e) => setInterestsRaw(e.target.value)}
            />
          </div>
        )}

        <button type="submit" disabled={loading} aria-busy={loading}>
          {loading ? 'Submitting...' : mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>
      </form>
    </section>
  );
}
