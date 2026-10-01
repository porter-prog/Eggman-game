# Eggman Empire V3 — повторный пересчёт экономики: юниты, операции, Casino Skimmer, потери, события

Дата: 2026-10-01  
Файлы анализа:

- `src/game/data.ts`
- `src/game/engine.ts`
- `src/game/events.ts`
- полный CSV исходов событий: `docs/EVENT_ECONOMY_OUTCOMES.csv`

---

# 0. Краткая сводка

## Главные выводы после повторного пересчёта

1. **Цены юнитов в целом логичны**, но ранние дешёвые юниты намного эффективнее по raw power/cost, чем late units. Это нормально, если late units — это не «дешёвая сила», а anti-hero/elite/final tools.

2. **Успешные штурмы слишком кровавые.** Даже при победе с атакой в 1.5 раза выше обороны средние потери атакующего около `46–47%`. При атаке в 2 раза выше — около `40%`. Это очень дорого и напрямую влияет на экономику армии.

3. **Провал штурма почти катастрофа.** Потери атакующего при поражении `48–66%`, средне около `57%`. Это честно для стратегии, но игроку обязательно нужен battle forecast.

4. **Операции ранней игры дорогие относительно стартового дохода.** Например Broadcast стоит `90 rings`, то есть примерно `5.6 стартовых ходов дохода`. Но большинство операций реально используются mid-game, где доход уже намного выше.

5. **Pacify и Counterintelligence очень эффективны после Intel1.** Они дешёвые по rings и дают сильный контроль unrest/threat, но ограничены intel resource. Это хороший баланс, если intel income остаётся низким.

6. **False Flag очень сильная операция.** Ожидаемая угроза даже с риском остаётся выгодной: 75% на `−25 threat`, 25% на `+14 threat`, математическое ожидание около `−15.25 threat`, плюс `−12 unrest` во всех секторах. Возможно стоит добавить intel cost или cooldown.

7. **Casino Skimmer: максимум 1 на локацию.** Код запрещает дублировать один и тот же structure id в секторе. Значит даже если в Casino Night 3 слота, построить 3 Casino Skimmer нельзя. Максимум 1.

8. **Casino Skimmer можно построить вообще в любой зоне, включая Death Egg / Hidden Palace / ARK.** Это может быть тематически странно. Нужно решить: это casino, tax skimmer или revenue office?

9. **Экономика событий имеет сильные late-game перекосы**, потому что многие choices меняют unrest во всех owned zones. Чем больше империя, тем сильнее эффект. Это может быть хорошо, но некоторые события становятся слишком мощными.

10. **Emerald Rumor потенциально слишком сильный.** За `80 rings` можно получить `+1 Emerald +2 chaos` с шансом 55%. Это может обходить территориальную Emerald economy.

---

# 1. Проверка цен юнитов

## 1.1. Формула скидок

`unitCost()` сейчас:

```ts
const disc = (eng1 ? 0.85 : 1) * (1 - m.unitDiscount)
```

Источники скидок:

- `eng1 / Assembly Optimization`: `0.85` multiplier;
- `Mass Production`: `unitDiscount +0.1`;
- `Iron Fist doctrine`: `unitDiscount +0.1`.

Итоговые сценарии:

| Scenario | Multiplier for rings/scrap |
|---|---:|
| Base | 100% |
| Eng1 | 85% |
| Eng1 + Mass Production | 76.5% |
| Eng1 + Mass Production + Iron Fist | 68% |

Chaos cost **не снижается**.

## 1.2. Полная таблица цен юнитов

Формат цены: `rings/scrap/chaos`.

| Unit | Tech | Role | Atk/Def | Upkeep | Build | Base R/S/C | Eng1 | Eng1+MassProd | Max discount | Eff base |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| MOTOBUG | — | recon | 4/3 | 1 | 1 | 14/0/0 | 12/0/0 | 11/0/0 | 10/0/0 | 50 |
| CHOPPER | — | water | 5/3 | 1 | 1 | 16/0/0 | 14/0/0 | 12/0/0 | 11/0/0 | 50 |
| COCONUTS | — | recon | 5/5 | 1 | 1 | 22/1/0 | 19/1/0 | 17/1/0 | 15/1/0 | 40 |
| CRABMEAT | — | ground | 6/7 | 1 | 1 | 24/2/0 | 20/2/0 | 18/2/0 | 16/1/0 | 43.33 |
| CATERKILLER | — | ground | 8/4 | 1 | 1 | 27/3/0 | 23/3/0 | 21/2/0 | 18/2/0 | 33.33 |
| BUZZ BOMBER | — | air | 9/4 | 2 | 2 | 32/3/0 | 27/3/0 | 24/2/0 | 22/2/0 | 31.71 |
| NEWTRON | — | air | 8/6 | 1 | 1 | 36/4/0 | 31/3/0 | 28/3/0 | 24/3/0 | 29.17 |
| EGG PAWN | — | ground | 10/12 | 2 | 2 | 48/5/0 | 41/4/0 | 37/4/0 | 33/3/0 | 34.92 |
| SPIKER | robotics1 | heavy | 12/5 | 2 | 2 | 44/6/0 | 37/5/0 | 34/5/0 | 30/4/0 | 34.68 |
| CHOP CHOP | eng1 | water | 14/8 | 2 | 2 | 52/8/0 | 44/7/0 | 40/6/0 | 35/5/0 | 34.87 |
| ORBINAUT | eng1 | heavy | 9/20 | 2 | 2 | 66/10/0 | 56/9/0 | 50/8/0 | 45/7/0 | 30.21 |
| EGG WALKER | eng1 | heavy | 14/16 | 3 | 2 | 76/12/0 | 65/10/0 | 58/9/0 | 52/8/0 | 30.8 |
| FLAPPER | robotics2 | air | 11/9 | 2 | 2 | 58/7/0 | 49/6/0 | 44/5/0 | 39/5/0 | 25.32 |
| EGG GUNNER | robotics2 | ground | 18/14 | 3 | 3 | 86/13/0 | 73/11/0 | 66/10/0 | 58/9/0 | 25.6 |
| BURROBOT | robotics2 | ground | 13/10 | 2 | 2 | 70/9/0 | 60/8/0 | 54/7/0 | 48/6/0 | 29.9 |
| SAND WORM | eng2 | heavy | 20/12 | 3 | 3 | 94/18/0 | 80/15/0 | 72/14/0 | 64/12/0 | 26.69 |
| EGG INTERCEPTOR | eng2 | air | 22/16 | 4 | 3 | 114/18/0 | 97/15/0 | 87/14/0 | 78/12/0 | 27.08 |
| EGG ROBO | robotics3 | elite | 20/16 | 3 | 3 | 120/20/0 | 102/17/0 | 92/15/0 | 82/14/0 | 25 |
| HEAVY GUNNER | robotics3 | artillery | 24/12 | 4 | 4 | 132/22/0 | 112/19/0 | 101/17/0 | 90/15/0 | 23.48 |
| EGG VIPER | robotics3 | air | 28/18 | 5 | 4 | 148/26/0 | 126/22/0 | 113/20/0 | 101/18/0 | 24.34 |
| SHADOW ANDROID | shadow | elite | 28/20 | 5 | 3 | 150/24/0 | 128/20/0 | 115/18/0 | 102/16/0 | 29.05 |
| HEAVY KING | empire | elite | 30/28 | 6 | 4 | 190/32/2 | 162/27/2 | 145/24/2 | 129/22/2 | 19.66 |
| EGG BREAKER | empire | heavy | 34/24 | 6 | 4 | 210/36/0 | 179/31/0 | 161/28/0 | 143/24/0 | 22.96 |
| EGG EMPEROR | empire | elite | 32/30 | 6 | 4 | 200/34/2 | 170/29/2 | 153/26/2 | 136/23/2 | 20.3 |
| METAL SONIC | metal3 | elite | 38/26 | 7 | 4 | 230/40/4 | 196/34/4 | 176/31/4 | 156/27/4 | 20.41 |
| EGG DRAGOON | chaos3 | heavy | 42/32 | 8 | 5 | 268/48/3 | 228/41/3 | 205/37/3 | 182/33/3 | 20.41 |
| GEMERL | gemerl | elite | 46/38 | 8 | 5 | 300/55/6 | 255/47/6 | 230/42/6 | 204/37/6 | 19.11 |
| DEATH EGG ROBOT | final | elite | 50/44 | 10 | 5 | 340/64/4 | 289/54/4 | 260/49/4 | 231/44/4 | 18.45 |

## 1.3. Выводы по юнитам

### Ранние юниты

- `MOTOBUG` и `CHOPPER` имеют максимальную эффективность по цене: `50`.
- `CRABMEAT` очень выгоден как early defender: `Atk/Def 6/7`, upkeep `1`, build `1`.
- `COCONUTS` хорош, но не ломает баланс.
- `NEWTRON` очень хорош по upkeep/build: `8/6`, upkeep `1`, build `1`. Может конкурировать с Buzz Bomber.

### Mid units

- `CHOP CHOP`, `SPIKER`, `EGG WALKER`, `BURROBOT` выглядят здорово: они дают специализацию, а не просто raw stats.
- `BURROBOT` особенно хорош: antiFort + нормальная цена + upkeep 2.

### Shadow Android

`SHADOW ANDROID` выглядит **очень эффективным** для elite unit:

- base efficiency `29.05`, выше многих robotics3/eng2 units;
- antiHero 11;
- build 3;
- upkeep 5.

Это может быть нормально, потому что он tech-gated и дорогой, но его стоит отслеживать: он может стать лучшей anti-hero покупкой почти всегда.

### Late units

Late chaos units имеют низкий raw efficiency:

- `METAL SONIC`: 20.41;
- `EGG DRAGOON`: 20.41;
- `GEMERL`: 19.11;
- `DEATH EGG ROBOT`: 18.45.

Это нормально, если они дают:

- antiHero value;
- final battle value;
- prestige / story value;
- high power density per command/slot.

Если игрок воспринимает их как обычные войска, они могут казаться слишком дорогими.

## 1.4. Рекомендации по юнитам

1. **Не нерфить ранние дешёвые юниты прямо сейчас**, потому что они компенсируют высокую боевую attrition.
2. **Проверить Shadow Android**: возможно поднять chaos cost `0 → 1` или upkeep `5 → 6`, если он слишком доминирует против героев.
3. **Newtron vs Buzz Bomber**: Newtron может быть слишком универсален за upkeep 1. Если Buzz Bomber должен быть главным early air attacker, Newtron можно сделать более recon/defensive: например `atk 7 def 6`, или дать Buzz Bomber лучший antiFort/raid utility.
4. **Late units должны явно показывать special value** в UI: antiHero, final battle, intimidation, threat, etc.

---

# 2. Пересчёт цен операций

## 2.1. Таблица операций

`Cost vs start income` считается относительно стартового дохода Mad: `+16 rings/turn`. Это не значит, что операция должна применяться на старте; это просто масштаб цены.

| Operation | Tech | Cost | Target | Effect | Cost vs start income |
|---|---|---:|---|---|---:|
| ОПЕРАЦИЯ «EGG DECOY» | — | 140R + 1CP | none | Глобальная угроза −18 · один герой теряет ход | 8.75 turns |
| ИНФОРМАЦИОННАЯ КАМПАНИЯ | — | 90R + 1CP | zone | Недовольство в секторе −35 | 5.63 turns |
| ВОЗДУШНАЯ ДИВЕРСИЯ | — | 120R + 1CP + 1 air unit | enemyZone | Оборона цели −30% | 7.5 turns |
| ОПЕРАЦИЯ «ЗАХВАТ» | — | 130R + 1CP | none | Нужен Egg Prison · шанс ~35–63% | 8.13 turns |
| ПОДКУП АДМИНИСТРАЦИИ | Intel1 | 160R + 1CP | enemyZone | Оборона −18%, unrest ниже | 10 turns |
| ОПЕРАЦИЯ «ЛОЖНЫЙ ФЛАГ» | Intel1 | 180R + 10Sci + 1CP | none | Threat −25 / risk +14, unrest −12 all | 11.25 turns |
| ТОЧЕЧНАЯ ПАЦИФИКАЦИЯ | Intel1 | 70R + 1Intel + 1CP | zone | Unrest −28, threat −4 | 4.38 turns |
| КОНТРРАЗВЕДЫВАТЕЛЬНАЯ СЕТЬ | Intel1 | 80R + 2Intel + 1CP | none | Threat −8, weakens raids | 5 turns |
| ОРБИТАЛЬНЫЙ УДАР ECLIPSE | Eclipse | 160R + 2Chaos + 1CP | enemyZone | Defense −45%, hero hit, threat +6 | 10 turns |
| ЭНЕРГЕТИЧЕСКАЯ БЛОКАДА | Eng2 | 110R + 1CP | enemyZone | Defense −22%, threat +4 | 6.88 turns |

## 2.2. Оценка операций

### Broadcast

- `90R` за `−35 unrest`.
- Дорого на старте, нормально в Act II+.
- Проблема: после Intel1 `Pacify` почти лучше.

### Pacify

- `70R + 1 Intel` за `−28 unrest` и `−4 global threat`.
- Очень эффективна.
- Баланс держится на Intel cost.

**Вердикт:** хорошо, если Intel income низкий. Если игрок получает 3+ intel/turn, Pacify может стать слишком дешёвой.

### Counterintelligence

- `80R + 2 Intel` за `−8 threat`, disinfo и cooldown одного активного героя.
- Очень сильная операция.
- В mid/late game может быть must-spam.

**Рекомендация:** рассмотреть cooldown 2–3 хода или increase to `3 Intel`.

### False Flag

Математическое ожидание threat:

```text
75% * (-25) + 25% * (+14) = -18.75 + 3.5 = -15.25 threat
```

Плюс `−12 unrest` во всех owned zones.

Это **очень сильная операция**.

**Рекомендация:**

- добавить `1–2 Intel` cost;
- или повысить science cost `10 → 18`;
- или дать cooldown;
- или сделать разоблачение более болезненным в late game.

### Capture

Base chance без бонусов:

```text
success 35%: threat -12
fail 65%: threat +7
expected threat = 0.35*(-12) + 0.65*(+7) = +0.35
```

То есть без бонусов операция почти нейтральна/плохая по threat.

С Metal Sonic:

```text
chance 55%: expected = 0.55*(-12) + 0.45*(+7) = -3.45
```

С Shadow Android:

```text
chance 43%: expected = 0.43*(-12) + 0.57*(+7) = -1.17
```

С обоими:

```text
chance 63%: expected = 0.63*(-12) + 0.37*(+7) = -4.97
```

**Вердикт:** хороший баланс. Capture становится выгодной только при подготовке.

### Sabotage

Стоимость на деле:

- `120R`;
- `1CP`;
- один air badnik.

Если теряется Buzz Bomber, реальная цена примерно:

```text
120R + 32R + 3S = 152R + 3S
```

За `−30% defense` это нормально.

### Blackout

`110R` за `−22% defense` и `+4 threat`.

Вердикт: нормально.

### Orbital Strike

`160R + 2 Chaos`, `+6 threat`, `−45% defense`, hero hit.

Вердикт: сильная late operation, но chaos cost и threat делают её не бесплатной.

---

# 3. Casino Skimmer / «количество казино в локации»

## 3.1. Как сейчас работает код

В `buildStruct()` есть проверка:

```ts
if (zs.structures.includes(structId))
  return err(state, "Такой объект в этом секторе уже есть");
```

`CASINO SKIMMER` имеет:

- `slots: 1`;
- no tech requirement;
- `yields: { rings: 17 }`.

## 3.2. Значит максимум

| Уровень | Максимум Casino Skimmer |
|---|---:|
| В одной локации/секторе | 1 |
| В Casino Night | 1 |
| Во всех наземных зонах | 16 |
| Во всех зонах включая Death Egg | 17 |

## 3.3. Casino Night конкретно

Casino Night даёт:

- base `+36 rings`;
- slots `3`;
- можно построить `1 Casino Skimmer`;
- итого base rings после Skimmer: `36 + 17 = 53 rings/turn` до modifiers.

Нельзя построить 3 Skimmer в Casino Night, несмотря на 3 слота.

## 3.4. Проблема тематики

Casino Skimmer можно построить в любой зоне, включая:

- Death Egg;
- Hidden Palace;
- Space Colony ARK;
- Lava Reef;
- Angel Island.

Если это именно «casino», выглядит странно. Если это «financial skimming office», тогда название сбивает.

## 3.5. Рекомендации

Выбрать один путь:

### Вариант A — оставить механику, переименовать

`CASINO SKIMMER` → `REVENUE OFFICE` / `RING SKIMMER`.

Тогда можно строить везде.

### Вариант B — ограничить Casino Skimmer

Разрешить только:

- Casino Night;
- Central City;
- Grand Metropolis;
- Green Hill;
- maybe Egg Resort zones.

### Вариант C — сделать unique upgrade для Casino Night

Casino Night может получить special building:

- `CASINO MEGAPLEX`, slots 2, +45 rings, high unrest/threat risk.

---

# 4. Приблизительный расход юнитов при атаках и защите

## 4.1. Штурм игрока

Формула потерь при победе:

```ts
lossFrac = min(0.6, 0.2 + 0.4 * (defScore / atkScore))
```

Потери считаются по каждому юниту как вероятность.

### Ожидаемые потери при успешном штурме

| Attack/Defense ratio | Expected attacker losses |
|---:|---:|
| 1.0 | 60% |
| 1.1 | 56.36% |
| 1.25 | 52% |
| 1.5 | 46.67% |
| 2.0 | 40% |
| 3.0 | 33.33% |

## 4.2. Вывод по штурмам

Даже успешные штурмы очень дорогие.

Это означает:

- игроку экономически выгодно готовить операции перед штурмом;
- raw assault без sabotage/blackout/antiFort будет сильно сжигать армию;
- дешёвые ранние юниты нужны как расходный материал;
- battle forecast обязателен.

## 4.3. Потери при провале штурма

```ts
lossFrac = random(0.48, 0.66)
```

Среднее примерно `57%`.

Провал — катастрофа, но не 100% wipe.

## 4.4. Защита от hero raids

Если игрок отбивает рейд героя:

```ts
applyLosses(garrison, random(0.18, 0.34))
```

Средние потери гарнизона около `26%`.

То есть даже успешная оборона стоит дорого.

## 4.5. Частичный прорыв героя

Если герой победил, но недостаточно сильно для захвата сектора:

```ts
applyLosses(garrison, random(0.28, 0.46))
```

Средние потери около `37%`.

## 4.6. Специальные герои

| Ситуация | Потери / эффект |
|---|---|
| Tails sabotage success | floor(n * 30%) гарнизона + до 2 structures destroyed |
| Silver psychic success | ceil(n * 60%) гарнизона перемещается в reserve, не уничтожается |
| Omega hunt success | 32–48% гарнизона уничтожается |
| Blaze inferno | до 2 structures destroyed |
| G.U.N. Fleet | structure loss / ring damage / unrest |
| Hero captures sector | половина гарнизона уходит в reserve, остальное потеряно |
| Rebellion | половина гарнизона уходит в reserve, остальное потеряно |

## 4.7. Экономический вывод по потерям

Потери в бою высокие. Поэтому цены ранних юнитов **не выглядят слишком низкими** — они нужны как расходник.

Но для дорогих late units это опасно: если игрок атакует Death Egg Robot / Metal Sonic stack без прогноза, потеря будет эмоционально болезненной.

### Рекомендации

1. Добавить battle forecast.
2. Показывать expected losses перед assault.
3. Позволить выбрать doctrine/operation для снижения потерь:
   - Supply Build-up;
   - Medical/repair drones;
   - Artillery preparation;
   - Decoy wave.
4. Для elite units можно добавить lower casualty chance или retreat priority.

---

# 5. Экономика событий

Полная таблица всех исходов событий сохранена в:

`docs/EVENT_ECONOMY_OUTCOMES.csv`

CSV содержит 144 строки:

- `eventLow`: результат при `Math.random() = 0.1`;
- `eventHigh`: результат при `Math.random() = 0.9`;
- ресурсы;
- globalThreat;
- суммарный zoneThreat;
- units delta;
- structures delta.

## 5.1. Важная оговорка

Многие события изменяют unrest во всех owned zones. Поэтому эффект масштабируется с размером империи.

Пример:

```ts
allUnrest(s, +10)
```

Если игрок владеет 3 зонами: суммарно `+30 zoneThreat`.  
Если игрок владеет 16 зонами: суммарно `+160 zoneThreat`.

Это не баг, но это делает события намного сильнее в late game.

## 5.2. Самые сильные положительные исходы

| Event | Choice | Effect | Комментарий |
|---|---|---|---|
| Emerald Rumor | Купить координаты | −80 rings, +1 Emerald, +2 chaos on success | Очень сильный исход. Может обходить territorial Emerald economy. |
| Investor | Национализировать активы | +150 rings, +40 scrap, +12 threat | Большой экономический boost за threat. |
| Casino Heist | Поставить 120 rings | может дать +190 net rings / или −120 | Очень swingy gambling event. |
| Prototype Offer | Разобрать | +14 scrap, +18 science | Очень хороший research payout. |
| Amy Rally | Выйти лично | может дать огромный unrest reduction / или threat risk | Сильный high-variance political event. |
| Breakthrough | Побочная ветка | +22 science | Очень сильный science spike. |
| Flicky | Прекратить использование животных | −8 scrap, huge unrest reduction all zones | Очень сильный stability move in large empire. |

## 5.3. Самые опасные / дорогие исходы

| Event | Choice | Effect | Комментарий |
|---|---|---|---|
| Rouge Offer | Заплатить | −150 rings | Чисто дорого, возможно должно давать больше visible benefit. |
| Hooligans | Нанять | −130 rings | Если скрытый эффект слабый, overpriced. |
| Casino Heist | Gamble fail | −120 rings | Нормально как азартное событие. |
| Shadow Contact | Передать архив | −8 science | Может быть сюжетно норм. |
| Amy Rally | Не вмешиваться | −6 global threat, +unrest all zones | Очень опасно для большой империи. |
| Investor | Принять инвестиции | +220 rings, +unrest all zones | Сильно масштабируется с owned zones. |

## 5.4. События с большим ростом global threat

| Event | Choice | Threat |
|---|---|---:|
| Investor nationalization | Национализировать активы | +12 |
| Shadow Contact fake archive | Фальсифицировать архив | +10 |
| Amy Rally high-risk speech fail | Выйти лично fail | +10 |
| Prisoner Escape labor mode | Перевести пленника в рабочий режим | +9 |
| Metal Malfunction | Оставить отклонение | +9 |
| Sonic Taunt interceptor fail | Навести Egg Interceptors fail | +9 |
| Amy Rally patrol crackdown | Разогнать патрулями | +8 |
| Tails Virus ambush fail | Засада fail | +8 |

## 5.5. События с большим изменением unrest

В late game эти события особенно важны:

| Event | Choice | ZoneThreat scaling |
|---|---|---:|
| Investor accept | +10 unrest per owned zone примерно | Very high late risk |
| Amy Rally ignore | +10 unrest per owned zone примерно | Very high late risk |
| Casino Heist commission | +8 unrest per owned zone примерно | High risk |
| Double Agent arrest | +6 unrest per owned zone примерно | Medium/high |
| Knuckles Tunnel supply conversion | +6 unrest per owned zone примерно | Medium/high |
| Orbot Audit optimize | +4 unrest per owned zone примерно | Low/medium |
| Flicky humane choice | −25 unrest per owned zone примерно | Huge stability reward |
| Amy Rally successful speech | около −22 unrest per owned zone | Huge stability reward |

## 5.6. Проблемные места событий

### Emerald Rumor

Потенциально слишком сильный, потому что даёт Emerald вне карты.

Рекомендации:

- добавить global threat `+3–5` on success;
- или сделать Emerald Rumor не давать Emerald напрямую, а reveal/mark an Emerald zone;
- или ограничить 1 раз за кампанию;
- или требовать Intel/Science.

### Flicky humane choice

`−25 unrest` во всех зонах за `−8 scrap` — это сверхвыгодно в большой империи.

Рекомендации:

- сделать эффект `−10 unrest all + −20 in one random zone`;
- или добавить rings cost;
- или ограничить when owned zones <= X.

### Investor events

Очень сильные resource boosts. Риск unrest/threat есть, но игрок может использовать их как экономическую кнопку.

Рекомендация:

- позднее в кампании увеличивать downside;
- или делать investor event scale with act.

### Amy Rally

Хорошо как high drama event, но слишком swingy.

Рекомендация:

- показать шанс/риск в hint;
- уменьшить глобальность эффекта;
- привязать к doctrine / Broadcast Center.

---

# 6. Конкретные правки, которые я бы сделал после пересчёта

## Высокий приоритет

1. **Battle forecast с expected losses.**
   - Сейчас потери слишком важны, чтобы скрывать их.

2. **Energy + upkeep preview при строительстве юнитов.**
   - Игрок должен видеть, что новый stack даст brownout.

3. **False Flag rebalance.**
   - Добавить `1–2 Intel` cost или cooldown.

4. **Counterintelligence rebalance.**
   - Возможно `2 Intel → 3 Intel` или cooldown.

5. **Emerald Rumor rebalance.**
   - Не выдавать Emerald напрямую или добавить serious downside.

6. **Casino Skimmer thematic decision.**
   - Переименовать или ограничить зоны.

## Средний приоритет

7. **Flicky event nerf.**
   - Слишком огромный unrest reduction в large empire.

8. **Newtron/Buzz Bomber role tuning.**
   - Newtron может быть слишком универсальным.

9. **Shadow Android monitoring.**
   - Очень эффективный anti-hero elite.

10. **Event hints должны показывать масштабирование по owned zones.**
    - Например: `+10 unrest in all zones (сейчас суммарно +80)`.

---

# 7. Финальный вердикт после пересчёта

## Юниты

Цены в целом нормальные. Ранние юниты эффективны, но это нужно из-за высокой attrition. Late units дорогие, но это оправдано их special/anti-hero/final ролью.

**Главные кандидаты на проверку:** Newtron, Shadow Android.

## Операции

В целом хорошие, но:

- False Flag слишком эффективен по expected value;
- Counterintelligence может стать spam tool;
- Pacify сильна, но нормально ограничена Intel;
- Capture хорошо сбалансирован через шанс и preparation.

## Casino / Skimmer

Механически максимум 1 Casino Skimmer на сектор. В Casino Night тоже только 1. Всего максимум 16–17. Тематически нужно решить, casino это или generic revenue building.

## Потери юнитов

Потери высокие. Это главный скрытый экономический drain игры. Без battle forecast игрок будет чувствовать, что экономика «куда-то исчезает».

## Events

События дают сильную стратегическую вариативность, но некоторые масштабируются слишком резко с количеством owned zones. Полный CSV приложен.

**Главный риск экономики событий:** late-game all-zone unrest modifiers становятся слишком мощными.
