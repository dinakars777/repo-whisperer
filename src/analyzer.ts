import fs from 'fs';
import path from 'path';
import { globSync } from 'glob';

export interface RepoDNA {
  frameworks: string[];
  styling: string[];
  testing: string[];
  isTypeScript: boolean;
  packageManager: string;
  hasSrc: boolean;
  hasAppRouter: boolean; // Next.js specific
  hasPagesRouter: boolean;
  monorepo: boolean;
}

export function analyzeRepo(cwd: string): RepoDNA {
  const dna: RepoDNA = {
    frameworks: [],
    styling: [],
    testing: [],
    isTypeScript: false,
    packageManager: 'npm',
    hasSrc: false,
    hasAppRouter: false,
    hasPagesRouter: false,
    monorepo: false,
  };

  // 1. Detect Package Manager
  if (fs.existsSync(path.join(cwd, 'pnpm-lock.yaml'))) dna.packageManager = 'pnpm';
  else if (fs.existsSync(path.join(cwd, 'yarn.lock'))) dna.packageManager = 'yarn';

  // 2. Analyze Package JSON
  const pkgPath = path.join(cwd, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
      const deps = { ...pkg.dependencies, ...pkg.devDependencies };

      if (deps['react']) dna.frameworks.push('React');
      if (deps['next']) dna.frameworks.push('Next.js');
      if (deps['vue']) dna.frameworks.push('Vue');
      if (deps['svelte']) dna.frameworks.push('Svelte');
      if (deps['express']) dna.frameworks.push('Express');
      if (deps['nestjs']) dna.frameworks.push('NestJS');
      
      if (deps['tailwindcss']) dna.styling.push('TailwindCSS');
      if (deps['styled-components']) dna.styling.push('Styled Components');
      if (deps['sass']) dna.styling.push('Sass/SCSS');

      if (deps['jest']) dna.testing.push('Jest');
      if (deps['vitest']) dna.testing.push('Vitest');
      if (deps['cypress']) dna.testing.push('Cypress');
      if (deps['playwright']) dna.testing.push('Playwright');

      if (deps['typescript']) dna.isTypeScript = true;

      if (pkg.workspaces) dna.monorepo = true;

    } catch (e) {}
  }

  // 3. Fallback TS check
  if (fs.existsSync(path.join(cwd, 'tsconfig.json'))) {
    dna.isTypeScript = true;
  }

  // 4. Folder structure inference
  if (fs.existsSync(path.join(cwd, 'src'))) dna.hasSrc = true;
  
  if (dna.frameworks.includes('Next.js')) {
    if (fs.existsSync(path.join(cwd, 'app')) || fs.existsSync(path.join(cwd, 'src', 'app'))) {
      dna.hasAppRouter = true;
    }
    if (fs.existsSync(path.join(cwd, 'pages')) || fs.existsSync(path.join(cwd, 'src', 'pages'))) {
      dna.hasPagesRouter = true;
    }
  }

  return dna;
}
