import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { validateGitHubUsername } from '../lib/validation';

interface SearchFormProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (username: string) => void;
  isLoading: boolean;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

export function SearchForm({
  value,
  onChange,
  onSubmit,
  isLoading,
  inputRef: externalRef,
}: SearchFormProps) {
  const internalRef = useRef<HTMLInputElement>(null);
  const inputRef = externalRef ?? internalRef;
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (validationError && value.trim().length === 0) {
      return;
    }
    if (validationError) {
      const check = validateGitHubUsername(value);
      if (check.valid) {
        setValidationError(null);
      }
    }
  }, [value, validationError]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    const result = validateGitHubUsername(value);
    if (!result.valid) {
      setValidationError(result.error);
      inputRef.current?.focus();
      return;
    }

    setValidationError(null);
    onChange(result.username);
    onSubmit(result.username);
  }

  function handleClear() {
    onChange('');
    setValidationError(null);
    inputRef.current?.focus();
  }

  const errorId = 'username-search-error';
  const hintId = 'username-search-hint';

  return (
    <form
      className="search-form"
      onSubmit={handleSubmit}
      noValidate
      role="search"
      aria-label="Search GitHub developer"
    >
      <label htmlFor="github-username-input" className="sr-only">
        GitHub username
      </label>

      <div className={`search-shell${validationError ? ' is-invalid' : ''}`}>
        <div className="search-field">
          <Search
            className="search-icon"
            size={18}
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id="github-username-input"
            name="username"
            type="text"
            className="search-input"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="GitHub username (e.g. octocat)"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
            aria-invalid={validationError ? true : undefined}
            aria-describedby={validationError ? `${errorId} ${hintId}` : hintId}
          />
          {value.length > 0 && !isLoading && (
            <button
              type="button"
              className="search-clear"
              onClick={handleClear}
              aria-label="Clear username"
            >
              <X size={16} strokeWidth={1.85} aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="btn-primary search-submit"
          disabled={isLoading}
          aria-busy={isLoading}
        >
          <span>{isLoading ? 'Loading…' : 'Inspect'}</span>
          {!isLoading && (
            <ArrowRight size={16} strokeWidth={2.15} aria-hidden="true" />
          )}
        </button>
      </div>

      <p id={hintId} className="sr-only">
        Spaces are trimmed and a leading @ symbol is accepted.
      </p>

      {validationError && (
        <p id={errorId} className="search-error" role="alert">
          {validationError}
        </p>
      )}
    </form>
  );
}
