# V3.7 — Content Validation Script

V3.7 добавляет постоянную проверку контента, чтобы дальнейшие расширения карты/построек/юнитов не ломали игру скрыто.

---

## Новый npm script

```bash
npm run validate:content
```

Скрипт собирает `scripts/validate-content.ts` через esbuild и запускает проверку.

---

## Что проверяется

- duplicate ids для zones/units/structures/techs/heroes;
- симметричность links между зонами;
- минимум слотов V3.2+:
  - обычные зоны >= 40;
  - Death Egg >= 60;
- ссылки tech requirements;
- unlocksUnits / unlocksStructs;
- structure lineUnit;
- отрицательные цены;
- non-positive combat stats;
- стартовая экономика Mad:
  - production;
  - energy use;
  - assembly;
  - HQ slots.

---

## Текущий результат

```json
{
  "bad": 0,
  "warn": 0,
  "counts": {
    "zones": 28,
    "units": 28,
    "structs": 40,
    "techs": 22,
    "heroes": 11
  },
  "start": {
    "production": {
      "rings": 160,
      "scrap": 60,
      "science": 20,
      "chaos": 0,
      "energy": 20
    },
    "energyUse": 18,
    "assembly": 225,
    "hqSlots": 60
  }
}
```

---

## Почему это важно

После V3.2–V3.6 игра быстро растёт: новые зоны, связи, здания, массовое производство, Eggman hero state. Ручная проверка становится ненадёжной. Теперь перед релизами можно прогонять:

```bash
npm run validate:content
npx tsc --noEmit
npm run build
```
