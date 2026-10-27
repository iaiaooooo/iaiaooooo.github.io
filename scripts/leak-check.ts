// Last step of the build: fails when anything of a draft ended up in dist/ (staging builds may contain drafts).
import { staging } from './content/env.ts';
import { leakCheck } from './content/leak.ts';
import { loadContent } from './content/load.ts';
import { report } from './content/report.ts';

if (staging()) console.log('leak-check: staging build, drafts are allowed');
else {
  const problems = leakCheck('dist', loadContent());
  if (problems.length) {
    report(problems);
    process.exit(1);
  }
  console.log('leak-check: no draft in dist/');
}
