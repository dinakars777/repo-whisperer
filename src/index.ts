#!/usr/bin/env node
import { intro, outro, spinner, select, text, confirm, isCancel } from '@clack/prompts';
import { Command } from 'commander';
import pc from 'picocolors';
import fs from 'fs';
import path from 'path';
import { analyzeRepo } from './analyzer';
import { generateRules } from './core';

const program = new Command();

program
  .name('repo-whisperer')
  .description('Auto-generate flawless AI context instructions by analyzing your repository DNA.')
  .version('1.0.0')
  .option('-o, --output <filename>', 'The filename to output rules to', '.cursorrules')
  .parse(process.argv);

const options = program.opts();

async function main() {
  console.log();
  intro(pc.inverse(pc.bold(' 🪄 repo-whisperer ')));

  let apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    const keyInput = await text({
      message: '🔑 No OPENAI_API_KEY found. Enter it strictly for this session (it will not be saved):',
      placeholder: 'sk-...',
      validate(value) {
        if (value.length === 0) return 'API key is required to generate rules.';
      }
    });

    if (isCancel(keyInput)) {
      outro('Aborted.');
      process.exit(1);
    }
    apiKey = keyInput as string;
  }

  const s = spinner();
  s.start('🧬 Analyzing repository DNA (Dependencies, TSConfig, File Structure)...');

  const cwd = process.cwd();
  
  // Simulate minimal reading delay for UX
  await new Promise(r => setTimeout(r, 600)); 
  const dna = analyzeRepo(cwd);

  const foundTech = [...dna.frameworks, ...dna.styling, ...dna.testing];
  const techString = foundTech.length > 0 ? foundTech.join(', ') : 'Vanilla Node/Browser';
  s.stop(pc.green('✓ Repository DNA sequences mapped.'));

  console.log(pc.gray(`| Tech Stack inferred: `) + pc.cyan(techString));
  console.log(pc.gray(`| TypeScript inferred: `) + (dna.isTypeScript ? pc.green('Yes') : pc.yellow('No')));
  console.log(pc.gray(`| Package Manager    : `) + pc.magenta(dna.packageManager));
  console.log();

  s.start(`🤖 Consulting Chief AI Architect to synthesize strict \`${options.output}\`...`);

  let rulesText = '';
  try {
    rulesText = await generateRules(dna, apiKey);
  } catch (err: any) {
    s.stop(pc.red('✖ Analysis synthesis failed.'));
    console.error(pc.red(err.message));
    process.exit(1);
  }

  s.stop(pc.green('✓ AI Instruction Manual synthesized.'));

  const outputPath = path.join(cwd, options.output);
  
  if (fs.existsSync(outputPath)) {
    const shouldOverwrite = await confirm({
      message: `⚠️ File ${pc.bold(options.output)} already exists. Overwrite?`,
      initialValue: false
    });

    if (isCancel(shouldOverwrite) || !shouldOverwrite) {
      outro(pc.gray('Aborted. Rule file was not replaced.'));
      process.exit(0);
    }
  }

  fs.writeFileSync(outputPath, rulesText, 'utf-8');
  
  console.log();
  console.log(pc.green(`✨ Successfully wrote highly optimized rules to: `) + pc.bold(options.output));
  console.log(pc.yellow(`Your AI agents will now perfectly align with your repository\'s paradigms. Keep building! 🚀\n`));
  outro('Done.');
}

main().catch(err => {
  console.error(pc.red(err.message));
  process.exit(1);
});
