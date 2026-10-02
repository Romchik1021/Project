const fs = require('fs');

console.log('Testing reset flow concepts...');

// Simulate localStorage
const storage = {};
const localStorage = {
  getItem: (k) => storage[k] || null,
  setItem: (k, v) => { storage[k] = String(v); },
  removeItem: (k) => { delete storage[k]; },
  clear: () => { Object.keys(storage).forEach(k => delete storage[k]); },
  key: (i) => Object.keys(storage)[i] || null,
  get length() { return Object.keys(storage).length; }
};

// Set some dummy data
localStorage.setItem('baryga_ultimate_v18_save', JSON.stringify({ player: { cash: 5000000 } }));
localStorage.setItem('baryga_ultimate_v18_backup', JSON.stringify({ player: { cash: 4900000 } }));
localStorage.setItem('reseller_tutorial_completed', 'true');
localStorage.setItem('baryga_notifications_v2', '[]');

console.log('Before reset keys count:', localStorage.length);

// Reset function
const handleExecuteFullReset = () => {
  try {
    localStorage.removeItem('baryga_ultimate_v18_save');
    localStorage.removeItem('baryga_ultimate_v18_backup');
    localStorage.removeItem('reseller_tutorial_completed');
    localStorage.removeItem('baryga_notifications_v2');
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && (k.startsWith('baryga_') || k.startsWith('reseller_') || k.includes('save') || k.includes('tutorial'))) {
        localStorage.removeItem(k);
      }
    }
  } catch (e) {}
};

handleExecuteFullReset();
console.log('After reset keys count:', localStorage.length);
if (localStorage.length === 0) {
  console.log('SUCCESS: All game saves cleanly wiped!');
} else {
  console.log('Remaining keys:', Object.keys(storage));
}
