import path from 'node:path';

const EMOJI_RE = /\p{Extended_Pictographic}/u;

function normalizePath(filePath) {
  return filePath.replace(/\\/g, '/');
}

function getRelativeRepoPath(filename) {
  const norm = normalizePath(filename);
  const markers = ['/shared/src/', '/client/src/', '/server/src/'];
  for (const marker of markers) {
    const idx = norm.indexOf(marker);
    if (idx !== -1) {
      return norm.slice(idx + 1);
    }
  }
  return norm;
}

function resolveImportTarget(relFile, importSource) {
  if (!importSource.startsWith('.')) {
    return importSource;
  }
  const dir = path.posix.dirname(relFile);
  return path.posix.normalize(path.posix.join(dir, importSource));
}

function checkForbiddenImport(relFile, importSource) {
  const target = resolveImportTarget(relFile, importSource);

  if (relFile.startsWith('shared/src/')) {
    if (
      importSource === 'react' ||
      importSource === 'react-dom' ||
      importSource === 'socket.io' ||
      importSource === 'socket.io-client' ||
      importSource === 'express' ||
      importSource.startsWith('node:') ||
      target.startsWith('client/') ||
      target.startsWith('server/')
    ) {
      return `shared/src/** must remain pure (cannot import "${importSource}").`;
    }
  }

  if (relFile.startsWith('server/src/')) {
    if (target.startsWith('client/')) {
      return `server/** cannot import from client/** ("${importSource}").`;
    }
    if (relFile.startsWith('server/src/engine/')) {
      if (
        importSource === 'express' ||
        importSource === 'socket.io' ||
        target.startsWith('server/src/transport') ||
        target.startsWith('server/src/rooms')
      ) {
        return `server/src/engine/** must stay pure (cannot import "${importSource}").`;
      }
    }
    if (relFile.startsWith('server/src/bots/')) {
      if (importSource === 'express' || importSource === 'socket.io') {
        return `server/src/bots/** cannot import "${importSource}".`;
      }
    }
  }

  if (relFile.startsWith('client/src/')) {
    if (target.startsWith('server/')) {
      return `client/** cannot import from server/** ("${importSource}").`;
    }
    if (importSource === 'socket.io-client' && !relFile.startsWith('client/src/services/socket/')) {
      return `socket.io-client may only be imported inside client/src/services/socket/**.`;
    }
    if (relFile.startsWith('client/src/game/')) {
      if (target.startsWith('client/src/features/') || target.startsWith('client/src/pages/')) {
        return `client/src/game/** cannot import features or pages ("${importSource}").`;
      }
    }
    if (relFile.startsWith('client/src/audio/')) {
      if (importSource === 'react' || importSource === 'react-dom') {
        return `client/src/audio/** cannot import React ("${importSource}").`;
      }
    }
    if (relFile.startsWith('client/src/components/ui/')) {
      if (target.startsWith('client/src/stores/') || target.startsWith('client/src/features/')) {
        return `client/src/components/ui/** cannot import stores or features ("${importSource}").`;
      }
    }
    if (relFile.startsWith('client/src/services/socket/')) {
      if (target.startsWith('client/src/features/') || target.startsWith('client/src/pages/')) {
        return `client/src/services/socket/** cannot import features or pages ("${importSource}").`;
      }
    }
    const featureMatch = relFile.match(/^client\/src\/features\/([^/]+)\//);
    if (featureMatch) {
      const ownFeature = featureMatch[1];
      const targetFeatureMatch = target.match(/^client\/src\/features\/([^/]+)(?:\/|$)/);
      if (targetFeatureMatch && targetFeatureMatch[1] !== ownFeature) {
        return `Cross-feature import forbidden: "${ownFeature}" cannot import from "${targetFeatureMatch[1]}".`;
      }
    }
  }

  return null;
}

function getButtonTagName(openingEl) {
  if (openingEl.name.type === 'JSXIdentifier') {
    return openingEl.name.name;
  }
  return null;
}

function hasEmojiInNode(node) {
  if (!node || typeof node !== 'object') {
    return false;
  }
  if (node.type === 'JSXText' && EMOJI_RE.test(node.value)) {
    return true;
  }
  if (node.type === 'Literal' && typeof node.value === 'string' && EMOJI_RE.test(node.value)) {
    return true;
  }
  if (node.type === 'TemplateLiteral') {
    for (const quasi of node.quasis) {
      if (EMOJI_RE.test(quasi.value.raw)) {
        return true;
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      if (hasEmojiInNode(child)) {
        return true;
      }
    }
  }
  if (node.type === 'JSXExpressionContainer' && hasEmojiInNode(node.expression)) {
    return true;
  }
  return false;
}

export const kotPlugin = {
  meta: {
    name: 'eslint-plugin-kot',
    version: '1.0.0',
  },
  rules: {
    'layer-boundaries': {
      meta: {
        type: 'problem',
        docs: { description: 'Enforce unidirectional Kot! workspace layering boundaries' },
        schema: [],
      },
      create(context) {
        const relFile = getRelativeRepoPath(context.filename);
        return {
          ImportDeclaration(node) {
            const source = node.source?.value;
            if (typeof source !== 'string') {
              return;
            }
            const violation = checkForbiddenImport(relFile, source);
            if (violation) {
              context.report({ node, message: violation });
            }
          },
        };
      },
    },
    'no-emoji-in-buttons': {
      meta: {
        type: 'problem',
        docs: { description: 'Disallow Unicode emojis inside <button> or <Button> elements' },
        schema: [],
      },
      create(context) {
        return {
          JSXElement(node) {
            const tag = getButtonTagName(node.openingElement);
            if (tag !== 'button' && tag !== 'Button') {
              return;
            }
            for (const attr of node.openingElement.attributes) {
              if (
                attr.type === 'JSXAttribute' &&
                attr.value &&
                hasEmojiInNode(attr.value)
              ) {
                context.report({
                  node: attr,
                  message: 'Emojis are forbidden in button props. Use Lucide icons instead.',
                });
              }
            }
            for (const child of node.children) {
              if (hasEmojiInNode(child)) {
                context.report({
                  node: child,
                  message: 'Emojis are forbidden inside buttons. Use Lucide icons + text instead.',
                });
              }
            }
          },
        };
      },
    },
  },
};
