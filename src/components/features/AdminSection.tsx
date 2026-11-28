import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api, parseInterestsInput } from '../../lib/api';
import { Note, PaginationMeta, User, UserRole } from '../../types/api';
import { Pagination } from '../ui/Pagination';
import { StatusBanner } from '../ui/StatusBanner';

interface AdminSectionProps {
  onSelectUserForPosts: (userId: string) => void;
}

export function AdminSection({ onSelectUserForPosts }: AdminSectionProps) {
  const { token, user: currentUser } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [usersMeta, setUsersMeta] = useState<PaginationMeta | null>(null);
  const [usersPage, setUsersPage] = useState(1);

  const [allNotes, setAllNotes] = useState<Note[]>([]);
  const [notesMeta, setNotesMeta] = useState<PaginationMeta | null>(null);
  const [notesPage, setNotesPage] = useState(1);

  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const [interestsRaw, setInterestsRaw] = useState('');

  const loadUsers = useCallback(async () => {
    if (!token) return;
    setLoadingUsers(true);
    try {
      const res = await api.listUsers(token, usersPage, 5);
      setUsers(res.data);
      setUsersMeta(res.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users');
    } finally {
      setLoadingUsers(false);
    }
  }, [token, usersPage]);

  const loadAllNotes = useCallback(async () => {
    if (!token) return;
    setLoadingNotes(true);
    try {
      const res = await api.listAllNotes(token, notesPage, 5);
      setAllNotes(res.data);
      setNotesMeta(res.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load all notes');
    } finally {
      setLoadingNotes(false);
    }
  }, [token, notesPage]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    void loadAllNotes();
  }, [loadAllNotes]);

  function resetForm() {
    setEditingUserId(null);
    setName('');
    setEmail('');
    setPassword('');
    setRole('user');
    setInterestsRaw('');
  }

  function startEditUser(target: User) {
    setEditingUserId(target._id);
    setName(target.name);
    setEmail(target.email);
    setPassword('');
    setRole(target.role);
    setInterestsRaw(target.interests.join(', '));
    setError(null);
    setMessage(null);
  }

  async function handleUserSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setMessage(null);
    try {
      const interests = parseInterestsInput(interestsRaw);
      if (editingUserId) {
        await api.updateUser(token, editingUserId, {
          name,
          email,
          role,
          interests,
          ...(password ? { password } : {}),
        });
        setMessage('User updated.');
      } else {
        await api.createUser(token, { name, email, password, role, interests });
        setMessage('User created.');
        setUsersPage(1);
      }
      resetForm();
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save user');
    }
  }

  async function handleDeleteUser(id: string) {
    if (!token) return;
    setError(null);
    setMessage(null);
    try {
      await api.deleteUser(token, id);
      setMessage('User and their notes/posts deleted.');
      await Promise.all([loadUsers(), loadAllNotes()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete user');
    }
  }

  return (
    <section aria-labelledby="admin-heading" className="stack">
      <h2 id="admin-heading">Admin Management</h2>
      <StatusBanner error={error} message={message} />

      <form onSubmit={handleUserSubmit} className="panel stack">
        <h3>{editingUserId ? 'Edit User' : 'Add User'}</h3>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="admin-user-name">Name</label>
            <input
              id="admin-user-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="admin-user-email">Email</label>
            <input
              id="admin-user-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="admin-user-password">
              Password {editingUserId ? '(leave blank to keep)' : ''}
            </label>
            <input
              id="admin-user-password"
              type="password"
              required={!editingUserId}
              minLength={editingUserId ? undefined : 8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="admin-user-role">Role</label>
            <select
              id="admin-user-role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
            >
              <option value="user">user</option>
              <option value="admin">admin</option>
            </select>
          </div>
        </div>
        <div className="field">
          <label htmlFor="admin-user-interests">Interests (comma-separated)</label>
          <input
            id="admin-user-interests"
            type="text"
            placeholder="chess, reading"
            value={interestsRaw}
            onChange={(e) => setInterestsRaw(e.target.value)}
          />
        </div>
        <div className="row">
          <button type="submit">{editingUserId ? 'Update User' : 'Create User'}</button>
          {editingUserId && (
            <button type="button" className="secondary" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div className="stack">
        <h3>All Users</h3>
        {loadingUsers ? (
          <p>Loading users...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Interests</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{u.interests.join(', ') || '-'}</td>
                  <td className="row">
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => onSelectUserForPosts(u._id)}
                    >
                      Posts
                    </button>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => startEditUser(u)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="danger"
                      disabled={u._id === currentUser?._id}
                      onClick={() => void handleDeleteUser(u._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Pagination
          meta={usersMeta}
          onPageChange={setUsersPage}
          disabled={loadingUsers}
          label="Admin users pagination"
        />
      </div>

      <div className="stack">
        <h3>Everyone&apos;s Notes (View-Only)</h3>
        {loadingNotes ? (
          <p>Loading notes...</p>
        ) : allNotes.length === 0 ? (
          <p className="muted">No notes exist yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Owner</th>
                <th>Title</th>
                <th>Content</th>
                <th>Updated</th>
              </tr>
            </thead>
            <tbody>
              {allNotes.map((note) => {
                const ownerLabel =
                  typeof note.owner === 'string'
                    ? note.owner
                    : `${note.owner.name} (${note.owner.email})`;
                return (
                  <tr key={note._id}>
                    <td>{ownerLabel}</td>
                    <td>{note.title}</td>
                    <td>{note.content}</td>
                    <td>{new Date(note.updatedAt).toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        <Pagination
          meta={notesMeta}
          onPageChange={setNotesPage}
          disabled={loadingNotes}
          label="Admin all notes pagination"
        />
      </div>
    </section>
  );
}
