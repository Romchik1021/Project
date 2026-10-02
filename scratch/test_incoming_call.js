const fs = require('fs');

const content = fs.readFileSync('index.html', 'utf8');

console.log('--- Verifying incoming call bindings ---');
if (!content.includes('const answerIncomingCall = useCallback(')) {
  throw new Error('answerIncomingCall declaration missing!');
}
console.log('✓ answerIncomingCall declared');

if (!content.includes('const dismissIncomingCall = useCallback(')) {
  throw new Error('dismissIncomingCall declaration missing!');
}
console.log('✓ dismissIncomingCall declared');

if (!content.includes('onClick={answerIncomingCall}')) {
  throw new Error('onClick={answerIncomingCall} binding missing!');
}
console.log('✓ onClick={answerIncomingCall} properly bound');

console.log('ALL INCOMING CALL CHECKS PASSED!');
