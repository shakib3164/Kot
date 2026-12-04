import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const errors = [];

function readText(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    errors.push(`Missing required file: ${relPath}`);
    return null;
  }
  return fs.readFileSync(full, 'utf8');
}

function checkAgentsLength() {
  const agents = readText('AGENTS.md');
  if (agents !== null && agents.length >= 12000) {
    errors.push(`AGENTS.md is ${agents.length} chars (must be < 12,000).`);
  }
}

function checkPlanAndLearners() {
  const plan = readText('docs/IMPLEMENTATION_PLAN.md');
  if (!plan) {
    return;
  }

  const rowRegex =
    /^\|\s*`([A-Z]+-\d+)`\s*\|\s*\d+\s*\|\s*`([^`]+)`\s*\|\s*\[`([^`]+)`\]\([^)]+\)\s*\|[^|]*\|[^|]*\|\s*`(\[.\])`\s*\|/gm;

  const activitySection = plan.split('## Activity Log')[1] ?? '';

  for (const match of plan.matchAll(rowRegex)) {
    const [, id, domain, filename, status] = match;
    const planRel = `docs/plan/${domain}/${filename}`;
    const planFile = readText(planRel);

    if (planFile !== null) {
      const statusMatch = planFile.match(/- \*\*Status:\*\*\s*`(\[.\])`/);
      if (!statusMatch || statusMatch[1] !== status) {
        errors.push(
          `Status mismatch for ${id}: IMPLEMENTATION_PLAN has ${status}, ${planRel} has ${statusMatch ? statusMatch[1] : 'missing'}.`,
        );
      }
    }

    if (status === '[x]') {
      if (!activitySection.includes(`\`${id}\``)) {
        errors.push(`Completed chunk ${id} is missing from Activity Log in docs/IMPLEMENTATION_PLAN.md.`);
      }
      const learnerRel = `docs/learn/${filename}`;
      const learnerText = readText(learnerRel);
      if (learnerText !== null) {
        for (const heading of ['## 1.', '## 2.', '## 3.', '## 4.', '## 5.']) {
          if (!learnerText.includes(heading)) {
            errors.push(`Learner note ${learnerRel} is missing section "${heading}".`);
          }
        }
      }
    }
  }
}

function checkNetworkProtocolSync() {
  const eventsRel = 'shared/src/events.ts';
  const fullEvents = path.join(ROOT, eventsRel);
  if (!fs.existsSync(fullEvents)) {
    return;
  }
  const eventsSrc = fs.readFileSync(fullEvents, 'utf8');
  const protocolDoc = readText('docs/NETWORK_PROTOCOL.md');
  if (!protocolDoc) {
    return;
  }

  const eventNameRegex = /['"]([a-z]+:[a-zA-Z0-9]+)['"]\s*:/g;
  for (const match of eventsSrc.matchAll(eventNameRegex)) {
    const eventName = match[1];
    if (!protocolDoc.includes(`\`${eventName}\``)) {
      errors.push(`Socket.IO event "${eventName}" in ${eventsRel} is undocumented in docs/NETWORK_PROTOCOL.md.`);
    }
  }
}

function checkDependencyLock() {
  const archDoc = readText('docs/ARCHITECTURE.md');
  if (!archDoc) {
    return;
  }
  const pkgPaths = [
    'package.json',
    'shared/package.json',
    'client/package.json',
    'server/package.json',
  ];

  for (const rel of pkgPaths) {
    const raw = readText(rel);
    if (!raw) {
      continue;
    }
    const pkg = JSON.parse(raw);
    const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
    for (const depName of Object.keys(deps)) {
      if (depName.startsWith('@kot/')) {
        continue;
      }
      if (!archDoc.includes(`\`${depName}\``)) {
        errors.push(
          `Unlisted dependency "${depName}" in ${rel}. Log it in docs/DECISIONS.md and docs/ARCHITECTURE.md first.`,
        );
      }
    }
  }
}

checkAgentsLength();
checkPlanAndLearners();
checkNetworkProtocolSync();
checkDependencyLock();

if (errors.length > 0) {
  console.error('check-docs failed:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log('check-docs passed: AGENTS.md, plan sync, learner notes, protocol sync, and dependency lock OK.');
