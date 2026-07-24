import { execSync } from 'node:child_process';

const commitMessage = process.argv.slice(2).join(' ').trim() || 'Deploy update';

function run(command) {
  execSync(command, { stdio: 'inherit', shell: true });
}

function read(command) {
  return execSync(command, { encoding: 'utf8', shell: true }).trim();
}

const branch = read('git rev-parse --abbrev-ref HEAD');
const status = read('git status --porcelain');

console.log(`Building project for deployment on ${branch}...`);
run('npm run build');

console.log('Deploying to Firebase Hosting...');
run('npx -y firebase-tools@latest deploy --only hosting');

if (status.length > 0) {
  console.log('Committing and pushing changes to GitHub...');
  run('git add -A');
  run(`git commit -m "${commitMessage.replace(/"/g, '\\"')}"`);
  run(`git push origin ${branch}`);
} else {
  console.log('No local changes to commit. Pushing current branch state only.');
  run(`git push origin ${branch}`);
}

console.log('Deploy and push complete.');