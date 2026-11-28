import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { Note, PaginationMeta } from '../../types/api';
import { Pagination } from '../ui/Pagination';
import { StatusBanner } from '../ui/StatusBanner';

interface NotesSectionProps {
  heading?: string;
  onMutated?: () => void;
}

export function NotesSection({ heading = 'My Notes', onMutated }: NotesSectionProps = {}) {
  const { token } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const loadNotes = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.listMyNotes(token, page, 5);
      setNotes(res.data);
      setMeta(res.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notes');
    } finally {
      setLoading(false);
    }
  }, [token, page]);

  useEffect(() => {
    void loadNotes();
  }, [loadNotes]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setMessage(null);
    try {
      if (editingId) {
        await api.updateNote(token, editingId, { title, content });
        setMessage('Note updated.');
      } else {
        await api.createNote(token, { title, content });
        setMessage('Note created.');
        setPage(1);
      }
      setEditingId(null);
      setTitle('');
      setContent('');
      await loadNotes();
      onMutated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save note');
    }
  }

  async function handleDelete(id: string) {
    if (!token) return;
    setError(null);
    setMessage(null);
    try {
      await api.deleteNote(token, id);
      setMessage('Note deleted.');
      await loadNotes();
      onMutated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete note');
    }
  }

  function startEdit(note: Note) {
    setEditingId(note._id);
    setTitle(note.title);
    setContent(note.content);
    setMessage(null);
    setError(null);
  }

  return (
    <section aria-labelledby="notes-heading" className="stack">
      <h2 id="notes-heading">{heading}</h2>
      <StatusBanner error={error} message={message} />

      <form onSubmit={handleSubmit} className="panel stack">
        <h3>{editingId ? 'Edit Note' : 'New Note'}</h3>
        <div className="field">
          <label htmlFor="note-title">Title</label>
          <input
            id="note-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="note-content">Content</label>
          <textarea
            id="note-content"
            rows={3}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>
        <div className="row">
          <button type="submit">{editingId ? 'Save Changes' : 'Add Note'}</button>
          {editingId && (
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setEditingId(null);
                setTitle('');
                setContent('');
              }}
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p>Loading notes...</p>
      ) : notes.length === 0 ? (
        <p className="muted">No notes yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Content</th>
              <th>Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {notes.map((note) => (
              <tr key={note._id}>
                <td>{note.title}</td>
                <td>{note.content}</td>
                <td>{new Date(note.updatedAt).toLocaleString()}</td>
                <td className="row">
                  <button type="button" className="secondary" onClick={() => startEdit(note)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => void handleDelete(note._id)}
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
        meta={meta}
        onPageChange={setPage}
        disabled={loading}
        label="My notes pagination"
      />
    </section>
  );
}
