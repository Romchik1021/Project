const { execSync } = require('child_process');
try {
  const hashes = execSync('git --no-pager rev-list --all', { encoding: 'utf8' }).trim().split('\n');
  console.log('Total commits in repo:', hashes.length);
  for (let i = 0; i < hashes.length; i++) {
    const h = hashes[i];
    try {
      const commitContent = execSync(`git --no-pager show ${h} --stat`, { encoding: 'utf8' });
      if (commitContent.includes('garage') || commitContent.includes('notif') || commitContent.includes('debt') || commitContent.includes('rent')) {
        const fullShow = execSync(`git --no-pager show ${h}`, { encoding: 'utf8' });
        if (fullShow.includes('задолженность') || fullShow.includes('минут!')) {
          console.log(`Found in commit ${h}!`);
          fullShow.split('\n').forEach(line => {
            if (line.includes('задолженность') || line.includes('минут!')) {
              console.log('  ' + line.slice(0, 100));
            }
          });
        }
      }
    } catch(e) {}
  }
} catch(e) { console.log(e.message); }
