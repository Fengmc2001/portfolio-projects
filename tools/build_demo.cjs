const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const output = path.join(root, 'dist', 'demo');
fs.mkdirSync(output, { recursive: true });
// Only the estimator and presentation files are needed. The source quiz stays separate.
for (const name of ['index.html', 'styles.css', 'posterior.js']) {
  fs.copyFileSync(path.join(root, 'site', name), path.join(output, name));
}
fs.copyFileSync(path.join(root, 'irt-adaptive-testing-demo/src/1_functions.js'), path.join(output, 'model.js'));
