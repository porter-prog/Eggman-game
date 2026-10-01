import { UNIT_MAP } from "./data";
import type { GameState } from "./types";

export interface EventChoice {
  label: string;
  hint: string;
  apply: (s: GameState) => string;
}

export interface EventDef {
  id: string;
  title: string;
  icon: string;
  text: string;
  weight: number;
  when?: (s: GameState) => boolean;
  choices: EventChoice[];
}

function reserveCount(s: GameState): number {
  return Object.values(s.reserve).reduce((a, b) => a + b, 0);
}

function loseReserve(s: GameState, n: number): string[] {
  const lost: string[] = [];
  const ids = Object.keys(s.reserve).filter((k) => s.reserve[k] > 0);
  for (let i = 0; i < n && ids.length; i++) {
    const id = ids[Math.floor(Math.random() * ids.length)];
    if (s.reserve[id] > 0) {
      s.reserve[id] -= 1;
      lost.push(UNIT_MAP[id]?.name ?? id);
      if (s.reserve[id] <= 0) {
        delete s.reserve[id];
        const idx = ids.indexOf(id);
        if (idx >= 0) ids.splice(idx, 1);
      }
    }
  }
  return lost;
}

function ownedZones(s: GameState) {
  return Object.keys(s.zones).filter(
    (id) => s.zones[id].owner === "eggman" && id !== "deathegg",
  );
}

export const EVENTS: EventDef[] = [
  {
    id: "orbot_report",
    title: "ОТЧЁТ ОБ ЭФФЕКТИВНОСТИ",
    icon: "📊",
    weight: 10,
    text: "Орбот подготовил 340-страничный отчёт о перерасходе энергии. Он очень гордится диаграммами.",
    choices: [
      {
        label: "Перебросить энергию на заводы",
        hint: "+12 колец, +6 лома, недовольство +4",
        apply: (s) => {
          s.rings += 12;
          s.scrap += 6;
          s.globalThreat += 4;
          return "Энергия переброшена: заводы работают в ночную смену (+12 колец, +6 лома).";
        },
      },
      {
        label: "Внимательно прочитать отчёт",
        hint: "+8 науки, угроза −3",
        apply: (s) => {
          s.science += 8;
          s.globalThreat = Math.max(0, s.globalThreat - 3);
          return "Вы прочли отчёт целиком. Орбот в шоке. Наука +8, моральный дух +1.";
        },
      },
      {
        label: "Сжечь отчёт в реакторе",
        hint: "+8 энергии этим ходом, Кьюбот в панике",
        apply: (s) => {
          s.scrap += 4;
          return "Отчёт сожжён. Он горел ярко и полезно (+4 лома). Кьюбот держит огнетушитель.";
        },
      },
    ],
  },
  {
    id: "cubot_chip",
    title: "ЯЗЫКОВОЙ ЧИП КЬЮБОТА",
    icon: "🏴‍☠️",
    weight: 10,
    text: "Кьюбот опять перепрошил себе голосовой модуль. Теперь он говорит как пират. Или как оперный певец. Зависит от погоды.",
    choices: [
      {
        label: "Оставить как есть — это весело",
        hint: "+10 колец (снятся сюжеты для рекламы), угроза +5",
        apply: (s) => {
          s.rings += 10;
          s.globalThreat += 5;
          return "Пиратская реклама Дез Эгга собрала 10 колец и очень много внимания полиции.";
        },
      },
      {
        label: "Перепрошить на «нормальный»",
        hint: "+5 науки, Кьюбот обижен",
        apply: (s) => {
          s.science += 5;
          return "Кьюбот говорит нормально. Скучно, зато +5 науки в калибровке модуля.";
        },
      },
    ],
  },
  {
    id: "gun_ceasefire",
    title: "ПЕРЕМИРИЕ ОТ G.U.N.",
    icon: "🤝",
    weight: 8,
    when: (s) => s.act >= 2,
    text: "Командование предлагает перемирие: вы не стреляете в их конвои, они не пишут на вас докладные.",
    choices: [
      {
        label: "Подписать перемирие",
        hint: "угроза −18, следующий ход: −1 командный очко",
        apply: (s) => {
          s.globalThreat = Math.max(0, s.globalThreat - 18);
          s.cp = Math.max(0, s.cp - 1);
          return "Перемирие подписано. Угроза −18. Юристы съели один командный час.";
        },
      },
      {
        label: "Отказаться и оскорбить посланника",
        hint: "угроза +6, +1 командный очко, +20 колец",
        apply: (s) => {
          s.globalThreat += 6;
          s.cp += 1;
          s.rings += 20;
          return "Вы отказали с театральной жестокостью. Мораль войск +1 командное очко, касса +20 колец.";
        },
      },
    ],
  },
  {
    id: "badnik_defect",
    title: "БАДНИКИ ЗАДУМАЛИСЬ",
    icon: "💭",
    weight: 9,
    when: (s) => reserveCount(s) >= 4,
    text: "Группа бадников начала задавать вопросы вроде «а зачем мы ему?» и «а что если не надо?».",
    choices: [
      {
        label: "Перепрошивка лояльности",
        hint: "−45 колец, +4 науки",
        apply: (s) => {
          const cost = Math.min(45, s.rings);
          s.rings -= cost;
          s.science += 4;
          return `Перепрошивка завершена (−${cost} колец). Бадники снова счастливы и глупы. +4 науки.`;
        },
      },
      {
        label: "Пусть уходят, нам меньше платить",
        hint: "потеря 2 бадников, угроза −10",
        apply: (s) => {
          const lost = loseReserve(s, 2);
          s.globalThreat = Math.max(0, s.globalThreat - 10);
          return `Свободные бадники ушли в закат (${lost.join(", ") || "никто"}). Герои вас почти похвалили. Угроза −10.`;
        },
      },
    ],
  },
  {
    id: "emerald_rumor",
    title: "СЛУХ ОБ ИЗУМРУДЕ",
    icon: "💠",
    weight: 8,
    when: (s) => s.emeralds < 7 && s.act >= 2,
    text: "Пьяный торговец в казино продаёт карту с отметкой «зелёная штука, очень блестит, дорого».",
    choices: [
      {
        label: "Купить карту",
        hint: "−70 колец, +1 изумруд (если повезёт)",
        apply: (s) => {
          s.rings -= 70;
          if (Math.random() < 0.55) {
            s.emeralds += 1;
            s.chaos += 2;
            return "Карта оказалась подлинной! Изумруд добыт, энергия Хаоса +2.";
          }
          return "Карта оказалась рисунком синего ежа, дерущегося кулаками. Деньги ушли.";
        },
      },
      {
        label: "Купить торговца (в рассрочку)",
        hint: "−25 колец, +10 лома",
        apply: (s) => {
          s.rings -= 25;
          s.scrap += 10;
          return "Торговец продал вам свой фургон. Внутри был металл: +10 лома.";
        },
      },
    ],
  },
  {
    id: "scrap_shortage",
    title: "ДЕФИЦИТ ЛОМА",
    icon: "⚙️",
    weight: 9,
    text: "Заводы стоят: лом закончился, а recycle-линия забита остатками Дез Эгга версии 4.",
    choices: [
      {
        label: "Срочно закупить лом у контрабандистов",
        hint: "−60 колец, +22 лома",
        apply: (s) => {
          s.rings -= 60;
          s.scrap += 22;
          return "Контрабандисты привезли 22 лома. Часть его подозрительно пищит.";
        },
      },
      {
        label: "Разобрать пару бадников на запчасти",
        hint: "−2 бадника, +16 лома, угроза +3",
        apply: (s) => {
          const lost = loseReserve(s, 2);
          s.scrap += 16;
          s.globalThreat += 3;
          return `Разобраны: ${lost.join(", ") || "ничего"}. Получено 16 лома и один нерв Орбота.`;
        },
      },
    ],
  },
  {
    id: "flicky",
    title: "ПОБЕГ ФЛИККИ",
    icon: "🐦",
    weight: 9,
    text: "Местные птицы выклевали замки капсул и освобождают животных из бадников. Прямо на камеру.",
    choices: [
      {
        label: "Разогнать толпу бадниками",
        hint: "−1 бадник, недовольство в зонах −15",
        apply: (s) => {
          loseReserve(s, 1);
          for (const z of ownedZones(s)) {
            s.zones[z].threat = Math.max(0, s.zones[z].threat - 15);
          }
          return "Протест разогнан. Недовольство во всех зонах −15. Один бадник уехал в ремонт.";
        },
      },
      {
        label: "Выпустить пресс-релиз: «это был план»",
        hint: "угроза +6, +25 колец, +3 науки",
        apply: (s) => {
          s.globalThreat += 6;
          s.rings += 25;
          s.science += 3;
          return "Пресс-релиз вышел в эфир. 25 колец от новостных каналов, 3 науки от изучения пиара.";
        },
      },
    ],
  },
  {
    id: "casino_heist",
    title: "ОГРАБЛЕНИЕ КАЗИНО",
    icon: "🎰",
    weight: 8,
    when: (s) => s.rings >= 100,
    text: "Орбот нашёл схему: вложить кольца в «честный» пинбол-автомат и забрать куш. Шанс 50/50.",
    choices: [
      {
        label: "Поставить 100 колец",
        hint: "50%: +280 колец, 50%: потеря ставки",
        apply: (s) => {
          s.rings -= 100;
          if (Math.random() < 0.5) {
            s.rings += 280;
            return "ДЖЕКПОТ! +280 колец. Орбот впервые в жизни кричал «бинго».";
          }
          return "Автомат оказался сильнее. 100 колец остались в казино. Ну, всё равно ваше же казино.";
        },
      },
      {
        label: "Не рисковать бюджетом империи",
        hint: "+8 колец (процент с автоматов)",
        apply: (s) => {
          s.rings += 8;
          return "Вы отказались от азартной игры. Скучно, но бюджет цел. +8 колец.";
        },
      },
    ],
  },
  {
    id: "metal_malfunction",
    title: "МЕТАЛ СОННИК БУНТУЕТ",
    icon: "🤖",
    weight: 7,
    when: (s) => (s.reserve.metalsonic ?? 0) > 0,
    text: "Метал Сонник отказывается выходить на связь и что-то бормочет про «настоящего Соника».",
    choices: [
      {
        label: "Полная перепрошивка личности",
        hint: "−70 колец, +6 науки",
        apply: (s) => {
          s.rings -= 70;
          s.science += 6;
          return "Личность перезаписана. Метал Сонник снова называет вас «создатель». +6 науки.";
        },
      },
      {
        label: "Оставить как есть — он же эффективен",
        hint: "+2 хаоса, угроза +8",
        apply: (s) => {
          s.chaos += 2;
          s.globalThreat += 8;
          return "Метал Сонник остался свободным в решениях. Эффективность +2 хаоса, вопросы безопасности +8 угрозы.";
        },
      },
    ],
  },
  {
    id: "hooligans",
    title: "ХУЛИГАНЫ НА ЗАКАЗ",
    icon: "🎯",
    weight: 7,
    when: (s) => s.rings >= 120 && s.act >= 2,
    text: "Банда Фэнга предлагает «по-тихому» испортить героям вечер за 120 колец.",
    choices: [
      {
        label: "Нанять хулиганов",
        hint: "−120 колец, герои ослаблены на ход",
        apply: (s) => {
          s.rings -= 120;
          for (const h of Object.values(s.heroes)) h.cooldown = Math.max(h.cooldown, 1);
          return "Хулиганы сработали: все герои ослаблены на этот ход. Фэнг просит ещё.";
        },
      },
      {
        label: "Отказать — я сам себе хулиган",
        hint: "+4 науки, угроза +2",
        apply: (s) => {
          s.science += 4;
          s.globalThreat += 2;
          return "Вы отказали и гордо хлопнули дверью. +4 науки, +2 угрозы.";
        },
      },
    ],
  },
  {
    id: "egg_diary",
    title: "МЕМУАРЫ ЭГГМАНА",
    icon: "📕",
    weight: 8,
    text: "Ночью вы написали 40 страниц автобиографии «Я, Яйцо: история гения». Издатель ждёт решения.",
    choices: [
      {
        label: "Издать за свой счёт",
        hint: "−40 колец, +30 колец через рекламу, угроза −5",
        apply: (s) => {
          s.rings -= 40;
          s.rings += 30;
          s.globalThreat = Math.max(0, s.globalThreat - 5);
          return "Тираж разошёлся среди бадников. Чистая прибыль −10 колец, но пиар сработал: угроза −5.";
        },
      },
      {
        label: "Использовать главы как научные заметки",
        hint: "+12 науки",
        apply: (s) => {
          s.science += 12;
          return "Ваши мемуары оказались полезнее учебника. +12 науки.";
        },
      },
    ],
  },
  {
    id: "tails_virus",
    title: "ВИРУС ОТ ТЕЙЛЗА",
    icon: "🦊",
    weight: 8,
    when: (s) => s.act >= 2,
    text: "В сети бадников обнаружен вирус с подписью «Miles Prower, 8 лет». Он меняет приказы на «обниматься».",
    choices: [
      {
        label: "Полная очистка сети",
        hint: "−35 колец, угроза −6",
        apply: (s) => {
          s.rings -= 35;
          s.globalThreat = Math.max(0, s.globalThreat - 6);
          return "Сеть очищена (−35 колец). Бадники перестали обниматься. Угроза −6.";
        },
      },
      {
        label: "Изучить код вируса",
        hint: "+10 науки, −1 бадник",
        apply: (s) => {
          s.science += 10;
          loseReserve(s, 1);
          return "Код изучен (+10 науки), но один бадник ушёл в закат обниматься с кустом.";
        },
      },
    ],
  },
  {
    id: "prisoner_escape",
    title: "ПОБЕГ ПЛЕННИКА",
    icon: "🔓",
    weight: 7,
    when: (s) => s.capturedHeroes > 0,
    text: "Один из пленённых героев выломал решётку Тюремного Яйца... ложкой. Или кулаком.",
    choices: [
      {
        label: "Улучшить камеры",
        hint: "−50 колец, пленники держатся крепче",
        apply: (s) => {
          s.rings -= 50;
          s.scrap += 6;
          return "Камеры усилены титановыми ложками (−50 колец, +6 лома от старых решёток).";
        },
      },
      {
        label: "Отпустить под расписку (шутка)",
        hint: "угроза −12, +1 освобождённый герой",
        apply: (s) => {
          s.globalThreat = Math.max(0, s.globalThreat - 12);
          s.capturedHeroes = Math.max(0, s.capturedHeroes - 1);
          for (const h of Object.values(s.heroes)) {
            if (h.captured) {
              h.captured = false;
              break;
            }
          }
          return "Пленник отпущен «под расписку». Угроза −12. Орбот не понял шутки.";
        },
      },
    ],
  },
  {
    id: "knuckles_tunnel",
    title: "ТАЙНЫЙ ТОННЕЛЬ",
    icon: "⛏️",
    weight: 7,
    when: (s) => s.act >= 3,
    text: "Наклз прорыл тоннель под одной из ваших зон. Он не заметил, что вы заметили.",
    choices: [
      {
        label: "Заложить в тоннель ловушку",
        hint: "−30 колец, Наклз ослаблен, +4 науки",
        apply: (s) => {
          s.rings -= 30;
          if (s.heroes.knuckles) s.heroes.knuckles.cooldown = 2;
          s.science += 4;
          return "Ловушка сработала: Наклз в отключке на 2 хода. +4 науки по итогам опыта.";
        },
      },
      {
        label: "Использовать тоннель как склад",
        hint: "+18 лома, недовольство +6 в зонах",
        apply: (s) => {
          s.scrap += 18;
          for (const z of ownedZones(s)) s.zones[z].threat += 6;
          return "Тоннель превращён в склад: +18 лома. Местные недовольны шумом: недовольство +6.";
        },
      },
    ],
  },
];

export const EVENT_MAP: Record<string, EventDef> = Object.fromEntries(
  EVENTS.map((e) => [e.id, e]),
);
