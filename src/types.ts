export interface Car {
  id: string;
  name: string;
  price: number;
  unlocked: boolean;
  color: string; // Hex color code or custom styling label
  paintStyle: "Red" | "Blue" | "Green" | "White" | "Black" | "Gold" | "Silver" | "Neon" | "Galaxy" | "Fire" | "Ice";
  spoilerColor: string;
  wheelColor: string;
  wheelStyle: string; // Rim model
  wheelClass: "Sport" | "Drift" | "Racing" | "Carbon" | "Chrome";
  rarity: "Starter" | "Common" | "Rare" | "Epic" | "Legendary" | "Ultimate" | "Brand" | "Exclusive";
  stats: {
    speed: number;     // 1-10 base
    handling: number;  // 1-10 base
    drift: number;     // 1-10 base
    nitro: number;     // 1-10 base
    braking: number;   // 1-10 base
  };
  upgrades: {
    engine: number;    // Level 1-20
    turbo: number;     // Level 1-10
    nitro: number;     // Level 1-10
    brakes: number;    // Level 1-10
    handling: number;  // Level 1-10
  };
  bodyParts: {
    spoiler: boolean;
    kapot: boolean;
    bumper: boolean;
    sideSkirt: boolean;
    diffuser: boolean;
    roof: boolean;
  };
  width: number;
  length: number;
  height: number;
}

export interface CareerMatch {
  id: number;
  name: string;
  laps: number;
  reward: number;
  diamondReward: number;
  difficulty: "Oson" | "O'rtacha" | "Qiyin" | "Afsonaviy";
  weather: "Quyoshli" | "Yomg'irli" | "Kechki" | "Tungi Yomg'ir" | "Kop-Qor" | "Qalin Tuman";
  trackLength: number; // in meters
  aiSpeed: number; // multiplier
  completed: boolean;
  mapType: string; // One of the 15 maps
}

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  reward: number; // Coins
  diamondReward: number;
  xpReward: number;
  type: "drift" | "win" | "nitro" | "earn";
  completed: boolean;
  claimed: boolean;
}

export interface WeeklyMission {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  reward: number; // Coins
  diamondReward: number;
  xpReward: number;
  type: "drift" | "win" | "km" | "buy";
  completed: boolean;
  claimed: boolean;
}

export interface GameAchievement {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  reward: number;
  diamondReward: number;
  completed: boolean;
}

export interface PlayerProfile {
  name: string;
  avatarId: string;
  avatarFrame: "Common" | "Rare" | "Epic" | "Legendary";
  level: number;
  xp: number;
  coins: number;
  diamonds: number;
  currentCarId: string;
  ownedCarIds: string[];
  wonRaces: number;
  totalRaces: number;
  currentWinStreak: number;
  maxWinStreak: number;
  rankRating: number; // For online ranking matchmaking
  clanName: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  senderLevel: number;
  senderFrame: "Common" | "Rare" | "Epic" | "Legendary";
  message: string;
  timestamp: string;
  isQuickChat?: boolean;
}

export interface CarPassTier {
  level: number;
  requiredXp: number;
  rewardType: "Coins" | "Diamonds" | "CarSkin" | "WheelSkin" | "SmokeEffect" | "NeonLight" | "NitroEffect" | "EngineCard" | "ExclusiveCar" | "ExclusiveAvatar";
  rewardName: string;
  rewardValue: number | string;
  premiumRewardType?: "Coins" | "Diamonds" | "CarSkin" | "WheelSkin" | "ExclusiveCar";
  premiumRewardName?: string;
  premiumRewardValue?: number | string;
  claimedFree: boolean;
  claimedPremium: boolean;
}
