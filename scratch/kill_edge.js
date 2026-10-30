const { execSync } = require('child_process');
try {
  const out = execSync('wmic process where "name=\'msedge.exe\' and commandline like \'%remote-debugging-port%\'" get processid', { encoding: 'utf8' });
  const lines = out.split(/\r?\n/).map(l => l.trim()).filter(l => /^\d+$/.test(l));
  console.log('Found headless msedge PIDs:', lines);
  for (const pid of lines) {
    try {
      execSync(`taskkill /F /PID ${pid}`);
      console.log('Killed PID:', pid);
    } catch(e){}
  }
} catch (e) {
  console.log('No processes or wmic error:', e.message);
}
