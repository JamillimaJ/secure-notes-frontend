import { useCallback, useState } from 'react';
import { AdminSection } from './components/features/AdminSection';
import { AuthSection } from './components/features/AuthSection';
import { InterestsSection } from './components/features/InterestsSection';
import { NotesSection } from './components/features/NotesSection';
import { ProfileSection } from './components/features/ProfileSection';
import { UserPostsSection } from './components/features/UserPostsSection';
import { useAuth } from './context/AuthContext';

type TabKey = 'notes' | 'interests' | 'posts' | 'profile' | 'admin';

export function App() {
  const { user, isHydrating, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>('notes');
  const [selectedPostUserId, setSelectedPostUserId] = useState('');

  const handleSelectUserForPosts = useCallback((userId: string) => {
    setSelectedPostUserId(userId);
    setActiveTab('posts');
  }, []);

  if (isHydrating) {
    return (
      <main className="container">
        <p>Checking session...</p>
      </main>
    );
  }

  return (
    <div className="container">
      <a href="#main-content" className="sr-only">
        Skip to main content
      </a>

      <header className="header">
        <div>
          <h1>Secure Notes Platform</h1>
          {user && (
            <p className="muted">
              Signed in as <strong>{user.name}</strong> ({user.role})
            </p>
          )}
        </div>
        {user && (
          <button type="button" className="secondary" onClick={logout}>
            Sign Out
          </button>
        )}
      </header>

      {user && (
        <nav className="tabs" aria-label="Main navigation">
          <button
            type="button"
            className={activeTab === 'notes' ? 'tab active' : 'tab'}
            aria-current={activeTab === 'notes' ? 'page' : undefined}
            onClick={() => setActiveTab('notes')}
          >
            My Notes
          </button>
          <button
            type="button"
            className={activeTab === 'interests' ? 'tab active' : 'tab'}
            aria-current={activeTab === 'interests' ? 'page' : undefined}
            onClick={() => setActiveTab('interests')}
          >
            Interests
          </button>
          <button
            type="button"
            className={activeTab === 'posts' ? 'tab active' : 'tab'}
            aria-current={activeTab === 'posts' ? 'page' : undefined}
            onClick={() => setActiveTab('posts')}
          >
            User Posts
          </button>
          <button
            type="button"
            className={activeTab === 'profile' ? 'tab active' : 'tab'}
            aria-current={activeTab === 'profile' ? 'page' : undefined}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </button>
          {user.role === 'admin' && (
            <button
              type="button"
              className={activeTab === 'admin' ? 'tab active' : 'tab'}
              aria-current={activeTab === 'admin' ? 'page' : undefined}
              onClick={() => setActiveTab('admin')}
            >
              Admin
            </button>
          )}
        </nav>
      )}

      <main id="main-content">
        {!user ? (
          <AuthSection />
        ) : activeTab === 'notes' ? (
          <NotesSection />
        ) : activeTab === 'interests' ? (
          <InterestsSection onSelectUserForPosts={handleSelectUserForPosts} />
        ) : activeTab === 'posts' ? (
          <UserPostsSection
            selectedUserId={selectedPostUserId || user._id}
            onChangeSelectedUserId={setSelectedPostUserId}
          />
        ) : activeTab === 'profile' ? (
          <ProfileSection />
        ) : user.role === 'admin' ? (
          <AdminSection onSelectUserForPosts={handleSelectUserForPosts} />
        ) : (
          <NotesSection />
        )}
      </main>
    </div>
  );
}
