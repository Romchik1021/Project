# -*- coding: utf-8 -*-
import sys

INDEX_PATH = r"f:\Project\index.html"

with open(INDEX_PATH, "r", encoding="utf-8") as f:
    content = f.read()

start_marker = '// ══════════════════════════════════════════════════════════════════════\n    // МОРСКОЙ ТАМОЖЕННЫЙ АУКЦИОН: БАЗА 50+ АВТОМОБИЛЕЙ, ЛУТ И СОПЕРНИКИ'
end_marker = 'function generateGarageAuctionCar('

pos_start = content.find(start_marker)
pos_end = content.find(end_marker)

if pos_start == -1 or pos_end == -1:
    print("ERROR: Markers not found!")
    sys.exit(1)

block = content[pos_start:pos_end]

# Remove block from inside App
content = content[:pos_start] + content[pos_end:]

# Insert block before function App()
app_marker = "function App() {"
pos_app = content.find(app_marker)
if pos_app == -1:
    print("ERROR: function App() not found!")
    sys.exit(1)

content = content[:pos_app] + block.strip() + "\n\n    " + content[pos_app:]

# Defensive optional chaining in modal JSX
replacements = [
    ("containerAuction.manifest.icon", "containerAuction.manifest?.icon"),
    ("containerAuction.manifest.code", "containerAuction.manifest?.code"),
    ("containerAuction.manifest.name", "containerAuction.manifest?.name"),
    ("containerAuction.manifest.rarityColor", "containerAuction.manifest?.rarityColor"),
    ("containerAuction.manifest.rarity", "containerAuction.manifest?.rarity"),
    ("containerAuction.manifest.desc", "containerAuction.manifest?.desc"),
    ("БИТВА ЗА КОНТЕЙНЕРЫ <span className=\"text-amber-400\">({(containerAuction.totalPoolTarget).toLocaleString()} ₽)</span>",
     "БИТВА ЗА КОНТЕЙНЕРЫ <span className=\"text-amber-400\">({(containerAuction.totalPoolTarget || 8000000).toLocaleString()} ₽)</span>"),
    ("{containerAuction.ticketPrice.toLocaleString()}", "{(containerAuction.ticketPrice || 800000).toLocaleString()}"),
    ("const isPlayer = item.participant.isPlayer;", "const isPlayer = Boolean(item?.participant?.isPlayer);"),
    ("{item.participant.avatar} {item.participant.name.split(' ')[0]}",
     "{item?.participant?.avatar} {item?.participant?.name ? item.participant.name.split(' ')[0] : ''}"),
    ("const isPlayerTurn = cur && cur.participant.isPlayer;", "const isPlayerTurn = Boolean(cur?.participant?.isPlayer);"),
    ("cur?.participant.name", "cur?.participant?.name"),
    ("currentQueueStep]?.participant.isPlayer", "currentQueueStep]?.participant?.isPlayer"),
    ("const isPlayerOwner = owner && owner.isPlayer;", "const isPlayerOwner = Boolean(owner?.isPlayer);"),
    ("owner ? (isPlayerOwner ? 'ВЫ' : owner.name.split(' ')[0]) : 'Не выбран'",
     "owner ? (isPlayerOwner ? 'ВЫ' : (owner.name ? owner.name.split(' ')[0] : 'Бот')) : 'Не выбран'"),
    ("const isPlayerCar = cont.assignedTo && cont.assignedTo.isPlayer;", "const isPlayerCar = Boolean(cont?.assignedTo?.isPlayer);")
]

for old_str, new_str in replacements:
    if old_str in content:
        content = content.replace(old_str, new_str)
        print(f"Replaced: {old_str[:40]} -> {new_str[:40]}")
    else:
        print(f"Warning: pattern not found: {old_str[:40]}")

# Also ensure svhStorage in save load
save_load_marker = "garageCapacity: Math.min(105, p.player.garageCapacity || 2),"
if save_load_marker in content:
    replacement = save_load_marker + "\n                svhStorage: Array.isArray(p.player.svhStorage) ? p.player.svhStorage : (prev.svhStorage || []),"
    content = content.replace(save_load_marker, replacement, 1)
    print("Added safe svhStorage hydration on save load.")

with open(INDEX_PATH, "w", encoding="utf-8") as f:
    f.write(content)

print("fix_runtime_error.py completed successfully!")
