import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import { api } from '../../lib/api';
import { PaginationMeta, UserPostsPayload, UserSearchHit } from '../../types/api';
import { Pagination } from '../ui/Pagination';
import { StatusBanner } from '../ui/StatusBanner';

interface UserPostsSectionProps {
  selectedUserId: string;
  onChangeSelectedUserId: (userId: string) => void;
}

export function UserPostsSection({
  selectedUserId,
  onChangeSelectedUserId,
}: UserPostsSectionProps) {
  const { token, user } = useAuth();
  const [activeUserId, setActiveUserId] = useState(selectedUserId || user?._id || '');
  const [page, setPage] = useState(1);

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 250);
  const [suggestions, setSuggestions] = useState<UserSearchHit[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const comboboxRef = useRef<HTMLDivElement>(null);

  const [payload, setPayload] = useState<UserPostsPayload | null>(null);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  useEffect(() => {
    if (selectedUserId) {
      setActiveUserId(selectedUserId);
      setPage(1);
    }
  }, [selectedUserId]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (comboboxRef.current && !comboboxRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    let active = true;
    const trimmed = debouncedQuery.trim();
    if (!token || !trimmed) {
      setSuggestions([]);
      setIsSearching(false);
      setHighlightedIndex(-1);
      return;
    }

    setIsSearching(true);
    api
      .searchUsers(token, trimmed, 8)
      .then((res) => {
        if (!active) return;
        setSuggestions(res.data);
        setHighlightedIndex(res.data.length > 0 ? 0 : -1);
      })
      .catch(() => {
        if (active) {
          setSuggestions([]);
        }
      })
      .finally(() => {
        if (active) {
          setIsSearching(false);
        }
      });

    return () => {
      active = false;
    };
  }, [token, debouncedQuery]);

  const loadPosts = useCallback(async () => {
    if (!token || !activeUserId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.getUserPosts(token, activeUserId, page, 5);
      setPayload(res.data);
      setMeta(res.meta);
    } catch (err) {
      setPayload(null);
      setMeta(null);
      setError(err instanceof Error ? err.message : 'Failed to load user posts');
    } finally {
      setLoading(false);
    }
  }, [token, activeUserId, page]);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  function selectAuthor(hit: UserSearchHit) {
    setActiveUserId(hit._id);
    onChangeSelectedUserId(hit._id);
    setSearchQuery(hit.name);
    setIsOpen(false);
    setHighlightedIndex(-1);
    setPage(1);
  }

  function handleSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen || suggestions.length === 0) {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = suggestions[highlightedIndex >= 0 ? highlightedIndex : 0];
      if (target) {
        selectAuthor(target);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  }

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !user) return;
    setError(null);
    setMessage(null);
    try {
      await api.createPost(token, { title, body });
      setTitle('');
      setBody('');
      setMessage('Public post created.');
      if (activeUserId === user._id) {
        setPage(1);
        await loadPosts();
      } else {
        setActiveUserId(user._id);
        onChangeSelectedUserId(user._id);
        setSearchQuery('');
        setPage(1);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create post');
    }
  }

  async function handleDeletePost(postId: string) {
    if (!token) return;
    setError(null);
    setMessage(null);
    try {
      await api.deletePost(token, postId);
      setMessage('Post deleted.');
      await loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete post');
    }
  }

  const showDropdown = isOpen && searchQuery.trim().length > 0;

  return (
    <section aria-labelledby="posts-heading" className="stack">
      <h2 id="posts-heading">User Posts</h2>
      <StatusBanner error={error} message={message} />

      <form onSubmit={handleCreatePost} className="panel stack">
        <h3>Write a Public Post</h3>
        <div className="field">
          <label htmlFor="post-title">Title</label>
          <input
            id="post-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="post-body">Body</label>
          <textarea
            id="post-body"
            rows={3}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </div>
        <div>
          <button type="submit">Publish Post</button>
        </div>
      </form>

      <div className="panel row-end">
        <div className="field grow combobox" ref={comboboxRef}>
          <label htmlFor="author-search">Find user by name</label>
          <input
            id="author-search"
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls="author-suggestions"
            aria-activedescendant={
              highlightedIndex >= 0 && suggestions[highlightedIndex]
                ? `author-option-${suggestions[highlightedIndex]._id}`
                : undefined
            }
            placeholder="Start typing a first or last name (e.g. Alice or Rahman)..."
            value={searchQuery}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleSearchKeyDown}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsOpen(true);
            }}
          />

          {showDropdown && (
            <ul id="author-suggestions" role="listbox" className="suggestions-list">
              {isSearching ? (
                <li className="suggestion-empty">Searching...</li>
              ) : suggestions.length === 0 ? (
                <li className="suggestion-empty">No matching users found</li>
              ) : (
                suggestions.map((hit, idx) => (
                  <li
                    key={hit._id}
                    id={`author-option-${hit._id}`}
                    role="option"
                    aria-selected={idx === highlightedIndex}
                    className={
                      idx === highlightedIndex
                        ? 'suggestion-item highlighted'
                        : 'suggestion-item'
                    }
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      selectAuthor(hit);
                    }}
                  >
                    {hit.name}
                  </li>
                ))
              )}
            </ul>
          )}
        </div>

        {user && (
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setActiveUserId(user._id);
              onChangeSelectedUserId(user._id);
              setSearchQuery('');
              setIsOpen(false);
              setPage(1);
            }}
          >
            My Posts
          </button>
        )}
      </div>

      {loading ? (
        <p>Loading user posts...</p>
      ) : payload ? (
        <div className="stack">
          <p>
            <strong>Author:</strong> {payload.user.name} | <strong>Interests:</strong>{' '}
            {payload.user.interests.length > 0 ? payload.user.interests.join(', ') : 'none'}
          </p>

          {payload.posts.length === 0 ? (
            <p className="muted">This user has not published any posts yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Body</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {payload.posts.map((post) => {
                  const canDelete = user?.role === 'admin' || user?._id === post.author;
                  return (
                    <tr key={post._id}>
                      <td>{post.title}</td>
                      <td>{post.body}</td>
                      <td>{new Date(post.createdAt).toLocaleString()}</td>
                      <td>
                        {canDelete ? (
                          <button
                            type="button"
                            className="danger"
                            onClick={() => void handleDeletePost(post._id)}
                          >
                            Delete
                          </button>
                        ) : (
                          <span className="muted">View only</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          <Pagination
            meta={meta}
            onPageChange={setPage}
            disabled={loading}
            label="User posts pagination"
          />
        </div>
      ) : null}
    </section>
  );
}
