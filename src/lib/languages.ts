import type { GitHubRepo, LanguageStat } from '../types/github';

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#5B9BE6',
  JavaScript: '#D4B45A',
  Python: '#6AA4CC',
  Rust: '#C98A68',
  Go: '#5FB3B8',
  C: '#7F8FA8',
  'C++': '#C47E96',
  'C#': '#8DA86B',
  Java: '#C88D57',
  Kotlin: '#8C8BD6',
  Swift: '#D67C64',
  Ruby: '#C46874',
  PHP: '#838BB8',
  HTML: '#CC7E62',
  CSS: '#7A8DC9',
  SCSS: '#B87EA1',
  Shell: '#74AD86',
  Vue: '#5BA886',
  Svelte: '#CC7A5E',
  Dart: '#57A4C4',
  Elixir: '#967BB8',
  Haskell: '#847BAE',
  Scala: '#B96B70',
  Lua: '#6A83C4',
  R: '#6B99C4',
  Zig: '#C9A25B',
  Nix: '#75A3C4',
  Dockerfile: '#6590B3',
  Makefile: '#8D9BB0',
  'Jupyter Notebook': '#C48A5A',
};

const FALLBACK_COLORS = [
  '#739CC9',
  '#8C99B8',
  '#6BA89D',
  '#B09A73',
  '#9683B3',
  '#A67E8A',
];

const OTHER_COLOR = '#6E7D9B';

export function getLanguageColor(language: string, index = 0): string {
  return LANGUAGE_COLORS[language] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

export function computeLanguageStats(repos: GitHubRepo[], maxVisible = 6): LanguageStat[] {
  const counts = new Map<string, number>();

  for (const repo of repos) {
    if (repo.fork) continue;
    if (!repo.language) continue;
    counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
  }

  const total = Array.from(counts.values()).reduce((sum, count) => sum + count, 0);
  if (total === 0) return [];

  const sorted = Array.from(counts.entries()).sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return a[0].localeCompare(b[0]);
  });

  if (sorted.length <= maxVisible) {
    return sorted.map(([name, count], index) => ({
      name,
      count,
      percentage: (count / total) * 100,
      color: getLanguageColor(name, index),
    }));
  }

  const top = sorted.slice(0, maxVisible - 1);
  const rest = sorted.slice(maxVisible - 1);
  const otherCount = rest.reduce((sum, [, count]) => sum + count, 0);

  const stats: LanguageStat[] = top.map(([name, count], index) => ({
    name,
    count,
    percentage: (count / total) * 100,
    color: getLanguageColor(name, index),
  }));

  stats.push({
    name: 'Other',
    count: otherCount,
    percentage: (otherCount / total) * 100,
    color: OTHER_COLOR,
  });

  return stats;
}
