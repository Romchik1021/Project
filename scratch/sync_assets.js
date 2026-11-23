const fs = require('fs');
const path = require('path');
const vm = require('vm');
const esbuild = require('esbuild');

console.log('🔧 [FIX SYNC] Запуск безопасной компиляции без багов String.replace...');

const srcHtmlPath = path.resolve('index.html');
let html = fs.readFileSync(srcHtmlPath, 'utf8');

// 1. Находим границы блока <script type="text/babel">
const startTag = '<script type="text/babel">';
const endTag = '</script>';

const startIndex = html.indexOf(startTag);
if (startIndex === -1) {
  console.error('❌ Не найден тег <script type="text/babel"> в index.html');
  process.exit(1);
}

// Ищем закрывающий тег именно игрового скрипта (последний </script> перед </body>)
const endIndex = html.lastIndexOf(endTag);
if (endIndex <= startIndex) {
  console.error('❌ Ошибка поиска закрывающего тега </script>');
  process.exit(1);
}

const rawJsx = html.slice(startIndex + startTag.length, endIndex);
console.log(`📦 Извлечено ${(rawJsx.length / 1024).toFixed(1)} KB JSX кода. Компилируем esbuild...`);

const startTime = Date.now();
let compiledJs = '';

try {
  const result = esbuild.transformSync(rawJsx, {
    loader: 'tsx',
    target: 'es2020',
    jsx: 'transform',
    jsxFactory: 'React.createElement',
    jsxFragment: 'React.Fragment',
  });
  compiledJs = result.code;
  console.log(`⚡ Скомпилировано за ${Date.now() - startTime} мс!`);
} catch (err) {
  if (err && err.code === 'EPERM') {
    // В песочницах Windows spawn esbuild запрещён: компилируем тем же TS, что уже есть в devDependencies
    console.warn('⚠️ esbuild недоступен (spawn EPERM) — компилируем через typescript');
    const ts = require('typescript');
    const tsOut = ts.transpileModule(rawJsx, {
      compilerOptions: {
        jsx: ts.JsxEmit.React,
        target: ts.ScriptTarget.ES2020,
        module: ts.ModuleKind.None,
      },
      fileName: 'game.tsx',
    });
    compiledJs = tsOut.outputText;
    console.log(`⚡ Скомпилировано через typescript за ${Date.now() - startTime} мс!`);
  } else {
    console.error('❌ Ошибка компиляции esbuild:', err.message);
    process.exit(1);
  }
}

// 2. Проверяем синтаксическую валидность в V8 на ПК
try {
  new vm.Script(compiledJs);
  console.log('✅ Синтаксический анализ V8: 0 ошибок, код абсолютно валиден!');
} catch (v8Err) {
  console.error('❌ Ошибка синтаксиса в скомпилированном коде:', v8Err.message);
  process.exit(1);
}

// 3. Безопасная сборка prodHtml без использования String.replace (исключает баг с $1 и $')
let prodHtml = 
  html.slice(0, startIndex) +
  '<script>\n' + compiledJs + '\n</script>' +
  html.slice(endIndex + endTag.length);

// 4. Удаляем подключение babel.min.js из <head>
prodHtml = prodHtml.replace(/<script\s+src="vendor\/babel\.min\.js"><\/script>\s*/gi, '');

// 5. Встраиваем перехватчик ошибок для мгновенной диагностики на экране
const errorCatcher = `
  <script>
    window.onerror = function(msg, url, line, col, error) {
      var d = document.createElement('div');
      d.style.cssText = 'position:fixed;inset:0;background:#450a0a;color:#fecaca;padding:24px;z-index:999999999;font-family:monospace;font-size:12px;overflow:auto;white-space:pre-wrap;';
      d.innerText = '⚠️ КРИТИЧЕСКИЙ СБОЙ РАНТАЙМА:\\n' + msg + '\\nСтрока: ' + line + ':' + col + '\\n\\n' + (error ? error.stack : '');
      document.body.appendChild(d);
    };
  </script>
`;
prodHtml = prodHtml.replace('</head>', `${errorCatcher}\n</head>`);

// 6. Запись в Android Assets
const androidAssetDir = path.resolve('android/app/src/main/assets');
if (fs.existsSync(androidAssetDir)) {
  fs.writeFileSync(path.join(androidAssetDir, 'index.html'), prodHtml, 'utf8');
  console.log('✅ android/app/src/main/assets/index.html записан без повреждений');
}

// 7. Запись в src/assets/htmlContent.ts
const tsExportPath = path.resolve('src/assets/htmlContent.ts');
fs.writeFileSync(
  tsExportPath,
  `export const htmlContent = ${JSON.stringify(prodHtml)};\n`,
  'utf8'
);
console.log('✅ src/assets/htmlContent.ts записан');

console.log('🎉 Готово! Запускайте сборку APK.');