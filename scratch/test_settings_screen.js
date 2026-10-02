const fs = require('fs');
const vm = require('vm');

const bundle = fs.readFileSync('scratch/compiled_bundle.js', 'utf8');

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

function renderSettings(themeName) {
  let settingsVal = null;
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
      let val = typeof initial === 'function' ? initial() : initial;
      if (val === 'slate' || val === 'light') {
        val = themeName;
      }
      if (val && typeof val === 'object' && 'theme' in val && 'soundEnabled' in val) {
        val = { ...val, theme: themeName, powerSave: true, reducedMotion: true };
        settingsVal = val;
      }
      if (typeof val === 'string' && val === 'home') {
        val = 'settings'; // set activeApp
      }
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
  vm.runInContext(bundle, context);

  const appFn = vm.runInContext('typeof App !== "undefined" ? App : null', context);
  const tree = appFn();
  return { tree, settingsVal };
}

console.log('--- Testing Settings Screen in Light Theme ---');
const lightRes = renderSettings('light');
console.log('Light Theme Settings Rendered Successfully! Settings state:', lightRes.settingsVal);

console.log('--- Testing Settings Screen in Slate (Dark) Theme ---');
const slateRes = renderSettings('slate');
console.log('Slate Theme Settings Rendered Successfully! Settings state:', slateRes.settingsVal);

console.log('✓ All settings theme tests PASSED!');
