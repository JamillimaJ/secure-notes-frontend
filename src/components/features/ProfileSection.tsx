import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api, parseInterestsInput } from '../../lib/api';
import { StatusBanner } from '../ui/StatusBanner';

export function ProfileSection() {
  const { token, user, updateUserLocal } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [interestsRaw, setInterestsRaw] = useState(user?.interests.join(', ') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setInterestsRaw(user.interests.join(', '));
    }
  }, [user]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await api.updateMe(token, {
        name,
        interests: parseInterestsInput(interestsRaw),
      });
      updateUserLocal(res.data);
      setMessage('Profile updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  }

  if (!user) return null;

  return (
    <section aria-labelledby="profile-heading" className="panel narrow stack">
      <h2 id="profile-heading">{user.role === 'admin' ? 'Admin Profile' : 'My Profile'}</h2>
      <p className="muted">
        ID: <code>{user._id}</code> | Email: <strong>{user.email}</strong> | Role:{' '}
        <strong>{user.role}</strong>
      </p>

      <StatusBanner error={error} message={message} />

      <form onSubmit={handleSubmit} className="stack">
        <div className="field">
          <label htmlFor="profile-name">Name</label>
          <input
            id="profile-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="profile-interests">Interests (comma-separated)</label>
          <input
            id="profile-interests"
            type="text"
            placeholder="chess, reading, coding"
            value={interestsRaw}
            onChange={(e) => setInterestsRaw(e.target.value)}
          />
        </div>
        <div>
          <button type="submit" disabled={loading} aria-busy={loading}>
            {loading ? 'Saving...' : 'Update Profile'}
          </button>
        </div>
      </form>
    </section>
  );
}
