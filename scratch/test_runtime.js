const fs = require('fs');
const vm = require('vm');

const bundleFile = process.argv[2] || 'scratch/compiled_bundle.js';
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
  useState: (initial) => {
    const val = typeof initial === 'function' ? initial() : initial;
    return [val, () => {}];
  },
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

try {
  vm.runInContext(code, context);
  console.log('Top level execution finished successfully!');
} catch (err) {
  console.error('CRASH DETECTED AT TOP LEVEL:');
  console.error(err);
  process.exit(1);
}

try {
  const appFn = vm.runInContext('typeof App !== "undefined" ? App : null', context);
  if (typeof appFn === 'function') {
    console.log('Testing App() execution inside VM context...');
    const vdom = appFn();
    console.log('App() returned successfully with NO errors!');
    console.log('Returned VDOM type:', typeof vdom);
  } else {
    console.log('App is not defined in context');
  }
} catch (err) {
  console.error('CRASH DETECTED DURING App():');
  console.error(err.message);
  console.error(err.stack);
}
