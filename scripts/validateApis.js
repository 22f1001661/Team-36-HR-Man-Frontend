const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const parser = require('@babel/parser');

const apiFilePath = path.join(__dirname, '..', 'src', 'services', 'api.js');
const specFilePath = path.join(__dirname, '..', 'important', 'backend-api.yml');

function readOpenApiPaths() {
  const specContent = fs.readFileSync(specFilePath, 'utf8');
  const spec = yaml.load(specContent);
  const backendPaths = new Set();

  Object.entries(spec.paths || {}).forEach(([routePath, operations]) => {
    Object.keys(operations).forEach((verb) => {
      backendPaths.add(`${verb.toUpperCase()} ${routePath}`);
    });
  });

  return backendPaths;
}

function normalizeTemplateLiteral(templateLiteral) {
  const parts = [];
  templateLiteral.quasis.forEach((quasi, index) => {
    parts.push(quasi.value.cooked);
    if (templateLiteral.expressions[index]) {
      const expr = templateLiteral.expressions[index];
      if (expr.type === 'Identifier') {
        parts.push(`{${expr.name}}`);
      } else {
        parts.push('{param}');
      }
    }
  });
  return parts.join('');
}

function extractFrontEndRequests() {
  const code = fs.readFileSync(apiFilePath, 'utf8');
  const ast = parser.parse(code, {
    sourceType: 'module',
  });

  const frontEndPaths = new Map();

  function walk(node) {
    if (!node || typeof node !== 'object') return;

    if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && node.callee.name === 'request') {
      const [urlArg, optionsArg] = node.arguments;
      let routePath;
      if (urlArg && urlArg.type === 'StringLiteral') {
        routePath = urlArg.value;
      } else if (urlArg && urlArg.type === 'TemplateLiteral') {
        routePath = normalizeTemplateLiteral(urlArg);
      }

      let method = 'GET';
      if (optionsArg && optionsArg.type === 'ObjectExpression') {
        const methodProp = optionsArg.properties.find((prop) =>
          ((prop.key.type === 'Identifier' && prop.key.name === 'method') ||
            (prop.key.type === 'StringLiteral' && prop.key.value === 'method')) &&
          prop.value.type === 'StringLiteral'
        );
        if (methodProp) {
          method = methodProp.value.value.toUpperCase();
        }
      }

      if (routePath) {
        const key = `${method} ${routePath}`;
        if (!frontEndPaths.has(key)) {
          frontEndPaths.set(key, []);
        }
        frontEndPaths.get(key).push({ location: node.loc });
      }
    }

    Object.values(node).forEach((value) => {
      if (Array.isArray(value)) {
        value.forEach(walk);
      } else if (value && typeof value.type === 'string') {
        walk(value);
      }
    });
  }

  walk(ast.program);
  return frontEndPaths;
}

function main() {
  const backendPaths = readOpenApiPaths();
  const frontEndPaths = extractFrontEndRequests();

  const missingInBackend = [];
  frontEndPaths.forEach((_, key) => {
    if (!backendPaths.has(key)) {
      missingInBackend.push(key);
    }
  });

  const summary = {
    frontendEndpoints: frontEndPaths.size,
    backendEndpoints: backendPaths.size,
    matched: frontEndPaths.size - missingInBackend.length,
    missingInBackend,
  };

  console.log('API validation summary:');
  console.log(JSON.stringify(summary, null, 2));

  if (missingInBackend.length > 0) {
    console.log('\nFront-end endpoints missing from the OpenAPI spec:');
    missingInBackend.forEach((endpoint) => console.log(` - ${endpoint}`));
    process.exitCode = 1;
  }
}

main();
