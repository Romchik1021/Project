const fs = require('fs');
const path = require('path');
const p = path.join(__dirname, '..', 'index.html');
let content = fs.readFileSync(p, 'utf8');

const targetStr = `                    {/* Скопировать текст и Системный шеринг */}
                    <div className="flex gap-1.5 pt-1">
                      <button
                        onClick={() => {
                          const shareText = \`💰 Сделка закрыта в игре «Барыга: Автоимперия»!\\n🚗 \${dealShareModal.carName}\\n💵 Куплен: \${dealShareModal.buyPrice.toLocaleString()} ₽ ➔ Продан: \${dealShareModal.sellPrice.toLocaleString()} ₽\\n📈 Навар: +\${dealShareModal.profit.toLocaleString()} ₽ (+\${dealShareModal.marginPct}%)\\n🏆 Ранг: \${dealShareModal.rank.title}\`;
                          if (navigator.clipboard && navigator.clipboard.writeText) {
                            navigator.clipboard.writeText(shareText).catch(() => { });
                          }
                          showPush('Скопировано!', 'Текст сделки скопирован в буфер обмена.');
                        }}
                        className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-[11px] flex items-center justify-center gap-1.5 active:scale-95 transition"
                      >
                        <i className="fa-solid fa-copy text-amber-400"></i>
                        <span>Скопировать текст</span>
                      </button>
                      {typeof navigator !== 'undefined' && navigator.share && (
                        <button
                          onClick={() => {
                            const shareText = \`💰 Сделка закрыта в игре «Барыга: Автоимперия»!\\n🚗 \${dealShareModal.carName}\\n💵 Навар: +\${dealShareModal.profit.toLocaleString()} ₽ (+\${dealShareModal.marginPct}%)\\n🏆 Ранг: \${dealShareModal.rank.title}\`;
                            navigator.share({ title: 'Улов перекупа', text: shareText, url: window.location.href }).catch(() => { });
                          }}
                          className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold rounded-xl text-[11px] flex items-center justify-center gap-1 active:scale-95 transition"
                          title="Системное меню «Поделиться»"
                        >
                          <i className="fa-solid fa-arrow-up-from-bracket"></i>
                        </button>
                      )}
                    </div>`;

const newStr = `                    {/* Кнопка экспорта и шеринга картинки карточки + скопировать текст */}
                    <div className="space-y-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => handleShareDealCard(dealShareModal)}
                        className="w-full py-2.5 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-2 active:scale-95 transition shadow-lg shadow-amber-500/20"
                      >
                        <i className="fa-solid fa-camera"></i>
                        <span>Скачать и отправить карточку</span>
                      </button>

                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const shareText = \`💰 Сделка закрыта в игре «Барыга: Автоимперия»!\\n🚗 \${dealShareModal.carName}\\n💵 Куплен: \${dealShareModal.buyPrice.toLocaleString()} ₽ ➔ Продан: \${dealShareModal.sellPrice.toLocaleString()} ₽\\n📈 Навар: +\${dealShareModal.profit.toLocaleString()} ₽ (+\${dealShareModal.marginPct}%)\\n🏆 Ранг: \${dealShareModal.rank.title}\`;
                            if (navigator.clipboard && navigator.clipboard.writeText) {
                              navigator.clipboard.writeText(shareText).catch(() => { });
                            }
                            showPush('Скопировано!', 'Текст сделки скопирован в буфер обмена.');
                          }}
                          className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-[11px] flex items-center justify-center gap-1.5 active:scale-95 transition"
                        >
                          <i className="fa-solid fa-copy text-amber-400"></i>
                          <span>Скопировать текст</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShareDealCard(dealShareModal)}
                          className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold rounded-xl text-[11px] flex items-center justify-center gap-1 active:scale-95 transition"
                          title="Поделиться карточкой"
                        >
                          <i className="fa-solid fa-arrow-up-from-bracket"></i>
                        </button>
                      </div>
                    </div>`;

// Normalize CRLF to find match regardless of line endings
const norm = (s) => s.replace(/\r\n/g, '\n');
const isCrlf = content.includes('\r\n');

if (norm(content).includes(norm(targetStr))) {
  const normContent = norm(content);
  const replaced = normContent.replace(norm(targetStr), norm(newStr));
  content = isCrlf ? replaced.replace(/\n/g, '\r\n') : replaced;
  fs.writeFileSync(p, content, 'utf8');
  console.log('✓ Deal share buttons updated successfully');
} else {
  console.error('Target string not found in index.html');
}
