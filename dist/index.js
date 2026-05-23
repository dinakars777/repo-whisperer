#!/usr/bin/env node

// src/index.ts
import { intro, outro, spinner, text, confirm, isCancel } from "@clack/prompts";
import { Command } from "commander";
import pc from "picocolors";
import fs2 from "fs";
import path2 from "path";

// src/analyzer.ts
import fs from "fs";
import path from "path";
function analyzeRepo(cwd) {
  const dna = {
    frameworks: [],
    styling: [],
    testing: [],
    isTypeScript: false,
    packageManager: "npm",
    hasSrc: false,
    hasAppRouter: false,
    hasPagesRouter: false,
    monorepo: false
  };
  if (fs.existsSync(path.join(cwd, "pnpm-lock.yaml"))) dna.packageManager = "pnpm";
  else if (fs.existsSync(path.join(cwd, "yarn.lock"))) dna.packageManager = "yarn";
  const pkgPath = path.join(cwd, "package.json");
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));
      const deps = { ...pkg.dependencies, ...pkg.devDependencies };
      if (deps["react"]) dna.frameworks.push("React");
      if (deps["next"]) dna.frameworks.push("Next.js");
      if (deps["vue"]) dna.frameworks.push("Vue");
      if (deps["svelte"]) dna.frameworks.push("Svelte");
      if (deps["express"]) dna.frameworks.push("Express");
      if (deps["nestjs"]) dna.frameworks.push("NestJS");
      if (deps["tailwindcss"]) dna.styling.push("TailwindCSS");
      if (deps["styled-components"]) dna.styling.push("Styled Components");
      if (deps["sass"]) dna.styling.push("Sass/SCSS");
      if (deps["jest"]) dna.testing.push("Jest");
      if (deps["vitest"]) dna.testing.push("Vitest");
      if (deps["cypress"]) dna.testing.push("Cypress");
      if (deps["playwright"]) dna.testing.push("Playwright");
      if (deps["typescript"]) dna.isTypeScript = true;
      if (pkg.workspaces) dna.monorepo = true;
    } catch (e) {
    }
  }
  if (fs.existsSync(path.join(cwd, "tsconfig.json"))) {
    dna.isTypeScript = true;
  }
  if (fs.existsSync(path.join(cwd, "src"))) dna.hasSrc = true;
  if (dna.frameworks.includes("Next.js")) {
    if (fs.existsSync(path.join(cwd, "app")) || fs.existsSync(path.join(cwd, "src", "app"))) {
      dna.hasAppRouter = true;
    }
    if (fs.existsSync(path.join(cwd, "pages")) || fs.existsSync(path.join(cwd, "src", "pages"))) {
      dna.hasPagesRouter = true;
    }
  }
  return dna;
}

// src/core.ts
import OpenAI from "openai";
async function generateRules(dna, apiKey) {
  const openai = new OpenAI({ apiKey });
  const techStack = [...dna.frameworks, ...dna.styling, ...dna.testing].join(", ");
  let structureHints = "";
  if (dna.hasSrc) structureHints += "- Code is located within the `src/` directory.\n";
  if (dna.hasAppRouter) structureHints += "- This is a Next.js App Router project. Use server components by default, unless using hooks.\n";
  if (dna.hasPagesRouter && !dna.hasAppRouter) structureHints += "- This is a Next.js Pages router project.\n";
  if (dna.monorepo) structureHints += "- This is a monorepo setup.\n";
  const systemPrompt = `
You are an expert Chief Architect drafting a \`.cursorrules\` / AI Instruction manual.
The user's repository DNA is as follows:
- Language: ${dna.isTypeScript ? "TypeScript (use strict typing, interfaces, no any)" : "JavaScript"}
- Package Manager: ${dna.packageManager}
- Tech Stack: ${techStack || "Node.js/VanillaJS"}
- Structural Hints:
${structureHints}

Write a highly assertive, concise markdown file that instructs an AI coding assistant on how to write code for this specific project.
Include:
1. Core Tech Stack focus.
2. Naming conventions (camelCase for vars, PascalCase for React components, etc.).
3. Best practices specifically tied to their stack (e.g., if Tailwind, say "Use Tailwind classes, avoid inline styles").
4. A bold warning against hallucinating imports.

Do not wrap the output in a markdown block like \`\`\`markdown, just return the raw text meant to be saved into a file.
Keep it under 30 lines. Make it sound authoritative.`;
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "system", content: systemPrompt }],
      temperature: 0.2
    });
    return response.choices[0].message.content || "Error generating rules.";
  } catch (error) {
    throw new Error("Failed to reach OpenAI API: " + error.message);
  }
}

// src/index.ts
var program = new Command();
program.name("repo-whisperer").description("Auto-generate flawless AI context instructions by analyzing your repository DNA.").version("1.0.0").option("-o, --output <filename>", "The filename to output rules to", ".cursorrules").parse(process.argv);
var options = program.opts();
async function main() {
  console.log();
  intro(pc.inverse(pc.bold(" \u{1FA84} repo-whisperer ")));
  let apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    const keyInput = await text({
      message: "\u{1F511} No OPENAI_API_KEY found. Enter it strictly for this session (it will not be saved):",
      placeholder: "sk-...",
      validate(value) {
        if (!value?.trim()) return "API key is required to generate rules.";
      }
    });
    if (isCancel(keyInput)) {
      outro("Aborted.");
      process.exit(1);
    }
    apiKey = keyInput.trim();
  }
  const s = spinner();
  s.start("\u{1F9EC} Analyzing repository DNA (Dependencies, TSConfig, File Structure)...");
  const cwd = process.cwd();
  await new Promise((r) => setTimeout(r, 600));
  const dna = analyzeRepo(cwd);
  const foundTech = [...dna.frameworks, ...dna.styling, ...dna.testing];
  const techString = foundTech.length > 0 ? foundTech.join(", ") : "Vanilla Node/Browser";
  s.stop(pc.green("\u2713 Repository DNA sequences mapped."));
  console.log(pc.gray(`| Tech Stack inferred: `) + pc.cyan(techString));
  console.log(pc.gray(`| TypeScript inferred: `) + (dna.isTypeScript ? pc.green("Yes") : pc.yellow("No")));
  console.log(pc.gray(`| Package Manager    : `) + pc.magenta(dna.packageManager));
  console.log();
  s.start(`\u{1F916} Consulting Chief AI Architect to synthesize strict \`${options.output}\`...`);
  let rulesText = "";
  try {
    rulesText = await generateRules(dna, apiKey);
  } catch (err) {
    s.stop(pc.red("\u2716 Analysis synthesis failed."));
    console.error(pc.red(err.message));
    process.exit(1);
  }
  s.stop(pc.green("\u2713 AI Instruction Manual synthesized."));
  const outputPath = path2.join(cwd, options.output);
  if (fs2.existsSync(outputPath)) {
    const shouldOverwrite = await confirm({
      message: `\u26A0\uFE0F File ${pc.bold(options.output)} already exists. Overwrite?`,
      initialValue: false
    });
    if (isCancel(shouldOverwrite) || !shouldOverwrite) {
      outro(pc.gray("Aborted. Rule file was not replaced."));
      process.exit(0);
    }
  }
  fs2.writeFileSync(outputPath, rulesText, "utf-8");
  console.log();
  console.log(pc.green(`\u2728 Successfully wrote highly optimized rules to: `) + pc.bold(options.output));
  console.log(pc.yellow(`Your AI agents will now perfectly align with your repository's paradigms. Keep building! \u{1F680}
`));
  outro("Done.");
}
main().catch((err) => {
  console.error(pc.red(err.message));
  process.exit(1);
});
