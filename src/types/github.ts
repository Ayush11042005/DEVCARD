export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
  name: string | null;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  followers: number;
  following: number;
  public_repos: number;
  created_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  fork: boolean;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  updated_at: string;
  pushed_at: string;
  archived: boolean;
}

export interface LanguageStat {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

export type SortOption = 'stars' | 'updated' | 'name';

export type DashboardErrorKind = 'not_found' | 'rate_limit' | 'network' | 'server';

export interface DashboardError {
  kind: DashboardErrorKind;
  username: string;
  message: string;
  status?: number;
  resetAt?: number; // Unix timestamp in milliseconds
  retryable: boolean;
}

export interface DashboardData {
  user: GitHubUser;
  repos: GitHubRepo[]; // All fetched non-fork repos (up to 300)
  totalFetchedRepos: number; // Including forks
  pagesFetched: number;
  truncatedByPageCap: boolean;
}

export interface RateLimitInfo {
  limit: number | null;
  remaining: number | null;
  resetAt: number | null; // ms
}
