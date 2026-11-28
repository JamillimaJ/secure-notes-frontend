import { useCallback, useEffect, useState } from 'react';
import { AllUsersNotesSection } from './components/features/AllUsersNotesSection';
import { AllUsersSection } from './components/features/AllUsersSection';
import { AuthSection } from './components/features/AuthSection';
import { InterestsSection } from './components/features/InterestsSection';
import { NotesSection } from './components/features/NotesSection';
import { ProfileSection } from './components/features/ProfileSection';
import { UserPostsSection } from './components/features/UserPostsSection';
import { useAuth } from './context/AuthContext';

type TabKey = 'all-users' | 'all-notes' | 'notes' | 'posts' | 'interests' | 'profile';

export function App() {
  const { user, isHydrating, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>('notes');
  const [selectedPostUserId, setSelectedPostUserId] = useState('');

  useEffect(() => {
    if (!user) return;
    setActiveTab(user.role === 'admin' ? 'all-users' : 'notes');
    setSelectedPostUserId('');
  }, [user?._id, user?.role]);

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

  const isAdmin = user?.role === 'admin';

  return (
    <div className="container">
      <a href="#main-content" className="sr-only">
        Skip to main content
      </a>

      <header className="header">
        <div className="brand-block">
          <h1>Secure Notes</h1>
          {user && (
            <p className="header-meta">
              Signed in as <strong>{user.name}</strong>{' '}
              <span className={isAdmin ? 'role-badge role-admin' : 'role-badge'}>
                {user.role}
              </span>
            </p>
          )}
        </div>
        {user && (
          <button type="button" className="header-signout" onClick={logout}>
            Sign Out
          </button>
        )}
      </header>

      {user && (
        <nav className="tabs" aria-label="Main navigation">
          {isAdmin ? (
            <>
              <button
                type="button"
                className={activeTab === 'all-users' ? 'tab active' : 'tab'}
                aria-current={activeTab === 'all-users' ? 'page' : undefined}
                onClick={() => setActiveTab('all-users')}
              >
                All Users
              </button>
              <button
                type="button"
                className={activeTab === 'all-notes' ? 'tab active' : 'tab'}
                aria-current={activeTab === 'all-notes' ? 'page' : undefined}
                onClick={() => setActiveTab('all-notes')}
              >
                All Users&apos; Notes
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
                className={activeTab === 'interests' ? 'tab active' : 'tab'}
                aria-current={activeTab === 'interests' ? 'page' : undefined}
                onClick={() => setActiveTab('interests')}
              >
                Interests
              </button>
              <button
                type="button"
                className={activeTab === 'profile' ? 'tab active' : 'tab'}
                aria-current={activeTab === 'profile' ? 'page' : undefined}
                onClick={() => setActiveTab('profile')}
              >
                Admin Profile
              </button>
            </>
          ) : (
            <>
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
                className={activeTab === 'posts' ? 'tab active' : 'tab'}
                aria-current={activeTab === 'posts' ? 'page' : undefined}
                onClick={() => setActiveTab('posts')}
              >
                User Posts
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
                className={activeTab === 'profile' ? 'tab active' : 'tab'}
                aria-current={activeTab === 'profile' ? 'page' : undefined}
                onClick={() => setActiveTab('profile')}
              >
                Profile
              </button>
            </>
          )}
        </nav>
      )}

      <main id="main-content">
        {!user ? (
          <AuthSection />
        ) : activeTab === 'all-users' && isAdmin ? (
          <AllUsersSection onSelectUserForPosts={handleSelectUserForPosts} />
        ) : activeTab === 'all-notes' && isAdmin ? (
          <AllUsersNotesSection />
        ) : activeTab === 'notes' ? (
          <NotesSection />
        ) : activeTab === 'posts' ? (
          <UserPostsSection
            selectedUserId={selectedPostUserId || user._id}
            onChangeSelectedUserId={setSelectedPostUserId}
          />
        ) : activeTab === 'interests' ? (
          <InterestsSection onSelectUserForPosts={handleSelectUserForPosts} />
        ) : activeTab === 'profile' ? (
          <ProfileSection />
        ) : isAdmin ? (
          <AllUsersSection onSelectUserForPosts={handleSelectUserForPosts} />
        ) : (
          <NotesSection />
        )}
      </main>
    </div>
  );
}
