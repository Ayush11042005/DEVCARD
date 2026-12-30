const GITHUB_API_BASE = 'https://api.github.com';
const USERNAME_PATTERN = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const ALLOWED_PARAMS_USER = new Set(['type', 'username']);
const ALLOWED_PARAMS_REPOS = new Set(['type', 'username', 'page', 'per_page']);
const RATE_LIMIT_HEADERS = [
  'x-ratelimit-limit',
  'x-ratelimit-remaining',
  'x-ratelimit-reset',
  'x-ratelimit-used',
  'retry-after',
] as const;

function readGitHubToken(): string {
  const globalWithEnv = globalThis as {
    Netlify?: { env?: { get?: (key: string) => string | undefined } };
    process?: { env?: Record<string, string | undefined> };
  };

  const netlifyToken = globalWithEnv.Netlify?.env?.get?.('GITHUB_TOKEN');
  if (typeof netlifyToken === 'string' && netlifyToken.trim().length > 0) {
    return netlifyToken.trim();
  }

  const processToken = globalWithEnv.process?.env?.GITHUB_TOKEN;
  if (typeof processToken === 'string' && processToken.trim().length > 0) {
    return processToken.trim();
  }

  return '';
}

function jsonResponse(
  body: string,
  status: number,
  extraHeaders: Record<string, string> = {},
): Response {
  const headers = new Headers({
    'content-type': 'application/json; charset=utf-8',
    'x-content-type-options': 'nosniff',
    'cache-control': 'no-store',
  });

  for (const [key, value] of Object.entries(extraHeaders)) {
    headers.set(key, value);
  }

  return new Response(body, { status, headers });
}

function errorResponse(status: number, message: string): Response {
  return jsonResponse(JSON.stringify({ message }), status);
}

function parsePositiveInt(
  raw: string | null,
  fallback: number,
  min: number,
  max: number,
): number | null {
  if (raw === null) return fallback;
  if (!/^\d+$/.test(raw)) return null;
  const value = Number.parseInt(raw, 10);
  if (!Number.isInteger(value) || value < min || value > max) return null;
  return value;
}

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'GET') {
    return jsonResponse(
      JSON.stringify({ message: 'Method not allowed. Only GET is supported.' }),
      405,
      { allow: 'GET' },
    );
  }

  let url: URL;
  try {
    url = new URL(req.url);
  } catch {
    return errorResponse(400, 'Invalid request URL.');
  }

  const params = url.searchParams;
  const lookupType = params.get('type');
  if (lookupType !== 'user' && lookupType !== 'repos') {
    return errorResponse(
      400,
      'Invalid lookup type. Allowed values are "user" and "repos".',
    );
  }

  const allowedParams = lookupType === 'user' ? ALLOWED_PARAMS_USER : ALLOWED_PARAMS_REPOS;
  for (const key of params.keys()) {
    if (!allowedParams.has(key)) {
      return errorResponse(400, `Unexpected query parameter "${key}".`);
    }
  }

  const rawUsername = (params.get('username') ?? '').trim().replace(/^@+/, '');
  if (!USERNAME_PATTERN.test(rawUsername)) {
    return errorResponse(
      400,
      'Invalid GitHub username. Use 1 to 39 letters, numbers, or single hyphens.',
    );
  }

  let upstreamUrl: string;
  if (lookupType === 'user') {
    upstreamUrl = `${GITHUB_API_BASE}/users/${encodeURIComponent(rawUsername)}`;
  } else {
    const page = parsePositiveInt(params.get('page'), 1, 1, 3);
    if (page === null) {
      return errorResponse(400, 'Invalid "page" parameter. Allowed values are 1 to 3.');
    }

    const perPage = parsePositiveInt(params.get('per_page'), 100, 1, 100);
    if (perPage === null) {
      return errorResponse(
        400,
        'Invalid "per_page" parameter. Allowed values are 1 to 100.',
      );
    }

    const query = new URLSearchParams({
      per_page: String(perPage),
      page: String(page),
      type: 'owner',
      sort: 'updated',
    });
    upstreamUrl = `${GITHUB_API_BASE}/users/${encodeURIComponent(rawUsername)}/repos?${query.toString()}`;
  }

  const upstreamHeaders: Record<string, string> = {
    accept: 'application/vnd.github+json',
    'user-agent': 'devcard-github-dashboard',
    'x-github-api-version': '2022-11-28',
  };

  const token = readGitHubToken();
  if (token) {
    upstreamHeaders.authorization = `Bearer ${token}`;
  }

  let upstreamRes: Response;
  try {
    upstreamRes = await fetch(upstreamUrl, {
      method: 'GET',
      headers: upstreamHeaders,
      signal: req.signal,
    });
  } catch {
    return errorResponse(502, 'Could not reach the GitHub API.');
  }

  const responseHeaders: Record<string, string> = {};
  for (const headerName of RATE_LIMIT_HEADERS) {
    const value = upstreamRes.headers.get(headerName);
    if (value !== null) {
      responseHeaders[headerName] = value;
    }
  }

  if (upstreamRes.ok) {
    responseHeaders['cache-control'] =
      'public, max-age=180, s-maxage=300, stale-while-revalidate=60';
    responseHeaders['netlify-cdn-cache-control'] =
      'public, max-age=300, stale-while-revalidate=60';
    responseHeaders['vary'] = 'Accept-Encoding';
  } else {
    responseHeaders['cache-control'] = 'no-store';
  }

  const contentType = upstreamRes.headers.get('content-type') ?? '';
  let body: string;
  try {
    body = await upstreamRes.text();
  } catch {
    return errorResponse(502, 'Failed to read response from the GitHub API.');
  }

  if (!contentType.includes('application/json')) {
    return errorResponse(
      upstreamRes.status >= 400 ? upstreamRes.status : 502,
      'Unexpected response format from the GitHub API.',
    );
  }

  return jsonResponse(body, upstreamRes.status, responseHeaders);
};
