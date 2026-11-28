import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { Note, PaginationMeta } from '../../types/api';
import { Pagination } from '../ui/Pagination';
import { StatusBanner } from '../ui/StatusBanner';
import { NotesSection } from './NotesSection';

export function AllUsersNotesSection() {
  const { token } = useAuth();
  const [allNotes, setAllNotes] = useState<Note[]>([]);
  const [notesMeta, setNotesMeta] = useState<PaginationMeta | null>(null);
  const [notesPage, setNotesPage] = useState(1);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAllNotes = useCallback(async () => {
    if (!token) return;
    setLoadingNotes(true);
    setError(null);
    try {
      const res = await api.listAllNotes(token, notesPage, 5);
      setAllNotes(res.data);
      setNotesMeta(res.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notes');
    } finally {
      setLoadingNotes(false);
    }
  }, [token, notesPage]);

  useEffect(() => {
    void loadAllNotes();
  }, [loadAllNotes]);

  return (
    <div className="stack-lg">
      <section aria-labelledby="all-notes-heading" className="stack">
        <h2 id="all-notes-heading">All Users&apos; Notes</h2>
        <StatusBanner error={error} />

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
          label="All users notes pagination"
        />
      </section>

      <hr className="section-divider" />

      <NotesSection heading="My Notes" onMutated={() => void loadAllNotes()} />
    </div>
  );
}
