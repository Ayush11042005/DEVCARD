interface LoadingSkeletonProps {
  username: string;
}

export function LoadingSkeleton({ username }: LoadingSkeletonProps) {
  return (
    <div className="dashboard-grid" aria-busy="true">
      <p className="sr-only" role="status" aria-live="polite">
        Loading GitHub profile and repositories for {username}…
      </p>

      <div className="profile-card skeleton-card" aria-hidden="true">
        <div className="profile-card-top">
          <div className="skeleton-line sk-id" />
          <div className="skeleton-line sk-badge" />
        </div>

        <div className="profile-identity">
          <div className="skeleton-avatar" />
          <div className="profile-names sk-names">
            <div className="skeleton-line sk-name" />
            <div className="skeleton-line sk-handle" />
          </div>
        </div>

        <div className="sk-bio">
          <div className="skeleton-line sk-full" />
          <div className="skeleton-line sk-mid" />
        </div>

        <div className="profile-stats">
          <div className="stat-cell">
            <div className="skeleton-line sk-stat-label" />
            <div className="skeleton-line sk-stat-value" />
          </div>
          <div className="stat-cell">
            <div className="skeleton-line sk-stat-label" />
            <div className="skeleton-line sk-stat-value" />
          </div>
          <div className="stat-cell">
            <div className="skeleton-line sk-stat-label" />
            <div className="skeleton-line sk-stat-value" />
          </div>
        </div>

        <div className="profile-actions">
          <div className="skeleton-button" />
        </div>
      </div>

      <div className="dashboard-main" aria-hidden="true">
        <div className="panel skeleton-panel">
          <div className="skeleton-line sk-panel-title" />
          <div className="skeleton-line sk-panel-sub" />
          <div className="skeleton-bar" />
          <div className="sk-legend">
            <div className="skeleton-line sk-chip" />
            <div className="skeleton-line sk-chip" />
            <div className="skeleton-line sk-chip" />
            <div className="skeleton-line sk-chip" />
          </div>
        </div>

        <div className="panel skeleton-panel">
          <div className="sk-repo-header">
            <div>
              <div className="skeleton-line sk-panel-title" />
              <div className="skeleton-line sk-panel-sub" />
            </div>
            <div className="skeleton-line sk-sort" />
          </div>
          <div className="sk-repo-list">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="sk-repo-row">
                <div className="skeleton-line sk-rank" />
                <div className="sk-repo-body">
                  <div className="skeleton-line sk-repo-name" />
                  <div className="skeleton-line sk-full" />
                  <div className="skeleton-line sk-repo-meta" />
                </div>
                <div className="skeleton-line sk-stars" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
