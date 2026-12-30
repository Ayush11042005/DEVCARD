import type {
  DashboardData,
  DashboardError,
  GitHubRepo,
  GitHubUser,
  SortOption,
} from '../types/github';

const PROXY_ENDPOINT = '/.netlify/functions/github';
const REPOS_PER_PAGE = 100;
const MAX_REPO_PAGES = 3;

export class GitHubDashboardError extends Error {
  readonly details: DashboardError;

  constructor(details: DashboardError) {
    super(details.message);
    this.name = 'GitHubDashboardError';
    this.details = details;
  }
}

function parseRateLimitReset(headers: Headers): number | undefined {
  const retryAfter = headers.get('retry-after');
  if (retryAfter) {
    const seconds = Number.parseInt(retryAfter, 10);
    if (Number.isFinite(seconds) && seconds > 0) {
      return Date.now() + seconds * 1000;
    }
  }

  const resetRaw = headers.get('x-ratelimit-reset');
  if (resetRaw) {
    const epochSeconds = Number.parseInt(resetRaw, 10);
    if (Number.isFinite(epochSeconds) && epochSeconds > 0) {
      return epochSeconds * 1000;
    }
  }

  return undefined;
}

function isRateLimitResponse(res: Response, bodyMessage: string): boolean {
  if (res.status === 429) return true;
  if (res.status !== 403) return false;

  const remaining = res.headers.get('x-ratelimit-remaining');
  if (remaining === '0') return true;

  return /rate limit/i.test(bodyMessage);
}

async function readErrorMessage(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { message?: unknown };
    return typeof data.message === 'string' ? data.message : '';
  } catch {
    return '';
  }
}

async function fetchProxyJson<T>(
  params: Record<string, string>,
  username: string,
  signal: AbortSignal,
): Promise<T> {
  const query = new URLSearchParams(params);
  let res: Response;

  try {
    res = await fetch(`${PROXY_ENDPOINT}?${query.toString()}`, {
      method: 'GET',
      headers: { accept: 'application/json' },
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new GitHubDashboardError({
      kind: 'network',
      username,
      message: 'Unable to connect right now. Check your internet connection and try again.',
      retryable: true,
    });
  }

  if (res.ok) {
    try {
      return (await res.json()) as T;
    } catch {
      throw new GitHubDashboardError({
        kind: 'server',
        username,
        status: res.status,
        message: 'Received an unreadable response from the server. Please try again.',
        retryable: true,
      });
    }
  }

  const bodyMessage = await readErrorMessage(res);

  if (res.status === 404) {
    throw new GitHubDashboardError({
      kind: 'not_found',
      username,
      status: 404,
      message: `No GitHub user was found for @${username}.`,
      retryable: false,
    });
  }

  if (isRateLimitResponse(res, bodyMessage)) {
    const resetAt = parseRateLimitReset(res.headers);
    throw new GitHubDashboardError({
      kind: 'rate_limit',
      username,
      status: res.status,
      resetAt,
      message: 'GitHub API rate limit reached for this connection.',
      retryable: true,
    });
  }

  throw new GitHubDashboardError({
    kind: 'server',
    username,
    status: res.status,
    message:
      res.status >= 500
        ? 'The GitHub proxy or upstream API returned a server error. Please try again.'
        : bodyMessage || 'The request could not be completed. Please try again.',
    retryable: true,
  });
}

export async function fetchDashboardData(
  username: string,
  signal: AbortSignal,
): Promise<DashboardData> {
  const user = await fetchProxyJson<GitHubUser>(
    { type: 'user', username },
    username,
    signal,
  );

  const allRepos: GitHubRepo[] = [];
  let pagesFetched = 0;

  for (let page = 1; page <= MAX_REPO_PAGES; page += 1) {
    const pageRepos = await fetchProxyJson<GitHubRepo[]>(
      {
        type: 'repos',
        username: user.login,
        page: String(page),
        per_page: String(REPOS_PER_PAGE),
      },
      user.login,
      signal,
    );

    pagesFetched += 1;
    allRepos.push(...pageRepos);

    if (pageRepos.length < REPOS_PER_PAGE) {
      break;
    }
  }

  const nonForkRepos = allRepos.filter((repo) => !repo.fork);
  const truncatedByPageCap =
    pagesFetched === MAX_REPO_PAGES && user.public_repos > MAX_REPO_PAGES * REPOS_PER_PAGE;

  return {
    user,
    repos: nonForkRepos,
    totalFetchedRepos: allRepos.length,
    pagesFetched,
    truncatedByPageCap,
  };
}

export function sortRepositories(repos: GitHubRepo[], sortBy: SortOption): GitHubRepo[] {
  const copy = [...repos];

  if (sortBy === 'stars') {
    copy.sort((a, b) => {
      if (b.stargazers_count !== a.stargazers_count) {
        return b.stargazers_count - a.stargazers_count;
      }
      return Date.parse(b.pushed_at || b.updated_at) - Date.parse(a.pushed_at || a.updated_at);
    });
    return copy;
  }

  if (sortBy === 'updated') {
    copy.sort(
      (a, b) =>
        Date.parse(b.pushed_at || b.updated_at) - Date.parse(a.pushed_at || a.updated_at),
    );
    return copy;
  }

  copy.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  return copy;
}
