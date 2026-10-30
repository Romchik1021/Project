const { execSync } = require('child_process');
const commitHashes = execSync('git --no-pager log -n 40 --format=%H', { encoding: 'utf8' }).trim().split('\n');
console.log('Checking', commitHashes.length, 'commits');
for (const h of commitHashes) {
  const hash = h.trim();
  if (!hash) continue;
  try {
    const diff = execSync(`git --no-pager diff ${hash}~1 ${hash} -- index.html`, { encoding: 'utf8' });
    ['задолженност', 'минут', 'Казань', 'аренд'].forEach(word => {
      if (diff.includes(word)) {
        console.log(`Commit ${hash.slice(0, 7)} matches "${word}"`);
        diff.split('\n').forEach((line, idx) => {
          if (line.includes(word) && (line.startsWith('+') || line.startsWith('-'))) {
            console.log(`  ${line.slice(0, 100)}`);
          }
        });
      }
    });
  } catch (e) {}
}
