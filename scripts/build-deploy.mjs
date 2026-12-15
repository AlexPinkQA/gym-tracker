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

// Root index.html without ANY auto-redirects
const rootLandingHtml = `<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>⚡</text></svg>" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Alex Pink — Pet Projects</title>
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        background-color: #020617;
        color: #f8fafc;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 24px;
      }
      .card {
        background: #0f172a;
        border: 1px solid #1e293b;
        border-radius: 24px;
        max-width: 520px;
        width: 100%;
        padding: 32px;
        box-shadow: 0 20px 40px -15px rgba(0,0,0,0.5);
      }
      .badge {
        display: inline-block;
        background: rgba(16, 185, 129, 0.15);
        color: #10b981;
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        padding: 4px 10px;
        border-radius: 8px;
        margin-bottom: 12px;
        border: 1px solid rgba(16, 185, 129, 0.3);
      }
      h1 {
        font-size: 26px;
        font-weight: 800;
        margin-bottom: 8px;
        color: #ffffff;
      }
      p.subtitle {
        color: #94a3b8;
        font-size: 14px;
        line-height: 1.5;
        margin-bottom: 24px;
      }
      .project-item {
        display: block;
        text-decoration: none;
        background: #1e293b;
        border: 1px solid #334155;
        border-radius: 18px;
        padding: 20px;
        transition: all 0.2s ease;
      }
      .project-item:hover {
        background: #283548;
        border-color: #10b981;
        transform: translateY(-2px);
      }
      .project-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 8px;
      }
      .icon-box {
        font-size: 28px;
        line-height: 1;
      }
      .project-title {
        color: #ffffff;
        font-size: 18px;
        font-weight: 700;
      }
      .project-desc {
        color: #94a3b8;
        font-size: 13px;
        line-height: 1.4;
      }
      .btn {
        margin-top: 14px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: #10b981;
        font-size: 13px;
        font-weight: 700;
      }
      footer {
        margin-top: 24px;
        text-align: center;
        font-size: 12px;
        color: #64748b;
      }
    </style>
  </head>
  <body>
    <div class="card">
      <span class="badge">QA & Engineering</span>
      <h1>Alex Pink</h1>
      <p class="subtitle">Welcome to my personal GitHub Pages space. Below is the list of active web applications and pet projects:</p>

      <a href="./gym-tracker/" class="project-item">
        <div class="project-header">
          <div class="icon-box">🏋️‍♂️</div>
          <div>
            <div class="project-title">Gym Tracker A–E</div>
          </div>
        </div>
        <p class="project-desc">Workout tracking web app for 5-day cycle split (A–E) with exercise progress analytics, body measurements, and volume charts.</p>
        <div class="btn">
          Open Gym Tracker &rarr;
        </div>
      </a>

      <footer>
        github.com/AlexPinkQA &bull; 2026
      </footer>
    </div>
  </body>
</html>
`;

fs.writeFileSync(path.join(rootDir, 'index.html'), rootLandingHtml, 'utf8');
console.log('✅ Created root index.html (clean portal without auto-redirects)');
