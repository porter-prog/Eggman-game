# V3.2 — Scale Patch: Eggman Empire должна ощущаться как империя

Причина патча: V3/V3.1 всё ещё ощущалась слишком маленькой. Игрок строил 1–2 здания в зоне, 1 casino, 1 lab, 1 turret, несколько бадников — и дальше ждал ресурс. Это не Eggman Empire. Нужны супер-базы, массовые армии, десятки построек, индустриальная экономика и реальные применения Intel/Chaos.

---

## 1. Масштаб карты

Было:

- 17 зон.

Стало:

- 28 зон.

Добавлены новые сектора:

- `SPRING YARD`
- `LABYRINTH ZONE`
- `STAR LIGHT`
- `OIL OCEAN`
- `METROPOLIS ZONE`
- `STUDIOPOLIS`
- `HYDROCITY`
- `SANDOPOLIS`
- `FLYING BATTERY`
- `LOST WORLD`
- `EGG FLEET`

Карта теперь должна ощущаться ближе к мировой кампании, а не к короткой цепочке точек.

---

## 2. Слоты строительства

Было:

- обычно 2–4 слота в зоне;
- почти сразу упираешься в лимит;
- супер-базу построить невозможно.

Стало:

- обычная зона: минимум `40` слотов;
- `DEATH EGG`: стартует с `60` слотов;
- каждая построенная секция `DEATH EGG` добавляет `+6` слотов штабу.

То есть Death Egg теперь не просто `% готовности`, а реально расширяющаяся база.

---

## 3. Убран запрет на повтор зданий

Было:

- нельзя построить два одинаковых здания в одной зоне.

Стало:

- можно строить много mines, factories, labs, turrets, casino/revenue buildings и специальных линий.

Это главное изменение для супер-баз. Теперь можно сделать промышленную зону, оборонный узел, научный город, разведывательный центр или ring economy sector.

---

## 4. Построек стало намного больше

Было:

- 20 типов построек.

Стало:

- 40 типов построек.

Добавлены, среди прочего:

- `RING MINE`
- `METAL PIT`
- `DEEP CORE MINE`
- `EGG POWER PLANT`
- `CHAOS REACTOR`
- `CHAOS AMPLIFIER`
- `COMMAND NODE`
- `SURVEILLANCE GRID`
- `MEGA ROBO-FACTORY`
- `NANO FORGE`
- `MOTOBUG LINE`
- `CHOPPER DOCKS`
- `GROUND BADNIK LINE`
- `AIR BADNIK HANGAR`
- `HEAVY CHASSIS LINE`
- `ARTILLERY FOUNDRY`
- `ELITE FRAME BAY`
- `EGG SHIELD WALL`
- `MISSILE SILO`
- `PROPAGANDA SPIRE`

---

## 5. Специализированные конвейерные линии

Добавлены buildings, которые ускоряют производство конкретных роботов или ролей:

- `MOTOBUG LINE`: Motobug требуют на `55%` меньше сборочных очков.
- `CHOPPER DOCKS`: Chopper требуют на `55%` меньше сборочных очков.
- `GROUND BADNIK LINE`: ground units требуют на `25%` меньше сборочных очков.
- `AIR BADNIK HANGAR`: air units требуют на `25%` меньше сборочных очков.
- `HEAVY CHASSIS LINE`: heavy units требуют на `30%` меньше сборочных очков.
- `ARTILLERY FOUNDRY`: artillery units требуют на `28%` меньше сборочных очков.
- `ELITE FRAME BAY`: elite units требуют на `20%` меньше сборочных очков.

Линии суммируются, но общий бонус ограничен `75%`, чтобы производство не становилось полностью бесплатным по assembly.

---

## 6. Массовое производство бадников

В Build tab теперь можно задавать точное количество:

- `−1`
- `−10`
- ручной числовой ввод;
- `+1`
- `+10`
- `+100`
- `MAX`.

Лимит одного заказа: `100000`.

То есть можно построить:

- 1 Motobug;
- 37 Motobugs;
- 1000 Motobugs;
- 10000 Motobugs;
- всё, что позволяет экономика.

Выбор до единицы сохранён.

---

## 7. Экономика переведена в большие числа

Новая игра стартует с индустриальным запасом:

- `8000 rings`
- `5000 scrap`
- `260 science`
- `25 chaos`
- `25 intel`
- стартовый резерв: `120 Motobug`, `60 Chopper`, `80 Crabmeat`, `30 Caterkiller`.

Доходы rings/scrap/science масштабированы вверх через production scale.

---

## 8. Старые сейвы автоматически масштабируются

Чтобы текущая Act II игра не осталась в старой маленькой экономике, добавлена V3.2 migration:

- rings/scrap/science масштабируются вверх;
- chaos/intel получают стартовый стратегический резерв;
- reserve и garrisons масштабируются примерно в `×25`;
- миграция помечается, чтобы не применяться повторно.

---

## 9. Intel больше не бесполезна

Intel теперь полезна не только для операций.

Она даёт пассивный tactical battle bonus:

- до `+18%` к боевой эффективности;
- также снижает потери через casualty control.

То есть разведка теперь — это не просто ресурс для кнопки, а преимущество планирования.

Также появились новые источники Intel:

- `COMMAND NODE`
- `SURVEILLANCE GRID`
- `PROPAGANDA SPIRE`
- старые radar/black site/media tools.

---

## 10. Chaos больше не бесполезен

Chaos теперь:

- даёт пассивный battle reserve bonus до `+22%`;
- снижает потери вместе с Intel;
- нужен для поздних секций `DEATH EGG`;
- нужен для elite units;
- нужен для chaos operations;
- производится и усиливается через `CHAOS REACTOR` / `CHAOS AMPLIFIER`.

То есть Chaos стал стратегическим топливом, а не декоративным счётчиком.

---

## 11. Энергия адаптирована под массовые армии

Старый upkeep `1 энергия за каждого маленького Badnik` ломал масштаб: 300 стартовых бадников сразу давали brownout.

Теперь unit upkeep считается батальонно:

```text
ceil(unitUpkeep * count / 25)
```

Структуры всё ещё потребляют энергию напрямую.

Это позволяет иметь сотни/тысячи малых badniks, но большие армии всё равно требуют power plants, batteries и reactors.

---

## 12. Вражеская оборона масштабирована

Чтобы новые армии не сносили карту мгновенно, defense вражеских зон умножен на масштабный коэффициент.

Пример sanity-check:

- `GREEN HILL` defense теперь около `990` на Mad.
- стартовая армия уже большая, но не бесконечная.

---

## 13. Проверки

Проверено:

- `npx tsc --noEmit` — проходит;
- `npm run build` — проходит;
- standalone HTML обновлён: `release/eggman-empire-v3.html`.

Sanity-check новой игры:

```json
{
  "zones": 28,
  "structures": 40,
  "units": 28,
  "start": {
    "rings": 8000,
    "scrap": 5000,
    "science": 260,
    "chaos": 25,
    "intel": 25,
    "reserve": {
      "motobug": 120,
      "chopper": 60,
      "crabmeat": 80,
      "caterkiller": 30
    }
  },
  "income": {
    "rings": 160,
    "scrap": 60,
    "science": 20,
    "chaos": 0,
    "energy": 20
  },
  "energyUse": 18,
  "assembly": 225,
  "hqSlots": 60,
  "greenDef": 990,
  "motobug100Build": 100,
  "eggwalker100Build": 200
}
```
