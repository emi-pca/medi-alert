/* global __dirname, describe, it, expect */

const path = require('path');
const ts = require('typescript');

const mobileRoot = path.resolve(__dirname, '../..');
const backendRoot = path.resolve(mobileRoot, '../backend');
const tsconfigPath = path.join(mobileRoot, 'tsconfig.json');
const posix = (value) => value.replaceAll(path.sep, '/');
const relativeMobile = (value) => posix(path.relative(mobileRoot, value));

function createMobileProgram() {
  const config = ts.readConfigFile(tsconfigPath, ts.sys.readFile);
  if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'));
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, mobileRoot);
  return ts.createProgram({ rootNames: parsed.fileNames, options: parsed.options });
}

function staticImports(program) {
  const sourceFiles = program.getSourceFiles().filter((sourceFile) => {
    const relative = relativeMobile(sourceFile.fileName);
    return !relative.startsWith('node_modules/') && (relative.startsWith('app/') || relative.startsWith('src/'));
  });

  return sourceFiles.flatMap((sourceFile) => {
    const imports = [];
    function visit(node) {
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
        const moduleSpecifier = node.moduleSpecifier;
        if (moduleSpecifier && ts.isStringLiteral(moduleSpecifier)) {
          const resolved = ts.resolveModuleName(moduleSpecifier.text, sourceFile.fileName, program.getCompilerOptions(), ts.sys).resolvedModule;
          imports.push({
            source: sourceFile.fileName,
            specifier: moduleSpecifier.text,
            resolved: resolved && resolved.resolvedFileName,
            typeOnly: ts.isImportDeclaration(node) && Boolean(node.importClause?.isTypeOnly),
            kind: ts.isImportDeclaration(node) ? 'import' : 'export',
          });
        }
      }
      if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) && ts.isStringLiteral(node.argument.literal)) {
        const specifier = node.argument.literal.text;
        const resolved = ts.resolveModuleName(specifier, sourceFile.fileName, program.getCompilerOptions(), ts.sys).resolvedModule;
        imports.push({ source: sourceFile.fileName, specifier, resolved: resolved && resolved.resolvedFileName, typeOnly: true, kind: 'import-type' });
      }
      ts.forEachChild(node, visit);
    }
    ts.forEachChild(sourceFile, visit);
    return imports;
  });
}

function isWithin(root, candidate) {
  if (!candidate) return false;
  const relative = path.relative(root, path.resolve(candidate));
  return relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative);
}

function mobileResolvedPath(file) {
  if (!isWithin(mobileRoot, file)) return undefined;
  const relative = relativeMobile(file);
  return relative.startsWith('app/') || relative.startsWith('src/') ? relative : undefined;
}

function isPublicEntry(relativePath) {
  return /^src\/features\/[^/]+\/index\.(ts|tsx)$/.test(relativePath)
    || /^src\/application\/index\.(ts|tsx)$/.test(relativePath)
    || /^src\/design-system\/index\.(ts|tsx)$/.test(relativePath);
}

function isViolation({ source, specifier, resolved }) {
  const sourcePath = relativeMobile(source);
  const resolvedAbsolute = resolved && path.resolve(resolved);
  if (isWithin(backendRoot, resolvedAbsolute)) return true;
  const targetPath = mobileResolvedPath(resolvedAbsolute) || posix(specifier);
  const sourceFeature = sourcePath.match(/^src\/features\/([^/]+)/)?.[1];
  const targetFeature = targetPath.match(/^src\/features\/([^/]+)/)?.[1];
  const isCompositionRoot = sourcePath.startsWith('src/application/composition/');

  if (sourcePath.startsWith('src/design-system/') && (targetPath.startsWith('src/features/') || targetPath.startsWith('src/application/'))) return true;
  if (sourcePath.startsWith('src/core/') && (
    targetPath.startsWith('src/features/') || targetPath.startsWith('src/application/') || targetPath.startsWith('src/design-system/')
  )) return true;
  if (sourcePath.includes('/presentation/') && (targetPath.startsWith('src/core/http') || targetPath.startsWith('src/core/session'))) return true;
  if (sourcePath.includes('/domain/') && (
    /^(react|react-native|expo(?:-|$))/.test(specifier)
    || targetPath.startsWith('src/application/')
    || targetPath.startsWith('src/features/') && !targetPath.includes('/domain/')
    || targetPath.startsWith('src/design-system/')
    || /^(axios|fetch|@aws-sdk|AsyncStorage|SecureStore)/.test(specifier)
  )) return true;
  if (/^src\/features\/[^/]+\/application\//.test(sourcePath) && (
    targetPath.includes('/presentation/') || targetPath.includes('/data/')
  )) return true;
  if (sourceFeature && targetFeature && sourceFeature !== targetFeature && !isPublicEntry(targetPath)) return true;
  if (sourcePath.startsWith('app/') && targetPath.startsWith('src/features/') && !isPublicEntry(targetPath)) return true;
  if (sourcePath.startsWith('src/application/') && targetPath.includes('/data/') && !isCompositionRoot) return true;
  return false;
}

function graphFromImports(imports) {
  const graph = new Map();
  imports.forEach(({ source, resolved }) => {
    if (!resolved || !mobileResolvedPath(resolved)) return;
    if (!graph.has(source)) graph.set(source, []);
    graph.get(source).push(resolved);
  });
  return graph;
}

function findCycles(graph) {
  const visiting = new Set();
  const visited = new Set();
  const cycles = [];
  function visit(node, stack) {
    if (visiting.has(node)) {
      cycles.push([...stack.slice(stack.indexOf(node)), node]);
      return;
    }
    if (visited.has(node)) return;
    visiting.add(node);
    for (const dependency of graph.get(node) || []) visit(dependency, [...stack, node]);
    visiting.delete(node);
    visited.add(node);
  }
  for (const node of graph.keys()) visit(node, []);
  return cycles;
}

function fixtureImport(source, specifier, resolved) {
  return {
    source: path.join(mobileRoot, source),
    specifier,
    resolved: path.isAbsolute(resolved) ? resolved : path.join(mobileRoot, resolved),
  };
}

describe('mobile architecture boundaries', () => {
  const imports = staticImports(createMobileProgram());

  it('accepts public feature and application entry points', () => {
    expect(imports.some((item) => item.source.endsWith('app/(public)/login.tsx') && item.specifier === '@/features/authentication' && !isViolation(item))).toBe(true);
    expect(imports.some((item) => item.source.endsWith('app/(patient)/home.tsx') && item.specifier === '@/features/patient' && !isViolation(item))).toBe(true);
    expect(imports.some((item) => item.source.endsWith('app/(paramedic)/emergencies.tsx') && item.specifier === '@/features/paramedic' && !isViolation(item))).toBe(true);
    expect(imports.some((item) => item.source.endsWith('app/_layout.tsx') && item.specifier === '@/application' && !isViolation(item))).toBe(true);
  });

  it('rejects private feature imports, relative application violations and backend imports', () => {
    expect(isViolation(fixtureImport('app/(public)/login.tsx', '@/features/authentication/presentation/screens/LoginScreen', 'src/features/authentication/presentation/screens/LoginScreen.tsx'))).toBe(true);
    expect(isViolation(fixtureImport('app/(public)/login.tsx', '../src/features/authentication/presentation/screens/LoginScreen', 'src/features/authentication/presentation/screens/LoginScreen.tsx'))).toBe(true);
    expect(isViolation(fixtureImport('src/features/patient/application/usePatientHome.ts', '../../presentation/models/PatientHomeModels', 'src/features/patient/presentation/models/PatientHomeModels.ts'))).toBe(true);
    expect(isViolation(fixtureImport('src/features/patient/application/usePatientHome.ts', '@/features/patient/data/medicalProfileStaticRepository', 'src/features/patient/data/medicalProfileStaticRepository.ts'))).toBe(true);
    expect(isViolation(fixtureImport('src/features/patient/presentation/screens/PatientHomeScreen.tsx', '../../backend/src/main.ts', path.join(backendRoot, 'src/main.ts')))).toBe(true);
    expect(isViolation(fixtureImport('src/features/patient/presentation/screens/PatientHomeScreen.tsx', '@backend/src/main.ts', path.join(backendRoot, 'src/main.ts')))).toBe(true);
  });

  it('allows local imports and rejects only the real backend directory', () => {
    expect(isViolation(fixtureImport('src/features/patient/presentation/screens/PatientHomeScreen.tsx', '../../application/ports/LocationRepository', 'src/features/patient/application/ports/LocationRepository.ts'))).toBe(false);
    expect(isViolation(fixtureImport('src/features/patient/presentation/screens/PatientHomeScreen.tsx', '../../backendish/src/main.ts', path.join(mobileRoot, '../backendish/src/main.ts')))).toBe(false);
  });

  it('keeps core independent and the HTTP client and session storage out of presentation', () => {
    expect(isViolation(fixtureImport('src/core/http/createHttpClient.ts', '@/features/authentication', 'src/features/authentication/index.ts'))).toBe(true);
    expect(isViolation(fixtureImport('src/core/http/createHttpClient.ts', '@/application', 'src/application/index.ts'))).toBe(true);
    expect(isViolation(fixtureImport('src/core/http/createHttpClient.ts', '@/design-system', 'src/design-system/index.ts'))).toBe(true);
    expect(isViolation(fixtureImport('src/features/authentication/presentation/screens/LoginScreen.tsx', '@/core/http', 'src/core/http/index.ts'))).toBe(true);
    expect(isViolation(fixtureImport('src/features/authentication/presentation/screens/LoginScreen.tsx', '@/core/session', 'src/core/session/index.ts'))).toBe(true);
    expect(isViolation(fixtureImport('src/core/session/secureSessionStorage.ts', '@/features/authentication', 'src/features/authentication/index.ts'))).toBe(true);
    expect(isViolation(fixtureImport('src/features/authentication/application/createSessionManager.ts', '@/core/session', 'src/core/session/index.ts'))).toBe(false);
    expect(isViolation(fixtureImport('src/features/authentication/data/authStaticRepository.ts', '@/core/http', 'src/core/http/index.ts'))).toBe(false);
    expect(isViolation(fixtureImport('src/application/composition/mobileDependencies.ts', '@/core/http', 'src/core/http/index.ts'))).toBe(false);
  });

  it('allows the explicit composition-root exception', () => {
    expect(isViolation(fixtureImport('src/application/composition/mobileDependencies.ts', '@/features/patient/data/medicalProfileStaticRepository', 'src/features/patient/data/medicalProfileStaticRepository.ts'))).toBe(false);
  });

  it('detects direct, indirect and index-mediated cycles', () => {
    const direct = new Map([['a.ts', ['b.ts']], ['b.ts', ['a.ts']]]);
    const indirect = new Map([['a.ts', ['b.ts']], ['b.ts', ['c.ts']], ['c.ts', ['a.ts']]]);
    const throughIndex = new Map([['a.ts', ['index.ts']], ['index.ts', ['b.ts']], ['b.ts', ['a.ts']]]);
    expect(findCycles(direct)).not.toEqual([]);
    expect(findCycles(indirect)).not.toEqual([]);
    expect(findCycles(throughIndex)).not.toEqual([]);
  });

  it('finds no violations or cycles in the current app/src graph', () => {
    const violations = imports.filter(isViolation).map(({ source, specifier }) => `${relativeMobile(source)} -> ${specifier}`);
    expect(violations).toEqual([]);
    expect(findCycles(graphFromImports(imports))).toEqual([]);
  });
});
