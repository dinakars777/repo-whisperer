import OpenAI from 'openai';
import pc from 'picocolors';
import { RepoDNA } from './analyzer';

export async function generateRules(dna: RepoDNA, apiKey: string): Promise<string> {
  const openai = new OpenAI({ apiKey });

  const techStack = [...dna.frameworks, ...dna.styling, ...dna.testing].join(', ');
  
  let structureHints = '';
  if (dna.hasSrc) structureHints += '- Code is located within the `src/` directory.\n';
  if (dna.hasAppRouter) structureHints += '- This is a Next.js App Router project. Use server components by default, unless using hooks.\n';
  if (dna.hasPagesRouter && !dna.hasAppRouter) structureHints += '- This is a Next.js Pages router project.\n';
  if (dna.monorepo) structureHints += '- This is a monorepo setup.\n';

  const systemPrompt = `
You are an expert Chief Architect drafting a \`.cursorrules\` / AI Instruction manual.
The user's repository DNA is as follows:
- Language: ${dna.isTypeScript ? 'TypeScript (use strict typing, interfaces, no any)' : 'JavaScript'}
- Package Manager: ${dna.packageManager}
- Tech Stack: ${techStack || 'Node.js/VanillaJS'}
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
      model: 'gpt-4o',
      messages: [{ role: 'system', content: systemPrompt }],
      temperature: 0.2,
    });

    return response.choices[0].message.content || 'Error generating rules.';
  } catch (error: any) {
    throw new Error('Failed to reach OpenAI API: ' + error.message);
  }
}
