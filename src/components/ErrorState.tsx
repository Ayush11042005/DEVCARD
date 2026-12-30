import {
  Clock,
  RotateCw,
  ServerCrash,
  UserX,
  WifiOff,
} from 'lucide-react';
import { formatResetTime } from '../lib/format';
import type { DashboardError } from '../types/github';

interface ErrorStateProps {
  error: DashboardError;
  onRetry: () => void;
  onFocusSearch: () => void;
}

export function ErrorState({ error, onRetry, onFocusSearch }: ErrorStateProps) {
  let heading = 'Something went wrong';
  let Icon = ServerCrash;
  let accentClass = 'is-error';
  let detail = error.message;

  if (error.kind === 'not_found') {
    heading = 'Developer not found';
    Icon = UserX;
    detail = `We could not find a GitHub account named @${error.username}. Check the spelling or try another username.`;
  } else if (error.kind === 'rate_limit') {
    heading = 'Rate limit reached';
    Icon = Clock;
    accentClass = 'is-warn';
    const resetText = formatResetTime(error.resetAt);
    detail = `GitHub has temporarily paused requests for this connection. Requests reset ${resetText}.`;
  } else if (error.kind === 'network') {
    heading = 'Connection interrupted';
    Icon = WifiOff;
    detail = error.message;
  } else if (error.kind === 'server') {
    heading = error.status ? `Server error (${error.status})` : 'Server error';
    Icon = ServerCrash;
    detail = error.message;
  }

  return (
    <section
      className={`error-state ${accentClass}`}
      role="alert"
      aria-labelledby="error-state-heading"
    >
      <div className="error-icon-wrap" aria-hidden="true">
        <Icon size={20} strokeWidth={1.85} />
      </div>

      <div className="error-body">
        <h2 id="error-state-heading" className="error-title">
          {heading}
        </h2>
        <p className="error-message">{detail}</p>

        <div className="error-actions">
          {error.retryable && (
            <button type="button" className="btn-primary" onClick={onRetry}>
              <RotateCw size={16} strokeWidth={2.15} aria-hidden="true" />
              <span>Retry</span>
            </button>
          )}
          <button
            type="button"
            className="btn-secondary"
            onClick={onFocusSearch}
          >
            <span>Try another username</span>
          </button>
        </div>
      </div>
    </section>
  );
}
