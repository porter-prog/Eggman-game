# V3.10 — Balance Simulation Script

V3.10 добавляет постоянный headless simulation script для быстрых проверок баланса после крупных правок.

---

## Новый npm script

```bash
npm run sim:balance
```

Скрипт:

- запускает несколько seeded simulations;
- автоматически закрывает cutscenes/events;
- строит базовую экономику;
- производит Badniks;
- пытается применять Eggman strike;
- атакует доступные зоны;
- выводит таблицу результатов.

---

## Что сейчас показывает

Пример текущего результата на 5 seed × 35 turns:

- поражений нет;
- бот часто стагнирует в Act II;
- global threat поднимается высоко;
- наивный бот плохо управляет unrest / operations / research / hero pressure.

Это не означает, что кампания непроходима для игрока: bot намеренно простой. Но это полезный warning: дальше стоит улучшать AI/подсказки/темп Act II и инструменты контроля unrest/threat.

---

## Почему это важно

После V3.2+ баланс стал намного сложнее:

- 28 зон;
- 40 buildings;
- массовые армии;
- герои-super units;
- Eggman как player hero;
- energy/unrest/threat economy.

Ручного smoke-check уже недостаточно. `sim:balance` даёт быстрый regression check: игра не падает, экономика не уходит в NaN, turns идут, major systems взаимодействуют.

---

## Проверки

Проверено:

- `npx tsc --noEmit`
- `npm run sim:balance`
