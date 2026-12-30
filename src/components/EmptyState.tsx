import { ArrowUpRight, IdCard } from 'lucide-react';

const EXAMPLE_USERS = [
  { username: 'octocat', label: 'Classic GitHub profile' },
  { username: 'torvalds', label: 'Creator of Linux & Git' },
  { username: 'gaearon', label: 'Open-source maintainer' },
] as const;

interface EmptyStateProps {
  onSelectExample: (username: string) => void;
}

export function EmptyState({ onSelectExample }: EmptyStateProps) {
  return (
    <section className="empty-state" aria-labelledby="empty-heading">
      <div className="empty-header">
        <span className="empty-icon" aria-hidden="true">
          <IdCard size={22} strokeWidth={1.5} />
        </span>
        <div>
          <h2 id="empty-heading" className="empty-title">
            Pull up any developer&apos;s ID card
          </h2>
          <p className="empty-copy">
            Type a GitHub username above to view their public profile, top six
            original repositories, and primary language breakdown.
          </p>
        </div>
      </div>

      <div className="example-group">
        <p className="example-label" id="example-users-label">
          Try an example
        </p>
        <ul className="example-list" aria-labelledby="example-users-label">
          {EXAMPLE_USERS.map((example) => (
            <li key={example.username}>
              <button
                type="button"
                className="example-chip"
                onClick={() => onSelectExample(example.username)}
              >
                <span className="example-handle mono">@{example.username}</span>
                <span className="example-note">{example.label}</span>
                <ArrowUpRight
                  size={15}
                  strokeWidth={1.85}
                  className="example-arrow"
                  aria-hidden="true"
                />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
