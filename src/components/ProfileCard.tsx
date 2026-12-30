import { ArrowUpRight, Building2, Calendar, Link2, MapPin } from 'lucide-react';
import { formatCount, formatExactCount, formatMemberSince } from '../lib/format';
import type { GitHubUser } from '../types/github';

interface ProfileCardProps {
  user: GitHubUser;
}

function normalizeBlogUrl(blog: string | null): string | null {
  if (!blog) return null;
  const trimmed = blog.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function displayBlogHost(url: string): string {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname === '/' ? '' : parsed.pathname;
    return `${parsed.hostname.replace(/^www\./i, '')}${path}`;
  } catch {
    return url;
  }
}

export function ProfileCard({ user }: ProfileCardProps) {
  const displayName = user.name?.trim() || null;
  const bio = user.bio?.trim() || null;
  const company = user.company?.trim() || null;
  const location = user.location?.trim() || null;
  const blogUrl = normalizeBlogUrl(user.blog);
  const memberSince = formatMemberSince(user.created_at);

  const hasMeta = Boolean(company || location || blogUrl || memberSince);

  return (
    <aside className="profile-card" aria-label={`Developer profile for ${user.login}`}>
      <div className="profile-card-top">
        <span className="id-label">ID · {String(user.id).padStart(7, '0')}</span>
        <span className="id-badge">GitHub</span>
      </div>

      <div className="profile-identity">
        <img
          src={`${user.avatar_url}${user.avatar_url.includes('?') ? '&' : '?'}s=240`}
          alt={`${displayName ?? user.login}'s avatar`}
          width={96}
          height={96}
          className="profile-avatar"
          decoding="async"
        />

        <div className="profile-names">
          {displayName ? (
            <>
              <h2 className="profile-name">{displayName}</h2>
              <p className="profile-handle">@{user.login}</p>
            </>
          ) : (
            <h2 className="profile-name profile-handle-only">@{user.login}</h2>
          )}
        </div>
      </div>

      {bio && <p className="profile-bio">{bio}</p>}

      <dl className="profile-stats" aria-label="Account statistics">
        <div className="stat-cell">
          <dt className="stat-label">Followers</dt>
          <dd className="stat-value" title={formatExactCount(user.followers)}>
            {formatCount(user.followers)}
          </dd>
        </div>
        <div className="stat-cell">
          <dt className="stat-label">Following</dt>
          <dd className="stat-value" title={formatExactCount(user.following)}>
            {formatCount(user.following)}
          </dd>
        </div>
        <div className="stat-cell">
          <dt className="stat-label">Public repos</dt>
          <dd className="stat-value" title={formatExactCount(user.public_repos)}>
            {formatCount(user.public_repos)}
          </dd>
        </div>
      </dl>

      {hasMeta && (
        <ul className="profile-meta" aria-label="Profile details">
          {company && (
            <li className="meta-item">
              <Building2 size={15} strokeWidth={1.5} aria-hidden="true" />
              <span className="meta-text">{company}</span>
            </li>
          )}
          {location && (
            <li className="meta-item">
              <MapPin size={15} strokeWidth={1.5} aria-hidden="true" />
              <span className="meta-text">{location}</span>
            </li>
          )}
          {blogUrl && (
            <li className="meta-item">
              <Link2 size={15} strokeWidth={1.5} aria-hidden="true" />
              <a
                href={blogUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="meta-link"
              >
                {displayBlogHost(blogUrl)}
              </a>
            </li>
          )}
          {memberSince && (
            <li className="meta-item">
              <Calendar size={15} strokeWidth={1.5} aria-hidden="true" />
              <span className="meta-text">Joined {memberSince}</span>
            </li>
          )}
        </ul>
      )}

      <div className="profile-actions">
        <a
          href={user.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary profile-github-link"
        >
          <span>View on GitHub</span>
          <ArrowUpRight size={16} strokeWidth={1.85} aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}
