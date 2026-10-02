const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');
const isCRLF = content.includes('\r\n');

function normalize(str) {
  return str.replace(/\r?\n/g, isCRLF ? '\r\n' : '\n');
}

const activeCarDecl = normalize(`      const activeCar = useMemo(() => {
        return marketCars.find(c => c.id === activeCarId) || garage.find(c => c.id === activeCarId) || null;
      }, [activeCarId, marketCars, garage]);`);

const activeCarIdLine = normalize(`      const [activeCarId, setActiveCarId] = useState(null);`);

if (!content.includes(activeCarDecl)) {
  console.error('activeCarDecl not found!');
  process.exit(1);
}

if (!content.includes(activeCarIdLine)) {
  console.error('activeCarIdLine not found!');
  process.exit(1);
}

content = content.replace(activeCarDecl, '      // activeCar moved up near activeCarId');
content = content.replace(
  activeCarIdLine,
  `${activeCarIdLine}${isCRLF ? '\r\n\r\n' : '\n\n'}${activeCarDecl}`
);

fs.writeFileSync('scratch/test_index.html', content);
console.log('Saved scratch/test_index.html with activeCar moved up');
