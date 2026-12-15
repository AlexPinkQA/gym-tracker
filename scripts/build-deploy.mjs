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

// 1. Deploy to root (since the repository is now gym-tracker)
fs.copyFileSync(htmlFile, path.join(rootDir, 'index.html'));
const rootAssets = path.join(rootDir, 'assets');
if (fs.existsSync(rootAssets)) {
  fs.rmSync(rootAssets, { recursive: true, force: true });
}
fs.cpSync(path.join(distDir, 'assets'), rootAssets, { recursive: true });
console.log('✅ Deployed bundle to repository root (index.html & assets/)');

// 2. Also deploy to subfolders for backward-compatible routes
const targets = ['gym-tracker', 'gym tracker'];
targets.forEach((targetName) => {
  const targetDir = path.join(rootDir, targetName);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  fs.copyFileSync(htmlFile, path.join(targetDir, 'index.html'));

  const targetAssets = path.join(targetDir, 'assets');
  if (fs.existsSync(targetAssets)) {
    fs.rmSync(targetAssets, { recursive: true, force: true });
  }
  fs.cpSync(path.join(distDir, 'assets'), targetAssets, { recursive: true });

  console.log(`✅ Deployed bundle to: /${targetName}/`);
});
