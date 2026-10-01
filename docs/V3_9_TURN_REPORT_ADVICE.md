# V3.9 — Turn Report Strategic Advice

V3.9 добавляет в отчёт хода не только факты, но и рекомендации штаба: что делать с energy crisis, unrest, global threat, низким резервом и повреждённым Egg Mobile.

---

## Новая секция отчёта

В Turn Report появилась секция:

```text
РЕКОМЕНДАЦИИ ШТАБА
```

Она появляется только если есть проблемы.

---

## Какие советы даёт игра

### Energy crisis

Если `energyUse > production.energy`, отчёт предлагает:

- `EGG POWER PLANT`
- `EGG BATTERY`
- `CHAOS REACTOR`
- временно остановить массовую сборку.

### Unrest / rebellion risk

Если есть зоны с unrest >= 70%, отчёт показывает top hot zones и предлагает:

- Broadcast;
- Pacify;
- Barracks;
- Media Hub;
- усиление гарнизона.

### Global threat

Если global threat >= 75%, отчёт напоминает про:

- Egg Decoy;
- Counterintelligence;
- False Flag;
- Egg Prison;
- Broadcast Centers.

### Low reserve

Если reserve < 100, отчёт предлагает запустить массовую сборку дешёвых Badniks.

### Damaged Eggman

Если Egg Mobile integrity < 55%, отчёт советует держать Eggman на Death Egg для ремонта.

---

## Почему это важно

После V3.2+ игра стала масштабнее и сложнее. Игрок может одновременно иметь:

- тысячу Badniks;
- 40-slot base;
- brownout;
- uprising risk;
- Sonic/Shadow рейды;
- global threat crisis.

Без рекомендаций отчёт превращается в список проблем. Теперь он становится штабной сводкой с понятным next step.

---

## Проверки

Проверено:

- `npx tsc --noEmit`
