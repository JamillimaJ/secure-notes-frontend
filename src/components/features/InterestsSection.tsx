import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import { api } from '../../lib/api';
import { InterestGroup, PaginationMeta } from '../../types/api';
import { Pagination } from '../ui/Pagination';
import { StatusBanner } from '../ui/StatusBanner';

interface InterestsSectionProps {
  onSelectUserForPosts: (userId: string) => void;
}

export function InterestsSection({ onSelectUserForPosts }: InterestsSectionProps) {
  const { token } = useAuth();
  const [filterInput, setFilterInput] = useState('');
  const debouncedFilter = useDebounce(filterInput, 300);
  const [page, setPage] = useState(1);
  const [groups, setGroups] = useState<InterestGroup[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
  }, [debouncedFilter]);

  const loadGroups = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.getUsersByInterests(token, page, 5, debouncedFilter);
      setGroups(res.data);
      setMeta(res.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load interest groups');
    } finally {
      setLoading(false);
    }
  }, [token, page, debouncedFilter]);

  useEffect(() => {
    void loadGroups();
  }, [loadGroups]);

  return (
    <section aria-labelledby="interests-heading" className="stack">
      <h2 id="interests-heading">Users Grouped by Interests (Aggregation Scenario 1)</h2>
      <StatusBanner error={error} />

      <div className="field narrow">
        <label htmlFor="interest-filter">Filter by specific interest (uses multikey index)</label>
        <input
          id="interest-filter"
          type="text"
          placeholder="e.g. chess"
          value={filterInput}
          onChange={(e) => setFilterInput(e.target.value)}
        />
      </div>

      {loading ? (
        <p>Loading groups...</p>
      ) : groups.length === 0 ? (
        <p className="muted">No matching interest groups found.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Interest</th>
              <th>User Count</th>
              <th>Members (click to view posts)</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <tr key={group.interest}>
                <td>
                  <strong>{group.interest}</strong>
                </td>
                <td>{group.userCount}</td>
                <td>
                  <div className="tag-list">
                    {group.users.map((member) => (
                      <button
                        key={member._id}
                        type="button"
                        className="link-button"
                        onClick={() => onSelectUserForPosts(member._id)}
                      >
                        {member.name}
                      </button>
                    ))}
                  </div>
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
        label="Interests pagination"
      />
    </section>
  );
}
