import { CareerMatch, DailyMission, WeeklyMission, GameAchievement } from "../types";

export const MAPS_LIST_DATA = [
  "City Night",
  "Tokyo",
  "Dubai",
  "Desert",
  "Snow Mountain",
  "Forest Road",
  "Beach Highway",
  "Canyon",
  "Airport",
  "Industrial Zone",
  "Neon City",
  "Volcano Road",
  "Space Highway",
  "Cyber City",
  "Storm Valley"
];

// Procedurally generate 200 custom career stages
const generate200CareerMatches = (): CareerMatch[] => {
  const matches: CareerMatch[] = [];
  const difficulties: Array<"Oson" | "O'rtacha" | "Qiyin" | "Afsonaviy"> = [
    "Oson",
    "O'rtacha",
    "Qiyin",
    "Afsonaviy"
  ];
  
  const weatherPresets: Array<"Quyoshli" | "Yomg'irli" | "Kechki" | "Tungi Yomg'ir" | "Kop-Qor" | "Qalin Tuman"> = [
    "Quyoshli",
    "Yomg'irli",
    "Kechki",
    "Tungi Yomg'ir",
    "Kop-Qor",
    "Qalin Tuman"
  ];

  for (let i = 1; i <= 200; i++) {
    const mapType = MAPS_LIST_DATA[(i - 1) % MAPS_LIST_DATA.length];
    
    // Smooth escalade in difficulty across 200 stages
    let difficulty: "Oson" | "O'rtacha" | "Qiyin" | "Afsonaviy" = "Oson";
    if (i > 150) difficulty = "Afsonaviy";
    else if (i > 80) difficulty = "Qiyin";
    else if (i > 25) difficulty = "O'rtacha";

    const weather = weatherPresets[Math.floor((i * 1.3) % weatherPresets.length)];
    
    // Laps scaling 2 to 6 laps
    const laps = 2 + Math.floor(i / 45);
    
    // Reward scales up progressively (e.g., 500 up to 100,000 Coins)
    const reward = 1000 + (i * 450) + (difficulty === "Afsonaviy" ? 25000 : difficulty === "Qiyin" ? 10000 : difficulty === "O'rtacha" ? 3000 : 0);
    const diamondReward = Math.max(1, Math.floor(i / 10) + (difficulty === "Afsonaviy" ? 15 : difficulty === "Qiyin" ? 5 : 2));

    // boss stage label
    const isBoss = i % 10 === 0;
    const stageName = isBoss 
      ? `BOSS CHALLENGE: ${mapType} Master [Stage ${i}]`
      : `${mapType} Sprint - Stage ${i}`;

    matches.push({
      id: i,
      name: stageName,
      laps,
      reward: isBoss ? reward * 2 : reward,
      diamondReward: isBoss ? diamondReward * 3 : diamondReward,
      difficulty,
      weather,
      trackLength: 1000 + (i * 40),
      aiSpeed: 0.85 + (i * 0.0018), // scales from 0.85 to 1.2+ AI speed modifier
      completed: i === 1, // Start with only Stage 1 unlocked
      mapType
    });
  }
  return matches;
};

export const INSTANCE_CAREER_MATCHES = generate200CareerMatches();

export const INITIAL_DAILY_MISSIONS: DailyMission[] = [
  {
    id: "dm_1",
    title: "3 ta Poyga",
    description: "Istalgan rejimda 3 ta poyga marrasiga yetib boring",
    target: 3,
    current: 0,
    reward: 1500,
    diamondReward: 5,
    xpReward: 200,
    type: "win",
    completed: false,
    claimed: false
  },
  {
    id: "dm_2",
    title: "Drift Ustasi",
    description: "Davrada kamida 1,500 drift ballarini to'plang",
    target: 1500,
    current: 0,
    reward: 2000,
    diamondReward: 8,
    xpReward: 200,
    type: "drift",
    completed: false,
    claimed: false
  },
  {
    id: "dm_3",
    title: "Nitro Shiddat",
    description: "O'yinda nitro yoqilg'isidan 1 marta to'liq foydalaning",
    target: 1,
    current: 0,
    reward: 1000,
    diamondReward: 4,
    xpReward: 200,
    type: "nitro",
    completed: false,
    claimed: false
  },
  {
    id: "dm_4",
    title: "Mablag' yig'ish",
    description: "Poygalar orqali jami 5,000 Coin ishlab toping",
    target: 5000,
    current: 0,
    reward: 2500,
    diamondReward: 10,
    xpReward: 200,
    type: "earn",
    completed: false,
    claimed: false
  }
];

export const INITIAL_WEEKLY_MISSIONS: WeeklyMission[] = [
  {
    id: "wm_1",
    title: "Marrada Birinchi Bo'l",
    description: "Xalqaro darajadagi turnirlarda 25 marta g'olib chiqing",
    target: 25,
    current: 0,
    reward: 15000,
    diamondReward: 100,
    xpReward: 1000,
    type: "win",
    completed: false,
    claimed: false
  },
  {
    id: "wm_2",
    title: "Cheksiz Yo'l",
    description: "Kross musobaqalari davomida jami 100 km masofani bosing (100,000 metr)",
    target: 100000,
    current: 0,
    reward: 20000,
    diamondReward: 120,
    xpReward: 1000,
    type: "km",
    completed: false,
    claimed: false
  },
  {
    id: "wm_3",
    title: "Drift Qiroli",
    description: "Boshqaruvni yo'qotmasdan 20 marta o'tkir drift burchaklarini bajaring",
    target: 20,
    current: 0,
    reward: 12000,
    diamondReward: 80,
    xpReward: 1000,
    type: "drift",
    completed: false,
    claimed: false
  }
];

export const INITIAL_ACHIEVEMENTS: GameAchievement[] = [
  {
    id: "ach_1",
    title: "Garaj Ustasi I",
    description: "Jami 5 ta turli xil poyga moshinalariga egalik qiling",
    target: 5,
    current: 1,
    reward: 5000,
    diamondReward: 15,
    completed: false
  },
  {
    id: "ach_2",
    title: "Professional Tuner",
    description: "Moshina dvigateli ko'rsatkichini maksimal 20-darajaga yetkazing",
    target: 20,
    current: 1,
    reward: 15000,
    diamondReward: 50,
    completed: false
  },
  {
    id: "ach_3",
    title: "Hammasini Yeng",
    description: "Chempionatda jami 50 ta bosqich g'olibligini qo'lga kiriting",
    target: 50,
    current: 0,
    reward: 30000,
    diamondReward: 100,
    completed: false
  },
  {
    id: "ach_4",
    title: "Super Millioner",
    description: "Poyga sandiqlaridan jami 500,000 Coin yig'ing",
    target: 500000,
    current: 0,
    reward: 45000,
    diamondReward: 150,
    completed: false
  },
  {
    id: "ach_5",
    title: "Win Streak Master",
    description: "Ketma-ket mag'lubiyatsiz 10 marta 1-o'rinni egallang",
    target: 10,
    current: 0,
    reward: 20000,
    diamondReward: 80,
    completed: false
  },
  {
    id: "ach_6",
    title: "Star Drop Ochuvchi",
    description: "Jami 30 marta Star Drop sandiqlarni muvaffaqiyatli ochish",
    target: 30,
    current: 0,
    reward: 10000,
    diamondReward: 40,
    completed: false
  },
  {
    id: "ach_7",
    title: "Luks Kolleksiyoner",
    description: "Ultimate toifasidagi moshinalardan birontasini sotib oling",
    target: 1,
    current: 0,
    reward: 50000,
    diamondReward: 200,
    completed: false
  }
];
