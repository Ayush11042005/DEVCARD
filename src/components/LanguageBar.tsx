import { formatPercentage } from '../lib/format';
import type { LanguageStat } from '../types/github';

interface LanguageBarProps {
  languages: LanguageStat[];
  totalReposWithLanguage: number;
  totalNonForkRepos: number;
}

export function LanguageBar({
  languages,
  totalReposWithLanguage,
  totalNonForkRepos,
}: LanguageBarProps) {
  return (
    <section className="panel languages-panel" aria-labelledby="languages-heading">
      <div className="panel-header">
        <div>
          <h2 id="languages-heading" className="panel-title">
            Most used languages
          </h2>
          <p className="panel-subtitle">
            by repository count
            {totalNonForkRepos > 0 && (
              <>
                {' '}
                ·{' '}
                <span className="mono tabular">
                  {totalReposWithLanguage} / {totalNonForkRepos}
                </span>{' '}
                source {totalNonForkRepos === 1 ? 'repo' : 'repos'} tagged
              </>
            )}
          </p>
        </div>
      </div>

      {languages.length === 0 ? (
        <p className="section-empty">
          No primary languages were detected across this developer&apos;s non-fork
          repositories.
        </p>
      ) : (
        <>
          <div
            className="language-bar"
            role="img"
            aria-label={`Language breakdown by repository count: ${languages
              .map((lang) => `${lang.name} ${formatPercentage(lang.percentage)}`)
              .join(', ')}`}
          >
            {languages.map((lang) => (
              <span
                key={lang.name}
                className="language-segment"
                style={{
                  width: `${lang.percentage}%`,
                  backgroundColor: lang.color,
                }}
                title={`${lang.name}: ${lang.count} ${lang.count === 1 ? 'repo' : 'repos'} (${formatPercentage(lang.percentage)})`}
              />
            ))}
          </div>

          <ul className="language-legend" aria-label="Language percentages">
            {languages.map((lang) => (
              <li key={lang.name} className="legend-item">
                <span
                  className="legend-swatch"
                  style={{ backgroundColor: lang.color }}
                  aria-hidden="true"
                />
                <span className="legend-name">{lang.name}</span>
                <span className="legend-count">
                  {lang.count}
                </span>
                <span className="legend-pct">{formatPercentage(lang.percentage)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
