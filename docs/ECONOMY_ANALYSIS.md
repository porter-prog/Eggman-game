# Eggman Empire V3 — полный анализ экономики

Дата анализа: 2026-10-01  
Версия проекта: текущая ветка `arena/01a0f7f2-eggman-game` после V3 changes.

---

# 1. Краткая сводка

## Общий вывод

Экономика V3 **в целом стабильна и рабочая**, но она не полностью «ровная»: игра имеет чётко выраженные bottleneck-ресурсы на разных этапах.

### Главные bottlenecks

| Этап | Главный bottleneck | Вторичный bottleneck | Комментарий |
|---|---:|---:|---|
| Early / Act I | Science | Scrap | Без Mystic Ruins / Egg Lab исследования идут слишком медленно. Scrap решается Marble Zone + Scrapyard. |
| Act II | Energy | Science | Chemical/Casino дают ресурсы, но армия + структуры быстро съедают energy margin. |
| Act III | Energy + Chaos | Unrest control | Elite/air/heavy армия требует много энергии; Chaos нужен для late units. |
| Act IV/V | Energy + Death Egg funding | Threat/Unrest | Ring income становится сильным, но огромная армия и верфи требуют реакторов. |

## Самое важное

1. **Стартовая экономика стабильна.**  
   На старте: `+16 rings / +6 scrap / +3 science / 20 energy`, потребление `11`, запас энергии `+9`.

2. **Scrapyard слишком эффективен по прямому ROI, но это полезно.**  
   Стоит `42 rings`, даёт `+11 scrap/turn`. Это окупается очень быстро и решает early scrap starvation. Пока это скорее хорошо, чем плохо.

3. **Science без лабораторий критически медленная.**  
   При `+3 science/turn` первые 12 технологий по базовому маршруту занимают примерно `376` ходов.  
   При `+15 science/turn` — уже `76` ходов.  
   Значит, игра должна активно подталкивать игрока к Mystic Ruins, Ice Cap, Egg Lab, Hidden Palace, ARK.

4. **Energy — главный late-game ограничитель.**  
   Типовые mid/late сценарии с большой армией уходят в brownout, если игрок не строит Fusion Reactor / Egg Battery. Это стратегически правильно, но нужно лучше предупреждать игрока.

5. **Ring economy поздно становится очень сильной.**  
   Casino Night, Central City, Grand Metropolis и Skimmer дают большой денежный поток. Rings не должны быть главным поздним bottleneck; это нормально.

6. **Экономика сбалансирована как “infrastructure race”.**  
   Побеждает не тот, кто просто строит юнитов, а тот, кто вовремя строит energy/science/supply/unrest infrastructure.

## Итоговая оценка

| Параметр | Оценка | Комментарий |
|---|---:|---|
| Стартовая устойчивость | 8/10 | Запас энергии и ресурсов достаточный. |
| Early-game pacing | 6.5/10 | Может быть science bottleneck, но это лечится подсказками/целями. |
| Mid-game economy | 7/10 | Хорошая специализация, но energy риск резкий. |
| Late-game economy | 7/10 | Потолок ресурсов высокий, но energy требует планирования. |
| ROI зданий | 7.5/10 | Большинство зданий полезны, но Scrapyard очень сильный, Resort/Broadcast — стратегические, не прямые. |
| Unit economy | 7/10 | Ранние юниты эффективны; late units дорогие и energy-heavy. |
| Research pacing | 6/10 | Нужно больше UI-подсказок и, возможно, лёгкий science buff в Act I/II. |
| Прозрачность экономики для игрока | 5.5/10 | Формулы нормальные, но игроку нужно больше прогнозов и предупреждений. |

---

# 2. Методика анализа

Анализ сделан по текущим данным игры:

- `src/game/data.ts`
  - зоны;
  - юниты;
  - здания;
  - технологии;
  - герои;
  - doctrines.
- `src/game/engine.ts`
  - `production()`;
  - `energyUse()`;
  - `intelIncome()`;
  - `assemblyMax()`;
  - `unitCost()`;
  - `endTurn()`.

Использовались три типа проверки:

1. **Статический анализ данных** — доходы зон, стоимость зданий, стоимость юнитов, tech costs.
2. **Типовые экономические сценарии** — старт, Act I, Act II, Act III, Act IV/V.
3. **Heuristic weighted ROI** — условная оценка ценности ресурсов для сравнения зданий.

## Условные веса ресурсов для ROI

Для таблиц ROI использовалась не игровая конверсия, а аналитическая эвристика:

| Ресурс | Условный вес |
|---|---:|
| rings | 1 |
| scrap | 3 |
| science | 8 |
| chaos | 35 |
| intel | 18 |
| energy capacity | 6 |
| assembly | 20 |

Это не должно восприниматься как «истина баланса», но помогает сравнить здания разных типов.

---

# 3. Формула экономики

## 3.1. Production

Текущая формула:

```ts
p.rings += zone.yields.rings * supplyCut
p.scrap += zone.yields.scrap * supplyCut
p.science += zone.yields.science * supplyCut
p.chaos += zone.yields.chaos
p.energy += zone.energy

for structures:
  rings/scrap/science affected by supplyCut
  chaos not affected by supplyCut
  energy not affected by supplyCut

rings/scrap *= (1 + incomeMods) * difficultyIncome
science *= (1 + incomeMods + scienceMods)
chaos += techMods.chaos
energy += techMods.energy
```

## 3.2. Важная особенность

Supply penalty влияет на:

- rings;
- scrap;
- science.

Но **не влияет** на:

- chaos;
- energy;
- intel.

### Последствие

Можно получить полный chaos/energy output из отрезанной зоны. Это может быть допустимо как «энергия идёт по автономной сети», но с точки зрения большой стратегии это потенциальный exploit.

### Рекомендация

В V4 рассмотреть:

- energy from unsupplied zones: `50–75%` output;
- chaos from unsupplied zones: `75%` output или риск chaos leak;
- intel from unsupplied Black Site: либо полный, либо риск раскрытия.

---

# 4. Стартовая экономика

## 4.1. Start state на Mad difficulty

| Показатель | Значение |
|---|---:|
| Starting rings | 360 |
| Starting scrap | 85 |
| Starting science | 12 |
| Starting chaos | 0 |
| Starting reserve | 3 Motobug, 2 Chopper, 2 Crabmeat |
| HQ structures | Robo-Factory, Egg Battery |
| Income rings | +16 |
| Income scrap | +6 |
| Income science | +3 |
| Energy production | 20 |
| Energy use | 11 |
| Energy margin | +9 |
| Assembly | 6 |
| Command points | 3 |

## 4.2. Вывод

Стартовая экономика здоровая:

- игрок не уходит в brownout сразу;
- есть запас на несколько дешёвых юнитов;
- есть базовая assembly infrastructure;
- Act I objective «построить Robo-Factory» уже выполнен, поэтому ранняя игра быстрее.

## 4.3. Возможный риск

Так как Robo-Factory уже построен на старте, игрок может не научиться строительству зданий через objective. Это UX-риск, не экономический.

### Рекомендация

Добавить tutorial hint:

> «Robo-Factory уже работает на Death Egg. Следующий шаг — построить Scrapyard или Skimmer в захваченной зоне».

---

# 5. Difficulty multipliers

На старте:

| Difficulty | Rings | Scrap | Science | Energy |
|---|---:|---:|---:|---:|
| Genius | 19 | 7 | 3 | 20 |
| Mad | 16 | 6 | 3 | 20 |
| Lord | 14 | 5 | 3 | 20 |

## Вывод

Difficulty влияет на rings/scrap, но не на science/energy.

Это хорошее решение:

- Lord difficulty режет материальную экономику;
- research остаётся доступным, чтобы игрок мог компенсировать сложность технологиями;
- energy одинаковая, поэтому Lord не превращается в brownout simulator.

---

# 6. Анализ зон

## 6.1. Топ экономических зон по условной ценности

| Zone | Act | Rings | Scrap | Science | Chaos | Energy | Slots | Econ score |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Hidden Palace | 3 | 0 | 0 | 9 | 1 | 3 | 2 | 125 |
| Lava Reef | 3 | 0 | 25 | 0 | 0 | 8 | 3 | 123 |
| Chemical Plant | 2 | 0 | 21 | 2 | 0 | 3 | 3 | 97 |
| Ice Cap | 2 | 6 | 0 | 6 | 0 | 1 | 2 | 60 |
| Rail Canyon | 2 | 7 | 13 | 0 | 0 | 2 | 2 | 58 |
| Mystic Ruins | 1 | 8 | 0 | 5 | 0 | 1 | 3 | 54 |
| Marble Zone | 1 | 4 | 11 | 0 | 0 | 2 | 2 | 49 |
| Casino Night | 2 | 36 | 0 | 0 | 0 | 2 | 3 | 48 |
| Aquatic Ruin | 1 | 13 | 5 | 0 | 0 | 1 | 2 | 34 |
| Green Hill | 1 | 11 | 3 | 0 | 0 | 1 | 2 | 26 |

## 6.2. Выводы по зонам

### Mystic Ruins — критически важна

Mystic Ruins доступна с Act I, даёт:

- `+5 science`;
- 3 slots;
- Emerald.

Экономически это одна из сильнейших ранних зон. Если игрок её игнорирует, science pacing становится слишком медленным.

### Marble Zone — правильный early scrap anchor

Marble даёт `+11 scrap`, что сильно помогает early production.

### Chemical Plant — mid-game промышленный must-have

`+21 scrap +2 science`, 3 slots. Это один из лучших Act II economic targets.

### Casino Night — rings engine

`+36 rings`, 3 slots. Позволяет финансировать операции, строительство и Death Egg.

### Lava Reef — energy/scrap powerhouse

`+25 scrap +8 energy`, 3 slots. Очень важна для mid-game stability.

### Hidden Palace — science/chaos spike

Даёт science+chaos, то есть ускоряет late tech и elite units.

## 6.3. Balance concern

Act I objectives требуют Green Hill + Marble, но не Mystic Ruins. Поэтому неопытный игрок может выйти в Act II со слабым science economy.

### Рекомендация

Один из вариантов:

- добавить optional objective в Act I: «Разведать Mystic Ruins»;
- или добавить briefing warning: «Mystic Ruins accelerates research»;
- или сделать Act II objective требующим любую science zone/lab.

---

# 7. Анализ зданий и ROI

## 7.1. ROI таблица

| Structure | Cost | Yield | Weighted payback | Direct payback | Вывод |
|---|---:|---|---:|---:|---|
| Scrapyard | 42R | +11 scrap | 1.3 | 1.3 | Очень сильный early building. |
| Egg Battery | 40R + 6S | +6 energy | 1.6 | — | Отличная emergency-energy структура. |
| Robo-Factory | 60R + 12S | +3 assembly | 1.6 | — | Экономически обязательна, но требует energy upkeep. |
| Fusion Reactor | 92R + 26S | +15 energy | 1.9 | — | Лучший energy scaling. |
| Egg Lab | 80R + 16S | +5 science | 3.2 | 3.2 | Essential для tech pacing. |
| Black Site | 100R + 18S | +2 science, +1 intel | 4.5 | 4.5 | Хорошая hybrid структура. |
| Casino Skimmer | 72R + 4S | +17 rings | 4.9 | 4.9 | Хороший money ROI. |
| Radar Station | 68R + 10S | +1 intel | 5.4 | 5.4 | Не прямой income, но сильная utility. |
| Orbital Shipyard | 180R + 55S | +8 scrap, +2 assembly, +Death Egg | 5.4 | 14.4 | Отличная late-game стратегическая структура. |
| Chaos Vault | 170R + 40S | +2 science, +1 chaos | 5.7 | 5.7 | Хорошая late chaos/science структура. |
| Chaos Extractor | 150R + 38S | +1 chaos | 7.5 | 7.5 | Дорогой, но нужен для elite/late. |
| Egg Resort | 130R + 20S | +12 rings, unrest reduction | 15.8 | 15.8 | Плохой direct ROI, хороший stability tool. |
| Broadcast Center | 96R + 16S | +6 rings, threat/unrest control | 24.0 | 24.0 | Direct ROI плохой, strategic ROI высокий. |

## 7.2. Сильные здания

### Scrapyard

Очень сильное здание. Стоит только rings и даёт scrap. Это ускоряет производство армии и инфраструктуры.

**Риск:** если игрок понимает эффективность, он почти всегда строит Scrapyard первым в любой экономической зоне.

**Вердикт:** пока оставить, потому что scrap — главный early bottleneck. Но в V4 можно добавить:

- diminishing returns;
- regional bonus вместо универсальности;
- Foundry как upgrade path.

### Egg Battery / Fusion Reactor

Хорошая пара:

- Battery — emergency early fix;
- Reactor — long-term efficient energy.

Баланс хороший.

### Egg Lab

Очень важна. Без Lab research слишком медленный.

**Рекомендация:** UI должен явно показывать: «current research will complete in X turns».

### Broadcast Center / Egg Resort

По прямому доходу выглядят слабо, но это нормально: они покупают stability.

**Проблема:** игрок может не понимать их ценность.

**Рекомендация:** в UI показывать ожидаемый эффект:

```text
Unrest growth in this zone: 7.2 → 1.2
Global threat change: +2.1 → +1.3
```

---

# 8. Energy economy

## 8.1. Старт

- Production: 20
- Use: 11
- Margin: +9

Старт здоровый.

## 8.2. Типовые сценарии

| Scenario | Energy | Use | Margin | Status |
|---|---:|---:|---:|---|
| S0 Start | 20 | 11 | +9 | Stable |
| S1 Act I economy | 29 | 20 | +9 | Stable |
| S2 Act II industry army | 46 | 58 | −12 | Brownout |
| S3 Act III chaos/science army | 80 | 112 | −32 | Brownout |
| S4 Late empire army | 121 | 202 | −81 | Severe brownout |

## 8.3. Интерпретация

Энергия стабильна только если игрок регулярно строит energy infrastructure.

Типовой mid-game армейский состав быстро приводит к brownout. Это хорошо как стратегическое ограничение, но плохо, если игрок не предупреждён заранее.

## 8.4. Max ceiling

Если все зоны захвачены:

- Base all-zone energy: 72
- All Battery fill: 358 energy, use 46, margin +312
- All Reactor fill: 772 energy, use 0, margin +772

То есть проблема не в низком потолке, а в том, что игрок должен сознательно инвестировать в энергосеть.

## 8.5. Рекомендации

### Immediate UX

- End Turn warning при margin < 0.
- BuildTab подсказка:
  - «ваша текущая очередь юнитов добавит +X upkeep»;
  - «после постройки будет margin −Y».

### Balance

- Оставить energy pressure как core mechanic.
- Возможно немного снизить upkeep некоторых late structures или дать tech `DISTRIBUTED GRID` раньше/дешевле.

### Formula concern

Out-of-supply energy currently works at 100%. Для V4 стоит подумать о `energyCut`.

---

# 9. Research economy

## 9.1. Research pacing

Оценка времени завершения базового маршрута технологий при постоянном science income.

| Science / turn | Eng1 | Robotics1 | Chaos1 | Intel1 | Eng2 | Robotics2 | MassProd | Chaos2 | Logistics | Eng3 | Robotics3 | Control |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| +3 | 6 | 16 | 32 | 53 | 79 | 102 | 145 | 186 | 223 | 272 | 319 | 376 |
| +8 | 2 | 6 | 12 | 20 | 30 | 38 | 55 | 70 | 84 | 102 | 120 | 141 |
| +15 | 2 | 4 | 7 | 11 | 16 | 21 | 29 | 38 | 45 | 55 | 64 | 76 |
| +25 | 1 | 2 | 4 | 7 | 10 | 13 | 18 | 23 | 27 | 33 | 39 | 46 |
| +40 | 1 | 2 | 3 | 4 | 6 | 8 | 11 | 14 | 17 | 21 | 24 | 29 |

## 9.2. Вывод

Science income `+3` абсолютно недостаточен для нормальной кампании.

Игра должна ожидать, что игрок:

- берёт Mystic Ruins;
- строит Egg Lab;
- берёт Ice Cap / Hidden Palace;
- строит Black Site / Chaos Vault;
- выбирает Pure Science doctrine или science infrastructure.

## 9.3. Риск

Act IV objective требует 9 technologies. Если игрок игнорирует science, он застрянет.

### Рекомендации

1. Показывать ETA исследования.
2. Добавить warning, если science income низкий:

```text
Научный отдел предупреждает: текущий проект завершится через 24 хода. Постройте Egg Lab или захватите Mystic Ruins.
```

3. Рассмотреть небольшое усиление HQ science: `+3 → +4` или раннюю story reward после Act I: `+science grant`.

---

# 10. Rings / Scrap economy

## 10.1. Rings

Rings на старте достаточно. В mid/late они становятся сильными благодаря:

- Green Hill;
- Aquatic Ruin;
- Casino Night;
- Central City;
- Grand Metropolis;
- Skimmer;
- difficulty multiplier.

### Вердикт

Rings economy хорошая. Она не слишком жёсткая и даёт игроку ощущение роста.

## 10.2. Scrap

Scrap ограничивает:

- buildings;
- medium/heavy units;
- reactors;
- late infrastructure.

Marble + Chemical + Lava Reef + Scrapyard хорошо закрывают эту проблему.

### Вердикт

Scrap economy хорошая, но Scrapyard очень мощный. Это допустимо, потому что без него игрок может задохнуться.

---

# 11. Chaos economy

## 11.1. Источники

- zones: Angel Island, Hidden Palace, ARK;
- Chaos Extractor;
- Chaos Vault;
- tech mods;
- Emerald extraction gives +2 chaos.

## 11.2. Потребители

- Metal Sonic;
- Egg Emperor;
- Egg Dragoon;
- Gemerl;
- Death Egg Robot;
- Eclipse Strike;
- late operations.

## 11.3. Вывод

Chaos economy работает как intended late-game limiter.

Но есть два риска:

1. Если игрок не строит Extractor/Vault, elite tech unlocks могут казаться бесполезными.
2. Chaos from unsupplied zones currently ignores supply cut.

### Рекомендация

Добавить UI warning:

```text
Metal Sonic unlocked, but Chaos income is 0. Build Chaos Extractor.
```

---

# 12. Intel economy

## 12.1. Источники

- Egg Intelligence tech: +1 intel/turn;
- Radar Station: +1 intel;
- Black Site: +1 intel;
- possibly events.

## 12.2. Потребители

- Pacify;
- Counterintelligence;
- spy operations.

## 12.3. Вывод

Intel economy пока лёгкая, но полезная. Она не перегружает игрока.

### Проблема

Intel appears later and может быть недооценён игроком.

### Рекомендация

В OpsTab показывать:

```text
Intel income: +2/turn
Best use now: Counterintelligence, Pacify high-unrest sector
```

---

# 13. Unit economy

## 13.1. Ранние юниты

Топ ранней efficiency:

| Unit | Cost | Upkeep | Build | Power/cost | Вывод |
|---|---:|---:|---:|---:|---|
| Motobug | 14R | 1 | 1 | 50 | Очень дешёвый filler. |
| Chopper | 16R | 1 | 1 | 50 | Отличный water/cheap unit. |
| Crabmeat | 24R +2S | 1 | 1 | 43.3 | Лучший early defender. |
| Coconuts | 22R +1S | 1 | 1 | 40 | Хороший recon filler. |
| Egg Pawn | 48R +5S | 2 | 2 | 34.9 | Хорошая mid baseline infantry. |

## 13.2. Вывод

Early unit economy хорошая:

- дешёвые юниты эффективны;
- Crabmeat даёт хорошую оборону;
- Egg Pawn логично сильнее, но дороже;
- air units сильны, но energy expensive.

## 13.3. Late unit pressure

Late units имеют большой upkeep. Это делает energy инфраструктуру обязательной.

### Вердикт

Это правильно, если UI предупреждает игрока.

---

# 14. Assembly economy

## 14.1. Start

- Base assembly: 3
- HQ Robo-Factory: +3
- Total: 6

## 14.2. Scaling

- Factory: +3 assembly
- Eng1: +3
- Mass Production: +4
- Shipyard: +2
- Pure Science doctrine: +2

## 14.3. Вывод

Assembly economy хорошая:

- старт даёт достаточно для early production;
- factories важны;
- engineering path сильно ускоряет армию;
- late shipyards помогают Death Egg и production.

## 14.4. Возможный риск

Factory даёт мощный assembly boost за низкую цену, но имеет upkeep 3. Это создаёт правильный tradeoff: производство vs energy.

---

# 15. Типовые сценарии экономики

## 15.1. Scenario table

| Scenario | Rings | Scrap | Science | Chaos | Intel | Energy | Use | Margin | Assembly | CP | Вывод |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| S0 Start | 16 | 6 | 3 | 0 | 0 | 20 | 11 | +9 | 6 | 3 | Stable |
| S1 Act I basic economy | 50 | 33 | 3 | 0 | 0 | 29 | 20 | +9 | 12 | 3 | Stable, но science низкая |
| S2 Act II industry army | 120 | 80 | 11 | 1 | 1 | 46 | 58 | −12 | 18 | 3 | Economy rich, energy unstable |
| S3 Act III chaos/science | 169 | 143 | 67 | 4 | 2 | 80 | 112 | −32 | 22 | 4 | Strong economy, energy bottleneck |
| S4 Act IV/V late empire | 345 | 188 | 120 | 11 | 3 | 121 | 202 | −81 | 32 | 5 | Huge economy, severe energy pressure |

## 15.2. Интерпретация

Проблема не в общем доходе. Доходы растут хорошо.

Проблема в том, что **energy use армии и инфраструктуры растёт быстрее, чем пассивная energy production**, если игрок не строит специальные energy structures.

Это хороший стратегический bottleneck, но он должен быть хорошо объяснён.

---

# 16. Стабильность экономики

## 16.1. Стабильные элементы

- rings scaling;
- scrap recovery через Scrapyard/Chemical/Lava;
- assembly scaling;
- late resource ceiling;
- difficulty multipliers;
- стартовый запас.

## 16.2. Уязвимые элементы

### Energy shocks

Игрок может быстро построить сильную армию и внезапно уйти в brownout.

### Science starvation

Если игрок не берёт science zones и labs, research pacing становится очень медленным.

### Hidden value buildings

Broadcast Center / Resort / Radar имеют неочевидную ценность.

### Unsupplied exploit

Chaos/energy/intel не режутся supply penalty.

### Research consumes all science

Активный research съедает science bank на endTurn, поэтому science-cost operations требуют паузы/накопления. Это стратегически интересно, но плохо объяснено.

---

# 17. Баланс: что менять, а что не трогать

## 17.1. Не трогать пока

### Scrapyard

Да, ROI очень высокий, но он чинит early scrap bottleneck.

### Fusion Reactor / Egg Battery

Баланс пары хороший.

### Rings income late-game

Поздний денежный поток должен быть высоким, иначе Death Egg funding будет душным.

### Chaos as late bottleneck

Работает хорошо.

## 17.2. Улучшить обязательно

### UI/UX для energy

Добавить:

- projected energy after building units;
- warning on build if it causes brownout;
- End Turn warning if energy margin < 0.

### UI/UX для research

Добавить:

- turns-to-complete;
- science income warning;
- recommendation to build Egg Lab.

### UI/UX для strategic buildings

Показывать эффект Broadcast/Resort/Radar в цифрах:

- unrest growth before/after;
- threat relief;
- hero raid chance effect.

## 17.3. Рассмотреть баланс-изменения

| Изменение | Приоритет | Риск |
|---|---:|---|
| HQ science +3 → +4 | Средний | Ускорит early research, может облегчить Genius/Mad. |
| Act I optional Mystic Ruins objective | Высокий | Может удлинить Act I, но улучшит обучение. |
| Supply penalty for energy/chaos | Средний | Усложнит игру; нужно аккуратно. |
| Lower upkeep некоторых late buildings | Низкий | Может ослабить energy layer. |
| Broadcast Center direct rings +6 → +8 | Низкий | Сделает его менее «скрыто полезным». |
| Egg Resort cost 130/20 → 110/18 | Средний | Сделает stability play привлекательнее. |

---

# 18. Рекомендации по V4 economy work

## 18.1. Самые важные задачи

1. **End Turn economy warning modal**
   - brownout;
   - high unrest;
   - idle research;
   - unused assembly;
   - low science.

2. **Research ETA**
   - показывать turns remaining в LabTab и HUD.

3. **Energy forecast**
   - при строительстве юнитов показывать future upkeep.

4. **Zone economy breakdown**
   - income from zone;
   - income from structures;
   - supply cut;
   - difficulty multiplier.

5. **Unrest growth breakdown**
   - base;
   - Amy;
   - unsupplied;
   - barracks/media/resort.

6. **Strategic building value display**
   - Broadcast/Resort/Radar должны показывать не только description, а точное влияние.

7. **Supply penalty review**
   - решить, должны ли energy/chaos/intel страдать от out-of-supply.

8. **Economic advisor Orbot**
   - «Ваш limiting resource: energy»;
   - «Ваш research ETA слишком длинный»;
   - «Build Lab in Mystic Ruins».

---

# 19. Краткий executive summary

Экономика V3 уже не сломана. Она имеет понятную стратегическую структуру:

- **rings** становятся сильными к mid/late-game;
- **scrap** ограничивает early military growth, но решается Marble/Chemical/Scrapyard;
- **science** — главный early/mid bottleneck;
- **energy** — главный mid/late bottleneck;
- **chaos** — late elite limiter;
- **intel** — полезный, но пока лёгкий secondary resource;
- **assembly** — хороший production throttle.

Главная проблема не столько в числах, сколько в **прозрачности**. Игроку нужно лучше видеть:

- почему research идёт медленно;
- почему случился brownout;
- какие здания реально стабилизируют unrest/threat;
- какой ресурс сейчас ограничивает империю.

Если добавить прогнозы, предупреждения и breakdown-таблицы, экономика станет ощущаться не случайной, а стратегической.

## Финальный вердикт

**Стабильность:** средне-высокая.  
**Баланс:** хороший фундамент, но требует UX-прозрачности и точечной настройки science/energy.  
**Самая опасная проблема:** игрок может не понять, что проигрывает экономически задолго до военного поражения.  
**Лучшее направление улучшения:** не резать/бафать всё подряд, а дать игроку экономическую разведку и прогнозы.
