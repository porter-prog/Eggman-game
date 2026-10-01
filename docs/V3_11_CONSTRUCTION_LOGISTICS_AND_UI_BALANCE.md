# V3.11 — Construction Logistics + Production/Deployment UI Balance

V3.11 решает две проблемы после масштабирования V3.2–V3.10:

1. После появления 40+ слотов и массовой стройки здания оставались мгновенными. Игрок мог за один ход застроить почти весь сектор, если хватало rings/scrap.
2. Производство показывало цену за 1 юнита, но не полную стоимость выбранного количества.
3. ForcePicker после добавления массовых кнопок стал слишком большим.

---

## 1. Новый лимит: construction crews

Добавлен отдельный лимит хода:

```text
🏗 construction
```

Он ограничивает строительство зданий, отдельно от:

- command points;
- unit assembly;
- resources;
- slots.

Теперь buildings требуют строительные очки. Это значит: супер-база всё ещё возможна, но она строится за несколько ходов, а не мгновенно.

---

## 2. Construction capacity

Добавлены engine functions:

```ts
constructionMax(s)
constructionLeft(s)
structBuildNeed(s, structId, count)
```

Стартовая новая игра Mad:

```text
🏗 21/21
```

Construction max растёт от:

- act;
- Death Egg progress;
- engineering techs;
- Mass Production;
- factories;
- mega factories;
- nano forges;
- shipyards;
- depots;
- command nodes.

---

## 3. Стоимость строительства зданий

`structBuildNeed()` учитывает:

- slots;
- energy complexity;
- fort complexity;
- assembly/intel complexity;
- resource cost;
- upkeep.

Пример sanity-check:

```text
start construction: 21/21
METAL PIT ×10 -> построено 3/10
остановка: не хватает строительных бригад
```

То есть массовая стройка теперь строит максимум, но не нарушает темп кампании.

---

## 4. UI infrastructure теперь показывает construction cost

Карточка здания показывает:

```text
1 шт: 🟡cost ⚙️cost · 🏗need · ⚡use · slots · можно N
```

`MAX` теперь ограничен не только ресурсами/слотами, но и construction crews.

---

## 5. HUD показывает construction crews

В верхнем HUD теперь есть:

```text
🏗 left/max
```

Игрок сразу видит, почему больше нельзя строить здания в этот ход.

---

## 6. Производство юнитов показывает полную цену заказа

В Build tab теперь строка заказа показывает total cost:

```text
заказ ×N: 🟡total ⚙️total 💠total · 🔧build · ⚡+energy · можно max
```

Это закрывает проблему: раньше игрок видел цену за 1, но не всегда понимал, сколько стоит выбранное количество.

---

## 7. ForcePicker стал компактнее

Окно штурма/переброски было слишком большим после добавления массовых кнопок.

Теперь быстрые controls:

```text
−100  −10  [точный ввод]  +10  +100  ALL
```

Кнопки `±1` убраны, потому что точный ввод уже позволяет поставить любое число до единицы. Модалка стала шире, строки ниже и меньше ломают экран.

---

## 8. Проверки

Проверено:

```bash
npx tsc --noEmit
npm run validate:content
npm run sim:balance
```

Validation:

```json
{
  "bad": 0,
  "warn": 0,
  "start": {
    "assembly": 225,
    "construction": 21,
    "hqSlots": 60
  }
}
```

## UI hotfix after screenshot inspection

- Personally re-ran the game through Puppeteer screenshots and added a reusable screenshot gallery workflow (`npm run screenshots`).
- Fixed the built-infrastructure list in dense bases: it now uses a readable single-column scrolled group list instead of cramped two-column truncated entries.
