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

// Remove any root index.html completely
const rootIndexHtml = path.join(rootDir, 'index.html');
if (fs.existsSync(rootIndexHtml)) {
  fs.unlinkSync(rootIndexHtml);
  console.log('🗑️ Removed root index.html completely');
}
