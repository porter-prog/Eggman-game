# Eggman Empire V4 — супер-детальный план улучшения игры

## 0. Главная цель V4

V3 уже делает игру играбельной и богаче по контенту: есть расширенная карта, технологии, операции, больше юнитов, исправления угрозы/энергии/карты, standalone HTML. V4 должна сделать следующий скачок: из «интересной fan strategy» в **настоящую стратегическую кампанию с ощущением большой войны, шпионского триллера и злодейского генерального штаба**.

Ключевая формула V4:

> Игрок не просто строит бадников и захватывает зоны. Игрок управляет имперской машиной: экономикой, логистикой, разведкой, пропагандой, фронтами, героями-противниками, политической угрозой и финальным планом Death Egg.

---

## 1. Дизайн-столпы

### 1.1. «Большая стратегия», не аркадная мини-игра

Игра должна ощущаться как мировая стратегия:

- карта должна быть не просто набором точек, а сетью фронтов, логистики, регионов и ценностей;
- игрок должен выбирать **стратегическое направление**, а не оптимально нажимать одну кнопку;
- важны долгосрочные решения: где построить энергосеть, где создать промышленный пояс, где держать элитный гарнизон, где рискнуть ради Chaos Emerald;
- поражения должны быть объяснимыми: не «рандом убил», а «я недооценил Amy + высокий unrest + отсутствие Broadcast Center».

### 1.2. Eggman как гений, а не карикатура

Тон должен быть пафосным, язвительным, шпионско-военным:

- меньше «детской злодейской шутки ради шутки»;
- больше штабных докладов, кризисных совещаний, разведсводок, политического давления;
- Eggman должен быть одновременно смешным, опасным и компетентным;
- Orbot/Cubot — комедийная разгрузка, но не разрушение атмосферы.

### 1.3. Герои как активная вражеская коалиция

Sonic и остальные должны быть не случайными катастрофами, а понятной и растущей системой противодействия:

- у каждого героя — стиль, цели, слабости, привычки;
- герои должны реагировать на действия игрока;
- игрок должен учиться читать их поведение и контрить;
- поражение от героя должно быть драматичным, но честным.

### 1.4. Три слоя конфликта

Каждый ход должен развивать три параллельные войны:

1. **Военная война** — штурмы, гарнизоны, фронт, рейды.
2. **Тайная война** — разведка, дезинформация, захват героев, диверсии, G.U.N.
3. **Политическая война** — глобальная угроза, unrest, пропаганда, легитимность, коалиция Restoration.

---

## 2. Диагноз текущей V3

### 2.1. Что уже хорошо

- Много контента: зоны, юниты, структуры, технологии, операции.
- Собственные имена переведены на английский.
- Исправлены основные баги угрозы, энергии и карты.
- Есть standalone HTML.
- Есть базовая миграция сохранений.
- Герои имеют разные способности.
- Есть доктрины, supply, veterancy, interludes.

### 2.2. Главные слабые места

#### 2.2.1. Ранний темп всё ещё может быть вязким

Даже после фиксов игрок может застревать в Act I/II, если Sonic слишком часто давит первые зоны. Это можно улучшать не только числами, но и новыми механиками:

- ранний защитный протокол Death Egg;
- tutorial-операции;
- стартовый выбор плана;
- понятные прогнозы риска.

#### 2.2.2. Экономика пока плоская

Сейчас ресурсы есть, но мало специализации:

- rings/scrap/science/chaos/intel существуют, но зоны не формируют полноценные экономические регионы;
- структуры выбираются скорее по очевидной пользе, чем по build-плану;
- нет настоящих промышленных цепочек.

#### 2.2.3. Война пока точечная, не фронтовая

Захват — это выбор одной зоны и силы. Нужны:

- линии фронта;
- театры войны;
- подготовка наступления;
- снабжение армейских групп;
- стратегические направления.

#### 2.2.4. Разведка есть, но её мало

Intel — хороший ресурс, но нужно превратить его в отдельный слой игры:

- агентурные сети;
- уровень проникновения в зоны;
- прогнозы рейдов;
- контрразведка героев;
- операции с цепочками последствий.

#### 2.2.5. Сюжет можно сделать гораздо интригующнее

Сюжет V3 уже лучше, но V4 может получить:

- интригу Gerald Robotnik / ARK;
- подозрительность Metal Sonic / Heavy King;
- G.U.N. как политический противник;
- моральную дилемму Master Emerald;
- несколько финалов.

---

## 3. V4 Roadmap по приоритетам

## Этап A — Стабильность, UX, честность игры

### A1. Боевой прогноз перед штурмом

Сейчас игрок видит атаку/оборону, но нужен полноценный прогноз:

- шанс победы в процентах;
- ожидаемые потери;
- влияние terrain bonus;
- влияние brownout;
- влияние sabotage;
- влияние героя в зоне;
- предупреждение: «атака почти самоубийственная».

#### UI

В ForcePicker / MapTab:

```text
ПРОГНОЗ ШТУРМА
Attack score: 84–111
Defense score: 70–89
Win chance: ~68%
Expected losses: 25–45%
Notes:
- +25% air terrain bonus
- enemy defense weakened by sabotage: −30%
- brownout penalty: −20%
```

#### Почему важно

Это уберёт ощущение рандома и сделает бой стратегическим.

---

### A2. Предупреждения перед концом хода

Перед End Turn игра должна явно предупреждать:

- есть brownout;
- есть сектор с unrest 85%+;
- global threat 90%+;
- пустой гарнизон в важной зоне;
- research не выбран;
- assembly points не потрачены;
- CP не потрачены;
- можно извлечь Emerald/запустить Death Egg.

#### Механика

При нажатии «Завершить ход»:

- если есть критические предупреждения, открывается Confirm Modal;
- можно «Игнорировать и закончить ход»;
- можно «Вернуться к управлению».

#### Приоритет

Очень высокий. Это напрямую решает «непонятно почему проиграл».

---

### A3. Улучшить отчёт конца хода

Сейчас отчёт уже показывает summary, battle reports, threat log. Нужно добавить:

- отдельный блок «Риски следующего хода»;
- блок «Что изменилось на карте»;
- блок «Герои: кто активен, кто на cooldown»;
- блок «Экономика: почему доход такой»;
- цветовые маркеры: good/bad/info/story.

Пример:

```text
РИСКИ СЛЕДУЮЩЕГО ХОДА
- CASINO NIGHT unrest 82%: rebellion likely in 2 turns
- SONIC active, likely raid target: GREEN HILL / CHEMICAL PLANT
- Energy deficit: −6. Build Fusion Reactor or scrap units.
```

---

### A4. Save slots и быстрые тестовые сейвы

Standalone HTML нужно сделать удобнее:

- 3–5 локальных слотов сохранения;
- rename slot;
- export/import конкретного слота;
- autosave slot;
- manual save button;
- «duplicate save» для тестирования альтернатив.

#### Почему важно

Пользователь тестирует без сервера. Нужна автономность.

---

### A5. Встроенный changelog и версия

На title screen:

- V3/V4 version label;
- кнопка «Что нового»;
- список последних изменений.

---

## Этап B — Экономика и инфраструктура

### B1. Региональные специализации

Сейчас каждая зона даёт ресурсы. Нужно сделать регионы:

#### Industrial Belt

- CHEMICAL PLANT
- GRAND METROPOLIS
- LAVA REEF
- RAIL CANYON

Бонус при контроле 3+:

- +10% scrap;
- factories дают +1 assembly;
- unlock operation: «Industrial Surge».

#### Financial Axis

- CASINO NIGHT
- CENTRAL CITY
- GREEN HILL

Бонус:

- +10% rings;
- propaganda дешевле;
- bribery сильнее.

#### Ancient Network

- MYSTIC RUINS
- HIDDEN PALACE
- SKY SANCTUARY
- ANGEL ISLAND
- SPACE COLONY ARK

Бонус:

- +science;
- Chaos Extractor лучше;
- interludes Gerald/ancient lore.

#### Orbital Chain

- DEATH EGG
- SPACE COLONY ARK
- SKY SANCTUARY
- ANGEL ISLAND

Бонус:

- Death Egg construction faster;
- final battle preparation stronger.

---

### B2. Производственные цепочки

Добавить не просто здания, а синергию:

#### Scrap Chain

- Scrapyard → Foundry → Robo-Factory
- bonus: cheaper heavy units

#### Science Chain

- Egg Lab → Black Site → ARK Archive
- bonus: faster research, special tech events

#### Chaos Chain

- Chaos Extractor → Chaos Vault → Chaos Cannon Array
- bonus: chaos income, faster Emerald extraction, risky overload events

#### Media Chain

- Broadcast Center → Egg Resort → Administrative Spire
- bonus: unrest suppression, threat reduction

---

### B3. Новые структуры

#### Foundry

- tech: Mass Production
- +scrap, +assembly if in Industrial zone
- increases energy use

#### Administrative Spire

- tech: Egg Intelligence или New Order doctrine
- lowers unrest globally by small amount
- unlocks policies

#### Orbital Elevator

- late engineering
- only in Grand Metropolis / Central City / Sky Sanctuary
- +Death Egg build speed
- enemy raids prioritize it

#### Anti-Hero Bunker

- increases antiHero defense
- reduces hero raid success
- expensive upkeep

#### Chaos Stabilizer

- reduces threat from Emerald extraction
- lowers risk of chaos overload events

---

### B4. Energy Grid 2.0

Текущая энергия — simple production/use. Можно сделать глубже:

- local energy per region;
- grid overload chance;
- priority modes:
  - Military priority: меньше combat penalty, больше unrest;
  - Civil priority: меньше unrest, больше combat penalty;
  - Research priority: +science, риск brownout.

#### UI

Build tab или new «Empire» tab:

```text
ENERGY POLICY
[Military Grid] [Civilian Stability] [Research Overdrive]
```

---

## Этап C — Война, фронты и армия

### C1. Army Groups вместо общего резерва

Сейчас есть reserve + garrison. Для большой стратегии можно добавить:

- Army Group Alpha;
- Army Group Beta;
- Orbital Reserve;
- Amphibious Corps;
- Air Wing.

Каждая группа:

- находится в зоне;
- имеет supply status;
- может штурмовать соседние зоны;
- получает опыт;
- имеет commander bonus.

#### Упрощённая версия

Не обязательно сразу ломать текущую модель. Можно добавить «templates»:

- Assault Stack Presets;
- Reinforce weakest;
- Recall all from selected region.

---

### C2. Подготовка наступления

Операция «штурм» может получить preparation:

- Recon Target: reveal hidden modifiers;
- Bombard: reduce defense;
- Infiltrate: reduce hero bonus;
- Supply Build-up: reduce losses;
- Then Assault.

Это превращает захват ключевых зон в мини-кампанию.

---

### C3. Больше тактических ролей юнитов

Текущие роли:

- ground;
- air;
- water;
- heavy;
- elite;
- artillery;
- recon.

Можно добавить свойства:

#### Recon

- снижает потери при штурме;
- повышает шанс найти героя;
- помогает операциям sabotage/bribe.

#### Artillery

- сильнее против fort/structures;
- хуже в обороне против Sonic;
- требует supply.

#### Air

- может атаковать через одну зону при tech;
- уязвима к G.U.N. Fleet и Tails sabotage.

#### Elite

- сильнее против героев;
- повышает threat при использовании;
- дорогой upkeep.

#### Water

- бонус в Aquatic/Chemical/coastal zones;
- может проводить amphibious raids.

---

### C4. Командиры / Boss Units

Eggman должен иметь «легендарные активы»:

- Metal Sonic;
- Heavy King;
- Gemerl;
- Egg Dragoon;
- Death Egg Robot;
- Egg Emperor.

Их можно назначать:

- в гарнизон;
- в reserve hunter role;
- на операцию capture;
- на final battle preparation.

#### Риск

- Metal Sonic может получить «autonomy»;
- Heavy King может устроить coup event;
- Gemerl может перейти в silent mode;
- Death Egg Robot требует огромной энергии.

---

### C5. Боевая история юнитов

Veterancy сейчас у зоны. Можно добавить:

- Veteran formations;
- named units;
- medals;
- losses history.

Пример:

```text
3rd Buzz Bomber Wing — Veterans
Survived: Battle of Chemical Plant, Raid of Sonic
Bonus: +8% attack in air terrain
```

Это усилит эмоциональную привязку.

---

## Этап D — Герои и Enemy AI

### D1. Hero personality system

Каждый герой должен иметь:

- preferred targets;
- fear/anger modifiers;
- counterplay;
- story triggers.

#### Sonic

- любит атаковать слабые и символические зоны;
- раздражается от Metal Sonic;
- слабее против deception/counterintel;
- может проводить double raid.

#### Tails

- атакует инфраструктуру;
- приоритет: reactors, radar, factory;
- контрится jammer/blacksite/anti-sabotage tech.

#### Amy

- поднимает unrest;
- сильнее, если игрок жестоко подавляет зоны;
- слабее, если есть Egg Resort/Broadcast Center.

#### Knuckles

- защищает Angel Island/Master Emerald;
- игнорирует часть fort;
- может делать tunnel raid.

#### Rouge

- крадёт rings/intel/chaos;
- может предлагать сделки;
- dual-agent event chain.

#### Shadow

- связан с ARK/Gerald story;
- атакует strongest zone;
- может быть временно нейтрален, если игрок раскрывает правду о Gerald.

#### Silver

- future warning mechanic;
- его появление зависит от threat/deathEgg progress;
- может раскрывать будущие катастрофы.

#### Blaze

- реагирует на Chaos abuse;
- атакует Chaos infrastructure;
- может стать mini-boss.

#### Omega

- hunts badniks;
- priority: largest garrison;
- контрится Shadow Android / heavy defense.

#### Espio

- invisible sabotage;
- ignores radar unless special tech;
- steals intel.

#### G.U.N. Fleet

- late game escalation;
- blockades high-value sectors;
- can be delayed by false flag/counterintel.

---

### D2. Hero fatigue and pressure

Сейчас cooldown есть, но можно сделать:

- fatigue;
- injuries;
- morale;
- captured trauma;
- grudge.

Если герой часто отбивается:

- cooldown increases;
- power growth slows;
- Restoration loses momentum.

Если герой побеждает:

- grows confidence;
- inspires unrest;
- gains special event.

---

### D3. Hero operations against player

Герои должны не только рейдить, но и проводить операции:

- Sonic: jailbreak captured hero;
- Tails: malware in factories;
- Amy: coordinated strike / protests;
- Rouge: financial leak;
- Shadow: ARK data breach;
- G.U.N.: sanctions / blockade.

Игрок получает warning и может counter.

---

### D4. Nemesis arcs

В течение кампании формируются личные дуэли:

- Sonic vs Metal Sonic;
- Shadow vs Shadow Android/Gerald Legacy;
- Tails vs Egg Intelligence;
- Amy vs New Order doctrine;
- Knuckles vs Chaos extraction;
- Rouge vs Black Site.

Каждая arc может дать:

- событие;
- бафф/дебафф;
- уникальную операцию;
- финальную реплику.

---

## Этап E — Разведка, операции, шпионский триллер

### E1. Intel map layer

На карте переключатель:

- Military view;
- Economy view;
- Unrest view;
- Intel view;
- Supply view;
- Threat projection view.

Intel view показывает:

- где может быть герой;
- где есть G.U.N. activity;
- какие зоны уязвимы для bribery;
- где высок риск восстания.

---

### E2. Агентурные сети по зонам

Для каждой зоны:

- infiltration level 0–5;
- даёт бонусы операциям;
- раскрывает hidden modifiers;
- снижает defense до штурма;
- может быть раскрыта.

#### Операции

- Plant Informants;
- Bribe Officials;
- Stage Accident;
- Leak Hero Location;
- Disable Shields;
- Manufacture Consent.

---

### E3. Цепочки операций

Одна операция может открывать следующую:

#### Example: Central City Coup

1. Bribe Administration;
2. Discredit G.U.N.;
3. Trigger Budget Freeze;
4. Assault with −35% defense and lower global threat.

#### Example: ARK Archive Heist

1. Infiltrate ARK;
2. Find Gerald Logs;
3. Choose: publish truth / weaponize truth / hide truth;
4. affects Shadow, global threat, final ending.

---

### E4. Risk/reward operations

Операции должны иметь риск:

- false flag can be exposed;
- capture can fail;
- blacksite interrogation can raise threat;
- orbital strike may damage Chaos Emerald.

Но риск должен быть понятен до выбора.

---

## Этап F — Политика, unrest, doctrines

### F1. Unrest причины

Сейчас unrest — число. Нужно показать причины:

- occupation severity;
- low supply;
- Amy agitation;
- destroyed structures;
- forced labor policy;
- propaganda coverage;
- economic prosperity.

UI:

```text
UNREST: 62%
+ base resistance 3.1
+ Amy agitation 3.5
+ unsupplied 3.5
- Broadcast Center 6
- Badnik Barracks 3
```

---

### F2. Policies

Помимо doctrine, можно иметь policy slots:

#### Labor Policy

- Automated Workforce: lower unrest, higher scrap cost;
- Forced Shifts: more production, higher unrest;
- Paid Contracts: lower unrest, lower rings.

#### Security Policy

- Open Patrols: lower unrest growth, higher threat;
- Secret Police: lower rebellion risk, costs intel;
- Civil Administration: lower threat, lower military output.

#### Research Policy

- Safe Labs: slower science, fewer bad events;
- Mad Science: faster science, more accidents;
- Chaos Experiments: chaos income, threat risk.

---

### F3. Expanded doctrines

Current doctrines:

- Iron Fist;
- New Order;
- Pure Science.

Add doctrine trees:

#### Iron Fist tree

- Blitz Protocol;
- Fear Campaign;
- Elite Guard;
- Total Mechanization.

#### New Order tree

- Civil Infrastructure;
- Efficient Administration;
- Media Unity;
- Eggmanland Preview.

#### Pure Science tree

- Experimental AI;
- Chaos Research;
- ARK Legacy;
- Predictive Warfare.

Each doctrine gives unique events and endings.

---

## Этап G — Технологии и progression

### G1. Tech tree UI rewrite

Сейчас технологии списком по веткам. Нужно:

- визуальное дерево;
- линии зависимостей;
- фильтр unlocks;
- preview impact;
- estimated turns to complete.

---

### G2. Research overflow and labs

Сейчас science тратится автоматически. Улучшить:

- overflow на следующий tech;
- lab specialization;
- research queue;
- pause/resume;
- breakthrough events.

---

### G3. Unique tech projects

Некоторые проекты должны быть не просто research, а multi-stage:

#### Metal Sonic 3.0

- Stage 1: frame;
- Stage 2: engine copy;
- Stage 3: control limiter;
- risk: autonomy.

#### Project Gemerl

- collect ancient data;
- stabilize Chaos core;
- choose personality matrix.

#### Death Egg Systems

- hull;
- Chaos Cannon;
- orbital shield;
- final launch.

---

## Этап H — Сюжет, интрига, пафос

### H1. Центральная интрига Gerald Robotnik

Сделать не просто фон, а сюжетную линию:

- Eggman находит архивы Gerald;
- записи противоречат его представлению о деде;
- Shadow вмешивается;
- игрок выбирает, как использовать правду.

#### Варианты

1. **Publish Gerald Files**
   - lowers global threat;
   - Shadow less aggressive;
   - G.U.N. legitimacy damaged;
   - but Eggman loses some propaganda control.

2. **Weaponize Gerald Files**
   - unlock Eclipse Protocol faster;
   - increases threat;
   - Shadow becomes nemesis.

3. **Erase Gerald Files**
   - avoids crisis;
   - loses science/story route;
   - Orbot comments grimly.

---

### H2. Metal Sonic autonomy arc

Если игрок строит Metal Sonic:

- early: obedient weapon;
- mid: copies Sonic too well;
- late: asks why it must obey inferior biological command;
- player choices:
  - install limiter;
  - give autonomy;
  - merge with Death Egg AI.

Consequences:

- limiter: safe, weaker;
- autonomy: stronger, risk rebellion;
- merge: final battle bonus, threat/ending risk.

---

### H3. Heavy King coup arc

Heavy King может стать политической проблемой:

- if too many elite units and low control;
- event: Hard Boiled Heavies demand autonomy;
- choose:
  - purge;
  - negotiate;
  - crown Heavy King as ceremonial marshal.

---

### H4. Master Emerald dilemma

Angel Island не просто зона:

- extracting power from Master Emerald risks island collapse;
- Knuckles warning;
- choice:
  - preserve island: lower chaos, lower threat, possible Knuckles truce;
  - weaponize Master Emerald: massive chaos, high threat, harsher ending;
  - move island into orbit: expensive, unique ending path.

---

### H5. Multiple endings

#### Standard Victory — Eggmanland

Current victory.

#### Technocratic Empire

If Pure Science + low unrest:

- Eggman builds efficient authoritarian utopia;
- Sonic remains resistance symbol.

#### Iron Tyranny

If Iron Fist + high threat:

- brutal military victory;
- planet subdued but unstable;
- post-credit rebellion.

#### Gerald Redemption/Corruption

If ARK story completed:

- Eggman either surpasses Gerald or repeats his tragedy.

#### Metal Overlord Ending

If Metal Sonic autonomy mismanaged:

- victory over Sonic, but Metal Sonic becomes final threat.

#### Chaos Collapse Defeat

If too much Chaos exploitation:

- world destabilizes, Blaze/Silver events escalate.

---

## Этап I — Карта и интерфейс

### I1. Map zoom/pan

Для 17+ зон карта уже плотная. Нужно:

- zoom buttons;
- pan drag;
- reset view;
- fit to screen;
- optional compact labels.

---

### I2. Map layers

Buttons:

- Ownership;
- Supply;
- Unrest;
- Economy;
- Hero Threat;
- Emeralds;
- Construction.

Each layer recolors nodes and corridors.

---

### I3. Better node tooltips

Hover/selected zone should show:

- owner;
- garrison count;
- defense;
- unrest;
- supply;
- income;
- structures;
- predicted raid chance.

---

### I4. Codex

Add codex tab or modal:

- all badniks;
- all heroes;
- all zones;
- mechanics explanation;
- story logs;
- glossary: threat, unrest, supply, chaos.

---

### I5. Event archive

All seen story/interlude/event choices saved:

- player can reread;
- helps narrative continuity.

---

## Этап J — Events 2.0

### J1. Event categories

- Character events;
- Economy events;
- Military events;
- Spy events;
- Chaos events;
- Doctrine events;
- Hero nemesis events;
- Region-control events.

---

### J2. Event chains

Instead of isolated events, add chains:

#### Tails Malware Chain

1. Suspicious packet;
2. Factory slowdown;
3. Choice: patch / bait / trace;
4. if trace success, Tails cooldown or capture chance.

#### Rouge Deal Chain

1. Rouge steals rings;
2. offers information;
3. player can pay, trap, or ignore;
4. affects G.U.N. Fleet and Shadow info.

#### Amy Underground Chain

1. protests;
2. strike;
3. general uprising;
4. can be solved by reforms/propaganda/repression.

---

### J3. Event memory

Events should know previous choices:

- if player often chooses repression, Amy/Blaze become stronger;
- if player uses propaganda, Rouge may leak files;
- if player uses science choices, Silver appears earlier.

---

## Этап K — Final Battle 2.0

### K1. Preparation affects final battle

Current final battle is good, but can use campaign state more:

- Metal Sonic available;
- Death Egg Robot available;
- number of Emeralds actually stabilized;
- global threat affects G.U.N. interference;
- captured Sonic friends reduce Super Sonic options;
- ARK/Eclipse tech unlocks special attack.

---

### K2. Multi-phase final battle

Phase 1: G.U.N. Fleet blockade.

- if threat high, fight fleet first;
- if counterintel high, skip/reduce.

Phase 2: Super Sonic assault.

- current tactical duel.

Phase 3: Aftermath choice.

- Eggmanland policy;
- Gerald files;
- Sonic fate;
- world administration.

---

### K3. Final battle tactics expansion

Add tactics:

- Eclipse Cannon;
- Metal Sonic Pursuit;
- Gemerl Lockdown;
- Heavy King Guard;
- Chaos Shield;
- G.U.N. Spoofing;
- Master Emerald Dampener;
- Death Egg Robot Grapple.

Each requires campaign unlocks.

---

## Этап L — Баланс и тестирование

### L1. Headless simulator as dev tool

Создать `/tools/simulate.ts`:

- runs 100 games per difficulty;
- simple bot profiles:
  - aggressive;
  - defensive;
  - science turtle;
  - chaos rush;
  - newbie random;
- outputs:
  - average act reached;
  - average turns to defeat/victory;
  - most common loss cause;
  - threat curve;
  - rebellion count;
  - brownout count.

This should not ship to player, but should guide balance.

---

### L2. Balance targets

#### Genius difficulty

- New player should reach Act III in first serious attempt;
- threat rarely causes defeat before Act IV;
- early Sonic raids annoying but survivable.

#### Mad difficulty

- Good default;
- player can win after learning mechanics;
- 1–3 major crises per campaign.

#### Lord difficulty

- harsh but fair;
- requires operations and careful logistics;
- defeat before Act III possible if careless.

---

### L3. Metrics to track in state

- turns at each act;
- threat at act transitions;
- number of lost zones;
- number of hero raids;
- most dangerous hero;
- resources wasted by brownout;
- operations used.

Can be shown in ending screen.

---

## Этап M — Technical architecture

### M1. Split giant data.ts

Current `data.ts` is huge. Split:

- `data/zones.ts`
- `data/units.ts`
- `data/structures.ts`
- `data/techs.ts`
- `data/heroes.ts`
- `data/doctrines.ts`
- `data/index.ts`

Benefits:

- easier editing;
- fewer accidental mistakes;
- better validation.

---

### M2. Add content validator script

Script checks:

- all unlocks point to existing IDs;
- all zone links reciprocal or intentionally one-way;
- all tech requirements exist;
- all unit techs exist;
- all structure techs exist;
- no duplicate IDs;
- all heroes have portrait entries;
- all emerald zones do not exceed EMERALDS_TOTAL logic.

Run with:

```bash
npm run validate:data
```

---

### M3. Deterministic RNG option

For debugging:

- seeded RNG in dev mode;
- replayable campaigns;
- export seed with save.

This makes bug reports useful.

---

### M4. State versioning

Add:

```ts
state.version = 4
```

Migration per version:

- v1 → v2;
- v2 → v3;
- v3 → v4.

Current migration is broad; versioned migration will be safer.

---

### M5. Unit tests for engine

Minimum tests:

- energy production/use;
- brownout penalty;
- threat cannot silently kill before rules;
- hero cooldown actually skips turns;
- act completes before raids can undo it;
- save migration handles missing fields;
- all operations pay correct costs;
- Emerald count cannot exceed total.

---

## Этап N — Standalone HTML workflow

### N1. Release script

Add npm script:

```json
"release:html": "npm run build && mkdir -p release && cp dist/index.html release/eggman-empire-v4.html"
```

### N2. Include version in filename

- `eggman-empire-v4.0.0.html`
- `eggman-empire-v4-latest.html`

### N3. Export crash report

If error boundary catches error:

- show error;
- allow copy/export state JSON;
- include version.

---

## 4. Контент-план V4 по актам

## Act I — Beachhead

### Goals

- Teach map/supply/combat;
- make Sonic a threat but not campaign-ending;
- establish Eggman’s competence.

### New content

- tutorial warnings;
- early operation: «Decoy Broadcast»;
- first Sonic confrontation event;
- Green Hill pacification mini-choice.

### Desired feeling

«Я строю первую военную машину, Sonic мешает, но я могу его переиграть».

---

## Act II — Industry and Money

### Goals

- introduce doctrine;
- introduce Tails/Amy;
- create economy specialization;
- Chemical Plant + Casino Night as strategic engine.

### New content

- Tails malware chain;
- Amy unrest chain;
- Casino financial scandal event;
- first intel operations.

---

## Act III — Ancient Power

### Goals

- Chaos Emeralds become central;
- Knuckles/Blaze/Silver foreshadowing;
- player chooses how aggressively to exploit chaos.

### New content

- Hidden Palace operation chain;
- Pumpkin Hill anomaly events;
- Master Emerald warnings;
- Project Gemerl prerequisites.

---

## Act IV — Capital and ARK

### Goals

- big political war;
- G.U.N. escalates;
- Gerald story opens;
- Shadow becomes major rival.

### New content

- Central City coup chain;
- ARK archive chain;
- Rouge deal chain;
- G.U.N. sanctions/blockade.

---

## Act V — Ascension

### Goals

- final preparation;
- world at boiling point;
- every earlier choice matters;
- final battle feels earned.

### New content

- G.U.N. Fleet phase;
- Super Sonic multi-phase battle;
- ending branches;
- epilogue statistics.

---

## 5. Конкретный порядок разработки

### Sprint 1 — UX and fairness

1. End Turn warning modal.
2. Battle prediction panel.
3. Better unrest breakdown.
4. Better threat breakdown.
5. Save slots.
6. Release HTML script.

### Sprint 2 — Economy depth

1. Region bonuses.
2. New infrastructure chains.
3. Energy policies.
4. Economy map layer.

### Sprint 3 — Hero AI

1. Hero personalities.
2. Better targeting logic.
3. Hero fatigue/injuries.
4. Hero operation warnings.

### Sprint 4 — Intel and spy layer

1. Infiltration levels.
2. Operation chains.
3. Intel map layer.
4. Counter-operation system.

### Sprint 5 — Story arcs

1. Gerald/ARK arc.
2. Metal Sonic autonomy arc.
3. Master Emerald dilemma.
4. Heavy King coup arc.

### Sprint 6 — Final battle and endings

1. Final battle campaign-state integration.
2. Multi-phase final battle.
3. Multiple endings.
4. Ending stats expansion.

### Sprint 7 — Refactor and test tools

1. Split data files.
2. Data validator.
3. Headless simulator.
4. Engine unit tests.
5. Versioned save migration.

---

## 6. Самые важные задачи прямо сейчас

Если выбирать только 10 задач, которые дадут максимальный эффект:

1. **End Turn warning modal** — чтобы игрок не проигрывал «вслепую».
2. **Battle prediction** — чтобы штурмы были честными.
3. **Unrest breakdown per zone** — чтобы восстания были понятными.
4. **Hero targeting preview** — хотя бы приблизительный: «Sonic likely targets weak zones».
5. **Save slots** — для standalone тестирования.
6. **Region bonuses** — чтобы карта стала стратегической.
7. **Hero personalities** — чтобы враг ощущался умным.
8. **Operation chains** — чтобы шпионский слой стал глубоким.
9. **Gerald/ARK story arc** — чтобы сюжет стал интригующим.
10. **Headless simulator** — чтобы балансировать игру не на ощущениях.

---

## 7. Главный критерий успеха V4

Игрок после 20–30 ходов должен думать не:

> «Я нажимаю кнопки и надеюсь, что Sonic не заберёт зону».

А:

> «Если я захвачу Chemical Plant сейчас, Tails начнёт диверсии, но я успею построить Radar Station. Если вместо этого взять Casino Night, у меня будут rings на Metal Sonic, но Amy раскачает unrest. Надо сначала провести Counterintelligence, потом ударить через Rail Canyon».

Вот это — настоящая стратегическая игра от лица Dr. Eggman.
