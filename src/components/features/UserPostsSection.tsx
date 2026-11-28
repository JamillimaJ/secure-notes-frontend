import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { PaginationMeta, UserPostsPayload } from '../../types/api';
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
  const [userIdInput, setUserIdInput] = useState(selectedUserId || user?._id || '');
  const [activeUserId, setActiveUserId] = useState(selectedUserId || user?._id || '');
  const [page, setPage] = useState(1);

  const [payload, setPayload] = useState<UserPostsPayload | null>(null);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  useEffect(() => {
    if (selectedUserId) {
      setUserIdInput(selectedUserId);
      setActiveUserId(selectedUserId);
      setPage(1);
    }
  }, [selectedUserId]);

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
        setUserIdInput(user._id);
        setActiveUserId(user._id);
        onChangeSelectedUserId(user._id);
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

  function handleLookupSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = userIdInput.trim();
    if (!trimmed) return;
    setActiveUserId(trimmed);
    onChangeSelectedUserId(trimmed);
    setPage(1);
  }

  return (
    <section aria-labelledby="posts-heading" className="stack">
      <h2 id="posts-heading">User Posts ($lookup Aggregation Scenario 2)</h2>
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

      <form onSubmit={handleLookupSubmit} className="panel row-end">
        <div className="field grow">
          <label htmlFor="lookup-user-id">Target User ID (or click a user in Interests / Admin)</label>
          <input
            id="lookup-user-id"
            type="text"
            required
            value={userIdInput}
            onChange={(e) => setUserIdInput(e.target.value)}
          />
        </div>
        <button type="submit">Load Posts</button>
        {user && (
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setUserIdInput(user._id);
              setActiveUserId(user._id);
              onChangeSelectedUserId(user._id);
              setPage(1);
            }}
          >
            My Posts
          </button>
        )}
      </form>

      {loading ? (
        <p>Loading user posts...</p>
      ) : payload ? (
        <div className="stack">
          <p>
            <strong>Author:</strong> {payload.user.name} (<code>{payload.user._id}</code>) |{' '}
            <strong>Interests:</strong>{' '}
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
