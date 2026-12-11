/* global __dirname, describe, it, expect */

const fs = require('fs');
const path = require('path');

const srcRoot = path.resolve(__dirname, '..');
const mobileRoot = path.resolve(srcRoot, '..');

function sourceFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(entryPath);
    return /\.(ts|tsx|js)$/.test(entry.name) ? [entryPath] : [];
  });
}

function importsIn(file) {
  const content = fs.readFileSync(file, 'utf8');
  return [...content.matchAll(/(?:from\s+|import\s*\()(['"])([^'"]+)\1/g)].map((match) => match[2]);
}

function resolveLocalImport(file, specifier) {
  const base = specifier.startsWith('@/')
    ? path.join(srcRoot, specifier.slice(2))
    : specifier.startsWith('.')
      ? path.resolve(path.dirname(file), specifier)
      : undefined;
  if (!base) return undefined;
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, path.join(base, 'index.ts'), path.join(base, 'index.tsx'), path.join(base, 'index.js')]) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return undefined;
}

function isArchitectureViolation(file, specifier) {
  const relativeFile = path.relative(mobileRoot, file).replaceAll(path.sep, '/');
  const target = resolveLocalImport(file, specifier);
  const relativeTarget = target ? path.relative(mobileRoot, target).replaceAll(path.sep, '/') : '';

  if (relativeFile.startsWith('src/design-system/') && (relativeTarget.startsWith('src/features/') || relativeTarget.startsWith('src/application/'))) return true;
  if (relativeFile.includes('/domain/') && (/^(react|react-native|expo(?:-|$))/.test(specifier) || relativeTarget.includes('/data/') || relativeTarget.startsWith('src/design-system/') || relativeTarget.startsWith('src/application/'))) return true;
  if (/^src\/features\/[^/]+\/application\//.test(relativeFile) && relativeTarget.includes('/data/')) return true;

  const sourceFeature = relativeFile.match(/^src\/features\/([^/]+)/)?.[1];
  const targetFeature = relativeTarget.match(/^src\/features\/([^/]+)/)?.[1];
  if (sourceFeature && targetFeature && sourceFeature !== targetFeature) return true;
  if (relativeFile.startsWith('app/') && /^@\/features\/.+\//.test(specifier)) return true;
  if (specifier.includes('apps/backend') || specifier.startsWith('@backend/')) return true;
  return false;
}

function findCycles(files) {
  const graph = new Map(files.map((file) => [file, importsIn(file).map((specifier) => resolveLocalImport(file, specifier)).filter(Boolean)]));
  const visiting = new Set();
  const visited = new Set();
  const cycles = [];

  function visit(file, stack) {
    if (visiting.has(file)) {
      cycles.push([...stack.slice(stack.indexOf(file)), file]);
      return;
    }
    if (visited.has(file)) return;
    visiting.add(file);
    for (const dependency of graph.get(file) || []) visit(dependency, [...stack, file]);
    visiting.delete(file);
    visited.add(file);
  }

  files.forEach((file) => visit(file, []));
  return cycles;
}

describe('mobile architecture boundaries', () => {
  const files = sourceFiles(srcRoot);

  it('accepts public feature entry points', () => {
    const route = path.join(mobileRoot, 'app/login.tsx');
    expect(isArchitectureViolation(route, '@/features/authentication')).toBe(false);
  });

  it('rejects private cross-feature and framework imports', () => {
    const featureFile = path.join(srcRoot, 'features/home/application/useHome.ts');
    const domainFile = path.join(srcRoot, 'features/home/domain/FutureRule.ts');
    expect(isArchitectureViolation(featureFile, '@/features/authentication/presentation/screens/LoginScreen')).toBe(true);
    expect(isArchitectureViolation(domainFile, 'react-native')).toBe(true);
  });

  it('finds no local import cycles in the mobile source graph', () => {
    expect(findCycles(files)).toEqual([]);
  });

  it('finds no current source violations', () => {
    const violations = files.flatMap((file) => importsIn(file).filter((specifier) => isArchitectureViolation(file, specifier)).map((specifier) => `${path.relative(mobileRoot, file)} -> ${specifier}`));
    expect(violations).toEqual([]);
  });
});
