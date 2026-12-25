const MAX_DIAGNOSTIC_CHARS = 6000;
const MAX_CONTEXT_CHARS = 120000;
const MAX_FILE_CHARS = 30000;

function getCommandOutput(resultOrError) {
  const result = resultOrError?.result || {};
  return [
    resultOrError?.stdout,
    resultOrError?.stderr,
    result.stdout,
    result.stderr,
    resultOrError?.message
  ].filter(Boolean).join('\n').trim();
}

function sanitizeDiagnostics(text, maxChars = MAX_DIAGNOSTIC_CHARS) {
  return String(text || '')
    .replaceAll('/home/user/', '')
    .replace(/\u001b\[[0-9;]*m/g, '')
    .slice(0, maxChars);
}

async function runTypecheck(e2bManager) {
  try {
    const result = await e2bManager.sandbox.commands.run(
      'cd /home/user && npx tsc --noEmit --pretty false',
      { timeoutMs: 30000 }
    );
    const output = getCommandOutput(result);
    return { failed: Boolean(output.match(/error TS\d+:/)), output };
  } catch (error) {
    return { failed: true, output: getCommandOutput(error) };
  }
}

const TEMPLATE_PLACEHOLDER_TEXT = 'Open up App.tsx to start working on your app!';

async function checkEntryPointHealth(e2bManager) {
  const filesApi = e2bManager?.sandbox?.files;
  if (!filesApi || typeof filesApi.read !== 'function') {
    return null;
  }

  try {
    const appContent = await filesApi.read('/home/user/App.tsx');
    if (!appContent || !appContent.trim()) {
      return 'App.tsx is empty. Generate a complete root App.tsx that renders the app navigator/screens.';
    }
    if (appContent.includes(TEMPLATE_PLACEHOLDER_TEXT)) {
      return `App.tsx still contains the default Expo template placeholder ("${TEMPLATE_PLACEHOLDER_TEXT}"). Generation appears incomplete — create any missing navigator/screen files and update App.tsx to render the generated app.`;
    }
    return null;
  } catch (err) {
    return `App.tsx is missing or unreadable (${err.message}). Generate a complete root App.tsx that renders the app.`;
  }
}

async function collectBuildDiagnostics(e2bManager, { clearBundleErrors = false } = {}) {
  if (clearBundleErrors && typeof e2bManager.clearBuildErrors === 'function') {
    e2bManager.clearBuildErrors();
  }

  const sections = [];
  const entryPointIssue = await checkEntryPointHealth(e2bManager);
  if (entryPointIssue) {
    sections.push(`[Entry Point Error]\n${entryPointIssue}`);
  }

  const bundleError = await e2bManager.checkForBundleErrors({
    waitMs: clearBundleErrors ? 2500 : 5000
  });
  if (bundleError) {
    sections.push(`[Bundling Error]\n${bundleError}`);
  }

  const typecheck = await runTypecheck(e2bManager);
  if (typecheck.failed) {
    sections.push(`[TypeScript Compilation Error]\n${typecheck.output || 'TypeScript exited with an error.'}`);
  }

  return sanitizeDiagnostics(sections.join('\n\n'));
}

function getReferencedPaths(diagnostics) {
  const paths = new Set();
  const matches = String(diagnostics || '').matchAll(/(?:^|[\s("'`])((?:\/home\/user\/)?[\w@./-]+\.(?:js|jsx|ts|tsx|json|css|html))(?=[:\s)"'`,]|$)/gim);
  for (const match of matches) {
    paths.add(match[1].replace(/^\/home\/user\//, ''));
  }
  return paths;
}

function buildProjectContext(files, diagnostics, {
  maxContextChars = MAX_CONTEXT_CHARS,
  maxFileChars = MAX_FILE_CHARS
} = {}) {
  const referencedPaths = getReferencedPaths(diagnostics);
  const rankedFiles = [...files]
    .filter(file => !file.error && file.content && file.size <= maxFileChars)
    .sort((a, b) => {
      const aPath = a.path.replace(/^\/home\/user\//, '');
      const bPath = b.path.replace(/^\/home\/user\//, '');
      const aPriority = referencedPaths.has(aPath) || referencedPaths.has(a.name) ? 1 : 0;
      const bPriority = referencedPaths.has(bPath) || referencedPaths.has(b.name) ? 1 : 0;
      return bPriority - aPriority || a.size - b.size;
    });

  let context = '';
  for (const file of rankedFiles) {
    const path = file.path.replace(/^\/home\/user\//, '');
    const extension = path.split('.').pop();
    const block = `File: ${path}\n\`\`\`${extension}\n${file.content}\n\`\`\`\n\n`;
    if (context.length + block.length > maxContextChars) continue;
    context += block;
  }
  return context;
}

function extractHealingDetails(responseText) {
  const intro = String(responseText || '')
    .split('<sagawalkArtifact', 1)[0]
    .replace(/[#*_`]/g, '')
    .trim()
    .split('\n')
    .find(Boolean);
  return (intro || 'Applied targeted compilation fixes').slice(0, 240);
}

module.exports = {
  TEMPLATE_PLACEHOLDER_TEXT,
  buildProjectContext,
  checkEntryPointHealth,
  collectBuildDiagnostics,
  extractHealingDetails,
  getCommandOutput,
  getReferencedPaths,
  runTypecheck,
  sanitizeDiagnostics
};
