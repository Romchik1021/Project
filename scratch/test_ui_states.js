const fs = require('fs');
const vm = require('vm');

const bundleFile = 'scratch/compiled_bundle.js';
const code = fs.readFileSync(bundleFile, 'utf8');

const noop = () => {};
const mockEl = {
  appendChild: noop,
  removeChild: noop,
  addEventListener: noop,
  removeEventListener: noop,
  style: {},
  classList: { add: noop, remove: noop, contains: () => false },
  innerHTML: '',
  getBoundingClientRect: () => ({ top: 0, left: 0, width: 100, height: 100 })
};

class MockComponent {
  constructor(props) { this.props = props; this.state = {}; }
  setState(updater) { if (typeof updater === 'function') Object.assign(this.state, updater(this.state)); else Object.assign(this.state, updater); }
}

function runTestWithState(overrideStateHook) {
  const sandbox = {
    window: {
      addEventListener: noop,
      removeEventListener: noop,
      innerWidth: 400,
      innerHeight: 800,
      scrollTo: noop,
      location: { reload: noop },
      performance: { now: () => Date.now() }
    },
    performance: { now: () => Date.now() },
    document: {
      getElementById: () => mockEl,
      createElement: () => mockEl,
      addEventListener: noop,
      removeEventListener: noop,
      head: mockEl,
      body: mockEl,
      hidden: false
    },
    navigator: { userAgent: 'node' },
    console: console,
    localStorage: {
      getItem: () => null,
      setItem: noop,
      removeItem: noop,
      clear: noop
    },
    setTimeout: setTimeout,
    clearTimeout: clearTimeout,
    setInterval: setInterval,
    clearInterval: clearInterval,
    Audio: class { play() {} pause() {} },
    Image: class {},
  };

  sandbox.window.window = sandbox.window;
  sandbox.window.document = sandbox.document;

  sandbox.React = {
    Component: MockComponent,
    createElement: (type, props, ...children) => ({ type, props, children }),
    useState: overrideStateHook || ((initial) => {
      const val = typeof initial === 'function' ? initial() : initial;
      return [val, () => {}];
    }),
    useEffect: (fn) => {},
    useMemo: (fn) => fn(),
    useCallback: (fn) => fn,
    useRef: (initial) => ({ current: initial }),
    createContext: () => ({ Provider: () => null, Consumer: () => null }),
    memo: (c) => c,
    Fragment: 'Fragment'
  };
  sandbox.ReactDOM = {
    createRoot: () => ({ render: noop }),
    render: noop
  };
  sandbox.Lucide = {};
  sandbox.lucide = { createIcons: noop };

  const context = vm.createContext(sandbox);
  vm.runInContext(code, context);

  const appFn = vm.runInContext('typeof App !== "undefined" ? App : null', context);
  return appFn();
}

console.log('--- Test 1: Default initial state ---');
try {
  runTestWithState();
  console.log('Test 1: PASSED');
} catch (e) {
  console.error('Test 1: FAILED', e);
}

console.log('--- Test 2: containerAuction.isOpen = true, eventActive = true ---');
try {
  runTestWithState((initial) => {
    let val = typeof initial === 'function' ? initial() : initial;
    if (val && typeof val === 'object' && 'isOpen' in val && 'portTitle' in val) {
      val = {
        ...val,
        isOpen: true,
        eventActive: true,
        containers: []
      };
    }
    return [val, () => {}];
  });
  console.log('Test 2: PASSED');
} catch (e) {
  console.error('Test 2: FAILED', e);
}

console.log('--- Test 3: containerAuction with 10 containers populated and phase sequential_turns ---');
try {
  runTestWithState((initial) => {
    let val = typeof initial === 'function' ? initial() : initial;
    if (val && typeof val === 'object' && 'isOpen' in val && 'portTitle' in val) {
      val = {
        ...val,
        isOpen: true,
        eventActive: true,
        phase: 'sequential_turns',
        containers: Array(10).fill(0).map((_, idx) => ({
          index: idx,
          number: idx + 1,
          serial: 'MAER-1234-5',
          theme: { code: 'MAER', color: 'bg-blue-600', border: 'border-blue-500', name: 'Maersk' },
          car: {
            id: 'c1',
            make: 'Crown',
            model: 'Athlete',
            fullName: 'Crown Athlete',
            year: 2018,
            mileage: 45000,
            tier: 'business',
            color: '#ffffff',
            condition: 88,
            askingPrice: 1500000,
            marketValue: 1500000,
            currentValue: 1500000,
            buyPrice: 800000,
            type: 'profit',
            desc: 'test',
            quote: 'test',
            trunkLoot: { name: 'Сейф', value: 100000, icon: '💼', desc: 'test' }
          },
          assignedTo: { id: 'p1', name: 'Игрок', avatar: '👤', isPlayer: true },
          isOpened: idx < 3,
          queueNumber: idx + 1
        })),
        queue: [
          { queueNumber: 1, participant: { id: 'player', name: 'Вы (Игрок)', avatar: '👤', isPlayer: true }, container: null },
          { queueNumber: 2, participant: { id: 'bot1', name: 'Борис', avatar: '🧔', isPlayer: false }, container: null }
        ],
        currentQueueStep: 0,
        playerQueueNumber: 1
      };
    }
    return [val, () => {}];
  });
  console.log('Test 3: PASSED');
} catch (e) {
  console.error('Test 3: FAILED', e);
}

console.log('--- Test 4: activeTab = "garage" with player having svhStorage cars ---');
try {
  runTestWithState((initial) => {
    let val = typeof initial === 'function' ? initial() : initial;
    if (val === 'market' || val === 'city') {
      val = 'garage';
    }
    if (val && typeof val === 'object' && 'svhStorage' in val) {
      val = {
        ...val,
        svhStorage: [{
          id: 'c1',
          make: 'Crown',
          model: 'Athlete',
          year: 2018,
          marketValue: 1500000,
          currentValue: 1500000,
          portCity: 'Владивосток',
          portTitle: 'Морской порт «Восточный»',
          storageDayStart: 1,
          dailyFee: 3000,
          pickupFee: 25000
        }]
      };
    }
    return [val, () => {}];
  });
  console.log('Test 4: PASSED');
} catch (e) {
  console.error('Test 4: FAILED', e);
}

console.log('--- Test 5: activeModalContainerIndex open with isDoorsOpen = true ---');
try {
  runTestWithState((initial) => {
    let val = typeof initial === 'function' ? initial() : initial;
    if (val && typeof val === 'object' && 'isOpen' in val && 'portTitle' in val) {
      val = {
        ...val,
        isOpen: true,
        activeModalContainerIndex: 0,
        isDoorsOpen: true,
        containers: [{
          index: 0,
          number: 1,
          serial: 'MAER-1234-5',
          theme: { code: 'MAER', color: 'bg-blue-600', border: 'border-blue-500', name: 'Maersk' },
          car: {
            id: 'c1',
            make: 'Crown',
            model: 'Athlete',
            fullName: 'Crown Athlete',
            year: 2018,
            mileage: 45000,
            tier: 'business',
            color: '#ffffff',
            condition: 88,
            askingPrice: 1500000,
            marketValue: 1500000,
            currentValue: 1500000,
            buyPrice: 800000,
            type: 'profit',
            desc: 'test',
            quote: 'test',
            trunkLoot: { name: 'Сейф', value: 100000, icon: '💼', desc: 'test' }
          },
          assignedTo: { id: 'p1', name: 'Вы (Игрок)', avatar: '👤', isPlayer: true },
          isOpened: true,
          queueNumber: 1
        }]
      };
    }
    return [val, () => {}];
  });
  console.log('Test 5: PASSED');
} catch (e) {
  console.error('Test 5: FAILED', e);
}

console.log('--- Test 6: activeApp = "settings" ---');
try {
  let hookCall = 0;
  runTestWithState((initial) => {
    let val = typeof initial === 'function' ? initial() : initial;
    hookCall++;
    if (hookCall === 1) {
      val = 'settings';
    }
    return [val, () => {}];
  });
  console.log('Test 6: PASSED');
} catch (e) {
  console.error('Test 6: FAILED', e);
  process.exit(1);
}
