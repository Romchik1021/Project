const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexPath, 'utf8');
const isCRLF = content.includes('\r\n');

function normalize(str) {
  return str.replace(/\r?\n/g, isCRLF ? '\r\n' : '\n');
}

const activeCarDecl = normalize(`      const activeCar = useMemo(() => {
        return marketCars.find(c => c.id === activeCarId) || garage.find(c => c.id === activeCarId) || null;
      }, [activeCarId, marketCars, garage]);`);

const activeCarIdLine = normalize(`      const [activeCarId, setActiveCarId] = useState(null);`);

if (!content.includes(activeCarDecl)) {
  console.error('activeCarDecl not found in index.html!');
  process.exit(1);
}

if (!content.includes(activeCarIdLine)) {
  console.error('activeCarIdLine not found in index.html!');
  process.exit(1);
}

// 1. Remove from original position
content = content.replace(activeCarDecl, '      // activeCar moved up near activeCarId to prevent TDZ ReferenceError');

// 2. Insert after activeCarIdLine
content = content.replace(
  activeCarIdLine,
  `${activeCarIdLine}${isCRLF ? '\r\n\r\n' : '\n\n'}${activeCarDecl}`
);

fs.writeFileSync(indexPath, content, 'utf8');
console.log('Successfully applied activeCar TDZ fix to index.html!');
