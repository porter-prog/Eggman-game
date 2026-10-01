# V3.3 — Hero Super Units + Dr. Eggman as player hero

Цель патча: после перехода к массовым армиям герои не должны превратиться в обычные рейдовые события. Sonic, Shadow, Knuckles, Omega, Blaze и другие по лору/геймплею являются super-unit threats: они могут прорубаться через большие массы Badniks. Но Eggman тоже не просто казначей — он главный босс, пилот, инженер и супер-юнит игрока.

---

## 1. Лорный ориентир

В официальной логике серии Eggman строит армии Badniks, мехи и Death Egg, а Sonic проходит через эти армии как action-platform hero. Точные kill-counts нигде не стандартизированы, поэтому баланс сделан не по буквальной каноничной таблице, а по tiers:

| Tier | Пример | Игровой смысл |
|---|---|---|
| Speed hero | Sonic | Может уничтожать сотни малых Badniks, если нет anti-hero обороны |
| Engineer/saboteur | Tails, Espio, Rouge | Уничтожают инфраструктуру, крадут ресурсы/данные, ломают подготовку |
| Heavy brawler | Knuckles, Omega | Пробивают укрепления или выжигают крупные гарнизоны |
| Reality/elemental | Silver, Blaze | Меняют правила боя: перемещают войска, выжигают базы |
| Rival boss-tier | Shadow | Бьёт по сильнейшему сектору и требует элитной защиты |
| Strategic military | G.U.N. Fleet | Удары по инфраструктуре, ring damage, pressure |
| Player super-unit | Dr. Eggman | Может лично оборонять сектор или вскрывать фронт, но не захватывает карту один |

---

## 2. Герои усилены под scale patch

После V3.2 армии стали сотнями/тысячами. Поэтому hero power теперь масштабируется через `HERO_POWER_SCALE = 18`.

Это значит:

- Sonic уже не “сила 34 против 1000 обороны”, а полноценная угроза около `600+` effective power в ранней игре.
- Shadow, Silver, Blaze, Omega становятся настоящими late-game super threats.
- Большая неподготовленная масса Badniks может быть уничтожена или рассеяна.
- Но укреплённая база с anti-hero units, fortifications, Intel/Chaos bonuses и Eggman лично может отбить рейд.

---

## 3. Eggman добавлен как отдельный герой игрока

Новое состояние в save:

```ts
s.eggman = {
  zoneId: "deathegg",
  cooldown: 0,
  integrity: 100,
  sorties: 0
}
```

Параметры:

- `zoneId` — где Eggman лично командует;
- `cooldown` — когда сможет снова действовать;
- `integrity` — состояние Egg Mobile / личного боевого комплекса;
- `sorties` — сколько личных операций уже проведено.

Старые сейвы автоматически получают Eggman hero state.

---

## 4. Eggman Power

Добавлена функция `eggmanPower(s)`.

Сила Eggman растёт от:

- акта кампании;
- готовности Death Egg;
- числа изученных технологий;
- engineering techs;
- robotics techs;
- chaos techs;
- final Death Egg Systems;
- integrity Egg Mobile;
- Intel/Chaos tactical bonuses.

На старте sanity-check:

```text
Eggman power ≈ 645
```

Это означает: Eggman уже опасен как boss-tier unit, но не может один сломать всю карту.

---

## 5. Новое действие: deploy Eggman

На своей зоне появилась кнопка:

```text
🥚 EGGMAN В СЕКТОР ⌘1
```

Эффект:

- Eggman перемещается в свой сектор;
- сектор получает большой defensive super-unit bonus;
- Eggman участвует в отражении рейдов;
- если герой проигрывает рейд, Eggman может дополнительно выбить героя из темпа;
- если герой побеждает, Egg Mobile получает серьёзные повреждения и отходит к Death Egg.

---

## 6. Новое действие: personal Eggman strike

На вражеской зоне появилась кнопка:

```text
🥚 ЛИЧНЫЙ УДАР EGGMAN
```

Стоимость:

- `1 CP`
- `350 rings`
- `1 chaos`
- `1 intel`

Эффект:

- Eggman не захватывает сектор один;
- но ослабляет оборону цели через sabotage;
- может уничтожить ключевой объект;
- если в зоне герой — втягивает его в личную дуэль и сбивает cooldown/темп;
- Egg Mobile получает повреждения и cooldown.

Sanity-check по Green Hill:

```text
Eggman strike vs Green Hill:
Eggman power ~761
Target defense ~867
Result: success
Defense weakened by ~26%
Egg Mobile integrity 90%
```

---

## 7. Eggman в hero raids

Если герой рейдит сектор, где находится Eggman:

- оборона получает Eggman super-unit bonus;
- battle report показывает, что Eggman лично командует;
- при отражении рейда Eggman получает небольшой damage, но герой уходит на более длинный cooldown;
- при прорыве героя Egg Mobile получает тяжёлый damage, Eggman отходит на Death Egg.

Sanity-check:

```text
Green Hill with Eggman:
Garrison defense ~1112
Raid result: attack repelled
Egg Mobile damaged slightly
```

---

## 8. Ремонт Eggman

Каждый ход:

- если Eggman на Death Egg: `+12% integrity`;
- если в полевом секторе: `+5% integrity`.

Если integrity ниже `35%`, Eggman не готов к личным вылетам.

---

## 9. Баланс-логика

Герои теперь должны ощущаться так:

- маленькая/средняя база без подготовки может быть разгромлена;
- огромная масса дешёвых Badniks всё ещё может потерять сотни юнитов за один рейд;
- anti-hero units и fortifications становятся важны;
- Intel и Chaos дают реальную боевую пользу;
- Eggman может лично стабилизировать критический фронт;
- но Eggman не должен заменять армию: он открывает окно, дуэлится и усиливает сектор, а не захватывает мир один.

---

## 10. Проверки

Проверено:

- `npx tsc --noEmit` — проходит;
- `npm run build` — проходит;
- standalone HTML обновлён: `release/eggman-empire-v3.html`;
- live preview запущен как `Eggman Empire V3.3`.
