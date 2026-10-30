const fs = require('fs');
const readline = require('readline');
const fileStream = fs.createReadStream('C:/Users/Roman/.gemini/antigravity-ide/brain/0eddbc79-39b0-4224-b400-2c7ab78c3478/.system_generated/logs/transcript.jsonl');
const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });
let inputs = [];
rl.on('line', (line) => {
  if (line.includes('"USER_INPUT"')) {
    try {
      const parsed = JSON.parse(line);
      const text = (parsed.content || '').replace(/<[^>]+>/g, '').trim().replace(/\s+/g, ' ');
      if (text) inputs.push({ step: parsed.step_index, time: parsed.created_at, text: text.slice(0, 160) });
    } catch(e) {}
  }
});
rl.on('close', () => {
  console.log(JSON.stringify(inputs.slice(-25), null, 2));
});
