const { execSync } = require('child_process');
const keys = ['задолженност', 'минут', 'Накопилась', 'аренд', 'Казань', 'долг', 'Внимание!'];
keys.forEach(k => {
  try {
    const out = execSync(`git --no-pager log -S "${k}" --oneline -n 10`, { encoding: 'utf8' });
    console.log('=== KEY: ' + k + ' ===\n' + out);
  } catch (e) {
    console.log('Error for ' + k + ':', e.message);
  }
});
