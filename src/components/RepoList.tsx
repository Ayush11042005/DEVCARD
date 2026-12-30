import { ArrowUpRight, Star } from 'lucide-react';
import { formatCount, formatExactCount, formatUpdatedDate } from '../lib/format';
import { getLanguageColor } from '../lib/languages';
import type { GitHubRepo, SortOption } from '../types/github';
import { SortDropdown } from './SortDropdown';

interface RepoListProps {
  repos: GitHubRepo[];
  totalNonForkRepos: number;
  totalFetchedRepos: number;
  truncatedByPageCap: boolean;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
}

export function RepoList({
  repos,
  totalNonForkRepos,
  totalFetchedRepos,
  truncatedByPageCap,
  sortBy,
  onSortChange,
}: RepoListProps) {
  const visibleRepos = repos.slice(0, 6);

  return (
    <section className="panel repos-panel" aria-labelledby="repos-heading">
      <div className="panel-header repos-header">
        <div className="panel-heading-group">
          <h2 id="repos-heading" className="panel-title">
            Top repositories
          </h2>
          <p className="panel-subtitle">
            {totalNonForkRepos === 0
              ? 'Forks excluded'
              : `Showing ${visibleRepos.length} of ${totalNonForkRepos} non-fork ${
                  totalNonForkRepos === 1 ? 'repo' : 'repos'
                }`}
            {truncatedByPageCap
              ? ` (sampled from latest ${totalFetchedRepos})`
              : ''}
          </p>
        </div>

        {totalNonForkRepos > 0 && (
          <SortDropdown value={sortBy} onChange={onSortChange} />
        )}
      </div>

      {visibleRepos.length === 0 ? (
        <p className="section-empty">
          No original public repositories found. This account may have only forked
          repositories or no public repositories yet.
        </p>
      ) : (
        <ol className="repo-list" aria-label="Ranked repositories">
          {visibleRepos.map((repo, index) => {
            const rank = String(index + 1).padStart(2, '0');
            const updatedLabel = formatUpdatedDate(repo.pushed_at || repo.updated_at);
            const starsActive = sortBy === 'stars';

            return (
              <li key={repo.id} className="repo-row">
                <span className="repo-rank" aria-hidden="true">
                  {rank}
                </span>

                <div className="repo-content">
                  <div className="repo-title-line">
                    <a
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="repo-link"
                    >
                      <span className="repo-name">{repo.name}</span>
                      <ArrowUpRight
                        size={15}
                        strokeWidth={1.85}
                        className="repo-external-icon"
                        aria-hidden="true"
                      />
                    </a>
                    {repo.archived && <span className="repo-flag">Archived</span>}
                  </div>

                  {repo.description ? (
                    <p className="repo-description">{repo.description}</p>
                  ) : (
                    <p className="repo-description is-muted">No description provided.</p>
                  )}

                  <div className="repo-meta">
                    {repo.language && (
                      <span className="repo-language">
                        <span
                          className="legend-swatch"
                          style={{ backgroundColor: getLanguageColor(repo.language, index) }}
                          aria-hidden="true"
                        />
                        <span>{repo.language}</span>
                      </span>
                    )}
                    {updatedLabel && (
                      <span className="repo-updated">Updated {updatedLabel}</span>
                    )}
                  </div>
                </div>

                <div
                  className={`repo-stars${starsActive ? ' is-primary-sort' : ''}`}
                  title={`${formatExactCount(repo.stargazers_count)} stars`}
                  aria-label={`${formatExactCount(repo.stargazers_count)} stars`}
                >
                  <Star
                    size={15}
                    strokeWidth={starsActive ? 2.15 : 1.5}
                    fill={starsActive ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                  <span className="mono tabular">{formatCount(repo.stargazers_count)}</span>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
