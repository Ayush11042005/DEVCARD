import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CreditCard } from 'lucide-react';
import { EmptyState } from './components/EmptyState';
import { ErrorState } from './components/ErrorState';
import { LanguageBar } from './components/LanguageBar';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { ProfileCard } from './components/ProfileCard';
import { RepoList } from './components/RepoList';
import { SearchForm } from './components/SearchForm';
import {
  fetchDashboardData,
  GitHubDashboardError,
  sortRepositories,
} from './lib/githubApi';
import { computeLanguageStats } from './lib/languages';
import { validateGitHubUsername } from './lib/validation';
import type { DashboardData, DashboardError, SortOption } from './types/github';

type ViewState =
  | { status: 'empty' }
  | { status: 'loading'; username: string }
  | { status: 'success'; data: DashboardData }
  | { status: 'error'; error: DashboardError };

function readUsernameFromUrl(): string {
  const params = new URLSearchParams(window.location.search);
  return params.get('user') ?? '';
}

function updateUrlWithUsername(username: string | null, replace = false) {
  const url = new URL(window.location.href);
  if (username) {
    url.searchParams.set('user', username);
  } else {
    url.searchParams.delete('user');
  }

  const nextUrl = `${url.pathname}${url.search}${url.hash}`;
  if (replace) {
    window.history.replaceState({ user: username }, '', nextUrl);
  } else {
    window.history.pushState({ user: username }, '', nextUrl);
  }
}

export function App() {
  const [inputValue, setInputValue] = useState('');
  const [view, setView] = useState<ViewState>({ status: 'empty' });
  const [sortBy, setSortBy] = useState<SortOption>('stars');

  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const runSearch = useCallback(
    async (rawUsername: string, historyMode: 'push' | 'replace' | 'none') => {
      const validation = validateGitHubUsername(rawUsername);
      if (!validation.valid) {
        abortControllerRef.current?.abort();
        setInputValue(rawUsername);
        setView({
          status: 'error',
          error: {
            kind: 'not_found',
            username: rawUsername.trim().replace(/^@+/, ''),
            message: validation.error ?? 'Enter a valid GitHub username.',
            retryable: false,
          },
        });
        return;
      }

      const username = validation.username;

      // Cancel any in-flight earlier request so it can never overwrite newer results.
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      const requestId = ++requestIdRef.current;

      setInputValue(username);
      setView({ status: 'loading', username });

      if (historyMode === 'push') {
        const current = readUsernameFromUrl();
        if (current.toLowerCase() !== username.toLowerCase()) {
          updateUrlWithUsername(username, false);
        }
      } else if (historyMode === 'replace') {
        updateUrlWithUsername(username, true);
      }

      try {
        const data = await fetchDashboardData(username, controller.signal);
        if (requestId !== requestIdRef.current || controller.signal.aborted) return;

        setView({ status: 'success', data });
        setInputValue(data.user.login);
        document.title = `${data.user.login} — DEVCARD`;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (requestId !== requestIdRef.current) return;

        if (err instanceof GitHubDashboardError) {
          setView({ status: 'error', error: err.details });
        } else {
          setView({
            status: 'error',
            error: {
              kind: 'server',
              username,
              message: 'Something unexpected happened while loading this profile.',
              retryable: true,
            },
          });
        }
        document.title = 'DEVCARD — Your live GitHub dashboard';
      }
    },
    [],
  );

  // Load initial ?user= query parameter and keep browser Back/Forward in sync.
  useEffect(() => {
    const initialUser = readUsernameFromUrl();
    if (initialUser.trim()) {
      void runSearch(initialUser, 'none');
    }

    function handlePopState() {
      const nextUser = readUsernameFromUrl();
      if (!nextUser.trim()) {
        abortControllerRef.current?.abort();
        requestIdRef.current += 1;
        setInputValue('');
        setSortBy('stars');
        setView({ status: 'empty' });
        document.title = 'DEVCARD — Your live GitHub dashboard';
        return;
      }

      void runSearch(nextUser, 'none');
    }

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      abortControllerRef.current?.abort();
    };
  }, [runSearch]);

  const handleResetHome = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      abortControllerRef.current?.abort();
      requestIdRef.current += 1;
      setInputValue('');
      setSortBy('stars');
      setView({ status: 'empty' });
      updateUrlWithUsername(null, false);
      document.title = 'DEVCARD — Your live GitHub dashboard';
    },
    [],
  );

  const handleFormSubmit = useCallback(
    (username: string) => {
      setSortBy('stars');
      void runSearch(username, 'push');
    },
    [runSearch],
  );

  const handleExampleSelect = useCallback(
    (username: string) => {
      setSortBy('stars');
      void runSearch(username, 'push');
    },
    [runSearch],
  );

  const handleRetry = useCallback(() => {
    if (view.status !== 'error') return;
    void runSearch(view.error.username, 'none');
  }, [runSearch, view]);

  const handleFocusSearch = useCallback(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const sortedRepos = useMemo(() => {
    if (view.status !== 'success') return [];
    return sortRepositories(view.data.repos, sortBy);
  }, [view, sortBy]);

  const languageStats = useMemo(() => {
    if (view.status !== 'success') return [];
    return computeLanguageStats(view.data.repos, 6);
  }, [view]);

  const totalReposWithLanguage = useMemo(() => {
    if (view.status !== 'success') return 0;
    return view.data.repos.filter((repo) => Boolean(repo.language)).length;
  }, [view]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-row">
          <a
            href="/"
            className="brand-link"
            onClick={handleResetHome}
            aria-label="DEVCARD home"
          >
            <span className="brand-mark">
              <CreditCard
                size={22}
                strokeWidth={2.5}
                className="brand-icon"
                aria-hidden="true"
              />
              <span>DEVCARD</span>
            </span>
            <span className="brand-tagline">Your live GitHub dashboard</span>
          </a>
        </div>

        <SearchForm
          value={inputValue}
          onChange={setInputValue}
          onSubmit={handleFormSubmit}
          isLoading={view.status === 'loading'}
          inputRef={inputRef}
        />
      </header>

      <main className="app-main" id="main-content">
        <h1 className="sr-only">DEVCARD — Live GitHub Developer Dashboard</h1>

        {view.status === 'empty' && (
          <EmptyState onSelectExample={handleExampleSelect} />
        )}

        {view.status === 'loading' && <LoadingSkeleton username={view.username} />}

        {view.status === 'error' && (
          <ErrorState
            error={view.error}
            onRetry={handleRetry}
            onFocusSearch={handleFocusSearch}
          />
        )}

        {view.status === 'success' && (
          <div className="dashboard-grid">
            <ProfileCard user={view.data.user} />

            <div className="dashboard-main">
              <LanguageBar
                languages={languageStats}
                totalReposWithLanguage={totalReposWithLanguage}
                totalNonForkRepos={view.data.repos.length}
              />

              <RepoList
                repos={sortedRepos}
                totalNonForkRepos={view.data.repos.length}
                totalFetchedRepos={view.data.totalFetchedRepos}
                truncatedByPageCap={view.data.truncatedByPageCap}
                sortBy={sortBy}
                onSortChange={setSortBy}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <span>Data fetched live from the public GitHub REST API via Netlify Functions.</span>
        <span className="mono">DEVCARD</span>
      </footer>
    </div>
  );
}

export default App;
