import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const rootDir = process.cwd();

console.log('🏗️ Building Vite project...');
execSync('npx vite build', { stdio: 'inherit' });

const distDir = path.join(rootDir, 'dist');
const htmlFile = fs.existsSync(path.join(distDir, 'index.dev.html'))
  ? path.join(distDir, 'index.dev.html')
  : path.join(distDir, 'index.html');

const targets = ['gym-tracker', 'gym tracker'];

targets.forEach((targetName) => {
  const targetDir = path.join(rootDir, targetName);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  // Copy index.html
  fs.copyFileSync(htmlFile, path.join(targetDir, 'index.html'));

  // Copy assets
  const targetAssets = path.join(targetDir, 'assets');
  if (fs.existsSync(targetAssets)) {
    fs.rmSync(targetAssets, { recursive: true, force: true });
  }
  fs.cpSync(path.join(distDir, 'assets'), targetAssets, { recursive: true });

  console.log(`✅ Deployed bundle to: /${targetName}/`);
});

// Create root index.html redirecting to ./gym-tracker/
const rootRedirectHtml = `<!doctype html>
<html lang="uk" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="refresh" content="0; url=./gym-tracker/" />
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🏋️‍♂️</text></svg>" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Gym Tracker — Перенаправлення</title>
    <script>
      window.location.replace("./gym-tracker/");
    </script>
  </head>
  <body style="background-color: #020617; color: #94a3b8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0;">
    <div style="text-align: center; padding: 20px;">
      <div style="font-size: 48px; margin-bottom: 12px;">🏋️‍♂️</div>
      <h1 style="color: #ffffff; font-size: 20px; font-weight: 700; margin: 0 0 8px 0;">Gym Tracker</h1>
      <p style="font-size: 14px; margin: 0 0 16px 0;">Перенаправлення на сторінку програми тренувань...</p>
      <a href="./gym-tracker/" style="color: #10b981; font-size: 14px; text-decoration: none; font-weight: 600; border: 1px solid #10b981; padding: 8px 16px; rounded: 12px; display: inline-block;">Перейти вручну &rarr;</a>
    </div>
  </body>
</html>
`;

fs.writeFileSync(path.join(rootDir, 'index.html'), rootRedirectHtml, 'utf8');
console.log('✅ Created root redirect index.html');
