import React, { useState, useEffect } from "react";
import { Car, CareerMatch, DailyMission, WeeklyMission, GameAchievement, PlayerProfile, ChatMessage, CarPassTier } from "./types";
import { INITIAL_CARS_DATA } from "./data/cars";
import { 
  INSTANCE_CAREER_MATCHES, 
  INITIAL_DAILY_MISSIONS, 
  INITIAL_WEEKLY_MISSIONS, 
  INITIAL_ACHIEVEMENTS,
  MAPS_LIST_DATA
} from "./data/career";
import { TRANSLATIONS, Language } from "./data/translations";

// Custom components
import ThreeGame from "./components/ThreeGame";
import Garage from "./components/Garage";
import UnityDeveloperHub from "./components/UnityDeveloperHub";

import { 
  Trophy, 
  Car as CarIcon, 
  Coins, 
  Settings, 
  BookOpen, 
  Star, 
  Flame, 
  CheckCircle, 
  Calendar,
  Layers,
  ChevronRight,
  Sparkles,
  Shield,
  Clock,
  AlertCircle,
  Volume2,
  VolumeX,
  MessageSquare,
  Users,
  Compass,
  Award,
  Box,
  Gift,
  HelpCircle,
  Crown,
  Disc,
  Check,
  Send,
  Trash2,
  RefreshCw,
  Lock,
  Globe,
  PlusCircle,
  Coins as CoinIcon,
  Gem
} from "lucide-react";
import { GlobalAudio } from "./utils/audio";

// Initializing beautiful mock global leaderboard static listing
const GENERATED_LEADERBOARD_INITIAL = [
  { rank: 1, name: "Storm_Drifter", car: "Chiron Super", rating: 9850, lvl: 82, badge: "Legendary" },
  { rank: 2, name: "Apex_Phantom", car: "Koenigsegg Jesko", rating: 9400, lvl: 75, badge: "Legendary" },
  { rank: 3, name: "Tokyo_Slidex", car: "Nissan GT-R R35", rating: 8890, lvl: 68, badge: "Epic" },
  { rank: 4, name: "Night_Rider", car: "BMW M8", rating: 8120, lvl: 59, badge: "Epic" },
  { rank: 5, name: "Turbo_Nailer", car: "Toyota Supra MK4", rating: 7600, lvl: 52, badge: "Epic" },
  { rank: 6, name: "Subzero_Fly", car: "Porsche 911 Turbo", rating: 6900, lvl: 46, badge: "Rare" },
  { rank: 7, name: "X-Press_Biker", car: "Mazda RX-7", rating: 6150, lvl: 39, badge: "Rare" },
  { rank: 8, name: "Carbon_Cop", car: "Ford Mustang GT", rating: 5500, lvl: 35, badge: "Rare" },
  { rank: 9, name: "Neon_Demon", car: "Honda Civic Type-R", rating: 4800, lvl: 28, badge: "Common" },
  { rank: 10, name: "Rookie_DriverX", car: "Falcon S", rating: 3900, lvl: 14, badge: "Common" }
];

// Car Pass Season Tiers Data
const CAR_PASS_TIERS_GEN = (): CarPassTier[] => {
  const rewards: Array<"Coins" | "Diamonds" | "CarSkin" | "WheelSkin" | "SmokeEffect" | "NeonLight"> = [
    "Coins", "Diamonds", "Coins", "Diamonds", "CarSkin", 
    "Coins", "Diamonds", "WheelSkin", "Coins", "CarSkin"
  ];
  
  const names = [
    "5,000 Coins Pack", "20 Diamonds Gem", "10,000 Coins Pack", "50 Diamonds Gem", "Gold Metallic Vinyl",
    "15,000 Coins Bundle", "80 Premium Diamonds", "Carbon Fiber Wheel Set", "30,000 Giant Coins", "Galaxy animated Hologram Paint"
  ];

  const vals = [5000, 20, 10000, 50, "Gold Metallic", 15000, 80, "Carbon Fib", 30000, "Galaxy Hologram"];

  const tiers: CarPassTier[] = [];
  for (let i = 1; i <= 10; i++) {
    tiers.push({
      level: i,
      requiredXp: i * 350,
      rewardType: rewards[(i - 1) % rewards.length],
      rewardName: names[(i - 1) % names.length],
      rewardValue: vals[(i - 1) % vals.length],
      premiumRewardType: i % 3 === 0 ? "Diamonds" : "Coins",
      premiumRewardName: i % 3 === 0 ? "150 Diamonds Super Vault" : "40,000 Premium Coins",
      premiumRewardValue: i % 3 === 0 ? 150 : 40000,
      claimedFree: false,
      claimedPremium: false
    });
  }
  return tiers;
};

// Chat feed simulation arrays
const SIMULATED_CHAT_LOBBY: ChatMessage[] = [
  { id: "c1", sender: "Drift_Pharaoh", senderLevel: 45, senderFrame: "Epic", message: "Supra MK4 drift burchagi daxshat, siljish ajoyib!", timestamp: "12:44" },
  { id: "c2", sender: "SpeedyGonzales", senderLevel: 28, senderFrame: "Rare", message: "Dubai Map can reach 320 KMH on straight road!", timestamp: "12:45" },
  { id: "c3", sender: "Baku_Driver", senderLevel: 14, senderFrame: "Common", message: "Stage 42 da AI moshinalari juda tez ekan, qanday o'tish mumkin?", timestamp: "12:47" },
  { id: "c4", sender: "NeonGlow_R-Spec", senderLevel: 62, senderFrame: "Legendary", message: "Upgrade engine to level 20 to easily win boss stages!", timestamp: "12:48" },
  { id: "c5", sender: "Alex_Nitro", senderLevel: 31, senderFrame: "Rare", message: "Yomg'irli havoda drifting ballarini yig'ish ancha oson", timestamp: "12:49" }
];

export default function App() {
  // 1. Language States
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem("turbo_legends_lang_v1");
    return (saved as Language) || "uz";
  });

  const translations = TRANSLATIONS[lang] || TRANSLATIONS.uz;

  // 2. Saved States
  const [cars, setCars] = useState<Car[]>(() => {
    const saved = localStorage.getItem("turbo_legends_cars_v2");
    if (saved) {
      try {
        const parsed: Car[] = JSON.parse(saved);
        const parsedIds = new Set(parsed.map((c) => c.id));
        const missing = INITIAL_CARS_DATA.filter((c) => !parsedIds.has(c.id));
        if (missing.length > 0) {
          return [...parsed, ...missing];
        }
        return parsed;
      } catch (e) {
        return INITIAL_CARS_DATA;
      }
    }
    return INITIAL_CARS_DATA;
  });

  const [matches, setMatches] = useState<CareerMatch[]>(() => {
    const saved = localStorage.getItem("turbo_legends_matches_v2");
    return saved ? JSON.parse(saved) : INSTANCE_CAREER_MATCHES;
  });

  const [dailyMissions, setDailyMissions] = useState<DailyMission[]>(() => {
    const saved = localStorage.getItem("turbo_legends_daily_v2");
    return saved ? JSON.parse(saved) : INITIAL_DAILY_MISSIONS;
  });

  const [weeklyMissions, setWeeklyMissions] = useState<WeeklyMission[]>(() => {
    const saved = localStorage.getItem("turbo_legends_weekly_v2");
    return saved ? JSON.parse(saved) : INITIAL_WEEKLY_MISSIONS;
  });

  const [achievements, setAchievements] = useState<GameAchievement[]>(() => {
    const saved = localStorage.getItem("turbo_legends_achieve_v2");
    return saved ? JSON.parse(saved) : INITIAL_ACHIEVEMENTS;
  });

  const [profile, setProfile] = useState<PlayerProfile>(() => {
    const saved = localStorage.getItem("turbo_legends_profile_v2");
    return saved ? JSON.parse(saved) : {
      name: "Pilot_Legends",
      avatarId: "avatar_01",
      avatarFrame: "Common",
      level: 1,
      xp: 0,
      coins: 35000,
      diamonds: 25,
      currentCarId: "falcon_s",
      ownedCarIds: ["falcon_s"],
      wonRaces: 0,
      totalRaces: 0,
      currentWinStreak: 0,
      maxWinStreak: 0,
      rankRating: 1500,
      clanName: "TURBO RACERS UZ"
    };
  });

  const [carPassTiers, setCarPassTiers] = useState<CarPassTier[]>(() => {
    const saved = localStorage.getItem("turbo_legends_pass_v1");
    return saved ? JSON.parse(saved) : CAR_PASS_TIERS_GEN();
  });

  const [carPassXP, setCarPassXP] = useState<number>(() => {
    const saved = localStorage.getItem("turbo_legends_pass_xp_v1");
    return saved ? parseInt(saved) : 0;
  });

  const [starDrops, setStarDrops] = useState<number>(() => {
    const saved = localStorage.getItem("turbo_legends_stardrops_v1");
    return saved ? parseInt(saved) : 4; // starting chests
  });

  // Navigation: "race" | "garage" | "career" | "missions" | "pass" | "leaderboard" | "clans" | "unity"
  const [activeTab, setActiveTab] = useState<"race" | "garage" | "career" | "missions" | "pass" | "leaderboard" | "clans" | "unity">("race");
  const [activeMatchIndex, setActiveMatchIndex] = useState<number>(0);
  const [raceModeSelected, setRaceModeSelected] = useState<"campaign" | "freeride">("campaign");

  // Audio configuration settings
  const [soundOn, setSoundOn] = useState<boolean>(() => {
    const saved = localStorage.getItem("turbo_sound_enabled");
    return saved !== "false";
  });

  // Simulated Chat Stream State
  const [chats, setChats] = useState<ChatMessage[]>(SIMULATED_CHAT_LOBBY);
  const [userMsg, setUserMsg] = useState<string>("");

  // Star drop random result feedback popup modal
  const [dropAward, setDropAward] = useState<{ title: string; image?: string; show: boolean } | null>(null);

  // Synchronize localStorage
  useEffect(() => {
    localStorage.setItem("turbo_legends_lang_v1", lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem("turbo_legends_cars_v2", JSON.stringify(cars));
  }, [cars]);

  useEffect(() => {
    localStorage.setItem("turbo_legends_matches_v2", JSON.stringify(matches));
  }, [matches]);

  useEffect(() => {
    localStorage.setItem("turbo_legends_daily_v2", JSON.stringify(dailyMissions));
  }, [dailyMissions]);

  useEffect(() => {
    localStorage.setItem("turbo_legends_weekly_v2", JSON.stringify(weeklyMissions));
  }, [weeklyMissions]);

  useEffect(() => {
    localStorage.setItem("turbo_legends_achieve_v2", JSON.stringify(achievements));
  }, [achievements]);

  useEffect(() => {
    localStorage.setItem("turbo_legends_profile_v2", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("turbo_legends_pass_v1", JSON.stringify(carPassTiers));
  }, [carPassTiers]);

  useEffect(() => {
    localStorage.setItem("turbo_legends_pass_xp_v1", carPassXP.toString());
  }, [carPassXP]);

  useEffect(() => {
    localStorage.setItem("turbo_legends_stardrops_v1", starDrops.toString());
  }, [starDrops]);

  // Audio startup when activeTab swaps
  useEffect(() => {
    if (activeTab === "race") {
      GlobalAudio.setMusicIntensity("intro");
    } else if (activeTab === "garage") {
      GlobalAudio.setMusicIntensity("chill");
    } else {
      GlobalAudio.setMusicIntensity("chill");
    }
  }, [activeTab]);

  const selectedCar = cars.find((c) => c.id === profile.currentCarId) || cars[0];
  const activeMatch = matches[activeMatchIndex] || matches[0];

  // Action: Select Car
  const selectCar = (carId: string) => {
    setProfile((prev) => ({
      ...prev,
      currentCarId: carId
    }));
  };

  // Action: Buy Car
  const buyCar = (carId: string, price: number) => {
    if (profile.coins >= price) {
      setProfile((prev) => ({
        ...prev,
        coins: prev.coins - price,
        ownedCarIds: [...prev.ownedCarIds, carId],
        currentCarId: carId
      }));

      setCars((prevCars) => 
        prevCars.map((c) => (c.id === carId ? { ...c, unlocked: true } : c))
      );

      // Trigger achievement progress checks
      updateAchievementsState("ach_1", 1);
    }
  };

  // Action: Upgrade Attribute (Engine: 20 levels, others: 10 levels)
  const upgradeCarAttribute = (
    carId: string, 
    attribute: "engine" | "turbo" | "nitro" | "brakes" | "handling", 
    cost: number
  ) => {
    if (profile.coins >= cost) {
      setProfile((prev) => ({
        ...prev,
        coins: prev.coins - cost
      }));

      setCars((prev) => 
        prev.map((c) => {
          if (c.id === carId) {
            const nextLvl = c.upgrades[attribute] + 1;
            return {
              ...c,
              upgrades: {
                ...c.upgrades,
                [attribute]: nextLvl
              }
            };
          }
          return c;
        })
      );

      // Trigger Achievements checking for max engine upgrade level
      if (attribute === "engine") {
        const upgLvl = (cars.find(c => c.id === carId)?.upgrades.engine || 1) + 1;
        updateAchievementsState("ach_2", upgLvl, true); // replace with exact level value
      }
    }
  };

  // Action: Custom Paint
  const customizeCarColor = (carId: string, color: string, paintStyle: any) => {
    setCars((prev) => 
      prev.map((c) => (c.id === carId ? { ...c, color, paintStyle } : c))
    );
  };

  // Action: Buy custom visual aero part attachment
  const buyBodyPart = (carId: string, partKey: "spoiler" | "kapot" | "bumper" | "sideSkirt" | "diffuser" | "roof", cost: number) => {
    if (profile.coins >= cost) {
      setProfile((prev) => ({
        ...prev,
        coins: prev.coins - cost
      }));

      setCars((prev) => 
        prev.map((c) => {
          if (c.id === carId) {
            return {
              ...c,
              bodyParts: {
                ...c.bodyParts,
                [partKey]: true
              }
            };
          }
          return c;
        })
      );
    }
  };

  // Action: Buy Custom Wheels Set
  const buyWheels = (carId: string, wheelId: string, wheelName: string, wheelClass: any, cost: number) => {
    if (profile.coins >= cost) {
      setProfile((prev) => ({
        ...prev,
        coins: prev.coins - cost
      }));

      setCars((prev) => 
        prev.map((c) => {
          if (c.id === carId) {
            return {
              ...c,
              wheelStyle: wheelName,
              wheelClass
            };
          }
          return c;
        })
      );
    }
  };

  // Helper: Update game achievements progress
  const updateAchievementsState = (achId: string, diffAmount: number, forceAbsoluteValue: boolean = false) => {
    setAchievements((prev) => 
      prev.map((ach) => {
        if (ach.id === achId) {
          const nextVal = forceAbsoluteValue ? diffAmount : ach.current + diffAmount;
          const completed = nextVal >= ach.target;
          
          // Claim coin payouts immediately on completed achievement!
          if (completed && !ach.completed) {
            setProfile((p) => ({
              ...p,
              coins: p.coins + ach.reward,
              diamonds: p.diamonds + ach.diamondReward
            }));
          }

          return {
            ...ach,
            current: Math.min(ach.target, nextVal),
            completed
          };
        }
        return ach;
      })
    );
  };

  // Callback: Add Race completed stats & progressive rewards
  const addRewards = (earnedXP: number, earnedCoins: number, earnedDiamonds: number) => {
    const isWin = earnedXP >= 500; // 500 XP is for 1-st spot win!

    setProfile((prev) => {
      const nextXP = prev.xp + earnedXP;
      const nextLevel = Math.floor(nextXP / 2000) + 1; // 2000 XP level thresholds
      const earnedWinStreak = isWin ? prev.currentWinStreak + 1 : 0;
      const maxStreak = Math.max(prev.maxWinStreak, earnedWinStreak);
      
      // Calculate rank mmr
      const mmrChange = isWin ? 35 : -15;

      return {
        ...prev,
        xp: nextXP,
        level: nextLevel,
        coins: prev.coins + earnedCoins,
        diamonds: prev.diamonds + earnedDiamonds,
        wonRaces: isWin ? prev.wonRaces + 1 : prev.wonRaces,
        totalRaces: prev.totalRaces + 1,
        currentWinStreak: earnedWinStreak,
        maxWinStreak: maxStreak,
        rankRating: Math.max(1000, prev.rankRating + mmrChange)
      };
    });

    // Award free box on every win!
    if (isWin) {
      setStarDrops((prev) => prev + 1);
    }

    // Advance Stage locks for matches (marks current stage completed & unlocks next one)
    setMatches((prev) => 
      prev.map((m, index) => {
        if (index === activeMatchIndex) {
          return { ...m, completed: true };
        }
        if (index === activeMatchIndex + 1) {
          return { ...m, completed: true }; // unlock next stage
        }
        return m;
      })
    );

    // Track Career Wins achievements progress
    if (isWin) {
      updateAchievementsState("ach_3", 1);
      updateAchievementsState("ach_5", 1);
    }
    updateAchievementsState("ach_4", earnedCoins);

    // Progress daily/weekly missions values
    setDailyMissions((prev) => 
      prev.map((dm) => {
        if (dm.type === "win" && isWin) {
          const nv = Math.min(dm.target, dm.current + 1);
          return { ...dm, current: nv, completed: nv >= dm.target };
        }
        if (dm.type === "earn") {
          const nv = Math.min(dm.target, dm.current + earnedCoins);
          return { ...dm, current: nv, completed: nv >= dm.target };
        }
        return dm;
      })
    );

    setWeeklyMissions((prev) => 
      prev.map((wm) => {
        if (wm.type === "win" && isWin) {
          const nv = Math.min(wm.target, wm.current + 1);
          return { ...wm, current: nv, completed: nv >= wm.target };
        }
        return wm;
      })
    );
  };

  // Callback: Dynamic drift updates
  const incrementDriftStats = (driftPoints: number) => {
    if (driftPoints <= 0) return;

    setDailyMissions((prev) => 
      prev.map((dm) => {
        if (dm.type === "drift") {
          const nv = Math.min(dm.target, dm.current + driftPoints);
          return { ...dm, current: nv, completed: nv >= dm.target };
        }
        if (dm.type === "nitro") {
          const nv = Math.min(dm.target, dm.current + 1);
          return { ...dm, current: nv, completed: nv >= dm.target };
        }
        return dm;
      })
    );

    setWeeklyMissions((prev) => 
      prev.map((wm) => {
        if (wm.type === "drift") {
          const nv = Math.min(wm.target, wm.current + 1);
          return { ...wm, current: nv, completed: nv >= wm.target };
        }
        return wm;
      })
    );
  };

  // Claim Daily Task Rewards & gain Car Pass XP points!
  const claimDailyMission = (missionId: string, rewardCoins: number, rewardDiamonds: number, rewardXP: number) => {
    setProfile((prev) => ({
      ...prev,
      coins: prev.coins + rewardCoins,
      diamonds: prev.diamonds + rewardDiamonds
    }));

    setCarPassXP((prev) => prev + rewardXP);

    setDailyMissions((prev) => 
      prev.map((dm) => (dm.id === missionId ? { ...dm, claimed: true } : dm))
    );
  };

  // Claim Weekly Task Rewards
  const claimWeeklyMission = (missionId: string, rewardCoins: number, rewardDiamonds: number, rewardXP: number) => {
    setProfile((prev) => ({
      ...prev,
      coins: prev.coins + rewardCoins,
      diamonds: prev.diamonds + rewardDiamonds
    }));

    setCarPassXP((prev) => prev + rewardXP);

    setWeeklyMissions((prev) => 
      prev.map((wm) => (wm.id === missionId ? { ...wm, claimed: true } : wm))
    );
  };

  // Claim Car Pass level reward
  const claimPassReward = (tierLvl: number, isPremium: boolean = false) => {
    const tier = carPassTiers.find(t => t.level === tierLvl);
    if (!tier) return;

    // Check if player has enough XP
    const accumulatedPrerequisiteXP = carPassTiers
      .filter(t => t.level <= tierLvl)
      .reduce((sum, t) => sum + t.requiredXp, 0);

    if (carPassXP < accumulatedPrerequisiteXP) {
      alert("Car Pass XP ballaringiz yetarli emas! Missiyalarni yakunlang.");
      return;
    }

    if (!isPremium) {
      if (tier.claimedFree) return;
      
      // Apply free rewards
      if (tier.rewardType === "Coins") {
        setProfile((prev) => ({ ...prev, coins: prev.coins + (tier.rewardValue as number) }));
      } else if (tier.rewardType === "Diamonds") {
        setProfile((prev) => ({ ...prev, diamonds: prev.diamonds + (tier.rewardValue as number) }));
      } else if (tier.rewardType === "CarSkin") {
        // Unlock animated custom silver lacquer texture for existing falcon_s
        customizeCarColor("falcon_s", "#f1f5f9", "Silver");
        alert("Falcon S uchun Exlusive bo'yoq ochildi!");
      }

      setCarPassTiers((prev) => 
        prev.map((t) => (t.level === tierLvl ? { ...t, claimedFree: true } : t))
      );
    } else {
      if (tier.claimedPremium) return;
      if (profile.diamonds < 100) {
        alert("Premium Car Pass-ni ochish uchun 100 ta Olmos kerak!");
        return;
      }
      
      // Apply premium rewards
      if (tier.premiumRewardType === "Coins") {
        setProfile((prev) => ({ ...prev, coins: prev.coins + (tier.premiumRewardValue as number) }));
      } else {
        setProfile((prev) => ({ ...prev, diamonds: prev.diamonds + (tier.premiumRewardValue as number) }));
      }

      setCarPassTiers((prev) => 
        prev.map((t) => (t.level === tierLvl ? { ...t, claimedPremium: true } : t))
      );
    }
  };

  // Gachapon Star Drop chests opener!
  const triggerStarDropRoll = () => {
    if (starDrops <= 0) {
      alert("Star Drop sandig'ingiz yo'q! Karyeradagi har qaysi g'alaba sizga bepul sandiq beradi!");
      return;
    }

    setStarDrops((n) => n - 1);
    
    // Choose random prize type
    const prizes = [
      { t: "coins", val: 5000, label: "5,000 Coin" },
      { t: "coins", val: 12000, label: "12,000 Coin" },
      { t: "diamonds", val: 12, label: "12 ta Olmos" },
      { t: "diamonds", val: 35, label: "35 ta Olmos" },
      { t: "car", val: "toyota_supra", label: "Toyota Supra MK4 (RARE CAR!)" },
      { t: "car", val: "nissan_silvia", label: "Nissan Silvia S15 (RARE CAR!)" },
      { t: "car", val: "lamborghini_v", label: "Aventador SV (EXCLUSIVE CAR!)" },
    ];

    const pick = prizes[Math.floor(Math.random() * prizes.length)];
    
    if (pick.t === "coins") {
      setProfile((p) => ({ ...p, coins: p.coins + (pick.val as number) }));
    } else if (pick.t === "diamonds") {
      setProfile((p) => ({ ...p, diamonds: p.diamonds + (pick.val as number) }));
    } else {
      // Unlock car!
      const carId = pick.val as string;
      setCars((prev) => 
        prev.map((c) => (c.id === carId ? { ...c, unlocked: true } : c))
      );
      setProfile((p) => ({
        ...p,
        ownedCarIds: p.ownedCarIds.includes(carId) ? p.ownedCarIds : [...p.ownedCarIds, carId]
      }));
    }

    // Set feedback visual popup modal
    setDropAward({
      title: pick.label,
      show: true
    });

    updateAchievementsState("ach_6", 1);
  };

  const selectActiveMatch = (index: number) => {
    setActiveMatchIndex(index);
    setActiveTab("race");
  };

  // Quick message sender for multi live chat
  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userMsg.trim()) return;

    const newM: ChatMessage = {
      id: Math.random().toString(),
      sender: profile.name,
      senderLevel: profile.level,
      senderFrame: profile.level > 15 ? "Epic" : "Common",
      message: userMsg.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChats((p) => [...p, newM]);
    setUserMsg("");

    // Simulate reactive opponent bots responding to the player!
    setTimeout(() => {
      const botsAns = [
        "Zo'r o'yin bo'ldi, qayta sozlangan V8 daxshat tovush beryapti!",
        "Supra bilan Drift qilish baribir qulayroq",
        "Karyerani nollashtirib qaytadan boshlasa ham bo'ladi daxshat maza",
        "Aventador SV ni sandiqdan ocholganlar bormi?",
        "Ertaga yangi haftalik missiyalar chiqarkan, 100 olmos beradi!",
        "Klaningiz qanaqa? Men turbo legend klubidaman"
      ];
      const selectedAns = botsAns[Math.floor(Math.random() * botsAns.length)];

      setChats((p) => [...p, {
        id: Math.random().toString(),
        sender: ["Drift_Pharaoh", "Apex_Phantom", "Void_Strikes"][Math.floor(Math.random() * 3)],
        senderLevel: Math.floor(Math.random() * 40) + 12,
        senderFrame: "Rare",
        message: selectedAns,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }, 1800);
  };

  // Reset progress clear Cache completely
  const handleResetALLProgress = () => {
    if (confirm("Haqiqatan ham barcha o'yin ma'lumoti, mashinalar va yangilashlarni butkul tozalab yubormoqchimisiz?")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-600 selection:text-white flex flex-col justify-between">
      
      {/* 1. TOP HEADER / CORE METRICS HUD */}
      <header className="bg-slate-900 border-b border-slate-800/80 sticky top-0 z-50 backdrop-blur-md bg-opacity-95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Logo identity */}
          <div className="flex items-center space-x-3.5">
            <div className="w-11 h-11 bg-gradient-to-tr from-indigo-500 through-purple-600 to-rose-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25 relative overflow-hidden">
              <Flame size={22} className="text-white animate-pulse z-10" />
              <div className="absolute inset-0 bg-white/10 filter blur-sm animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight text-white uppercase font-sans">
                  {translations.gameTitle}
                </span>
                <span className="text-[9.5px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 px-1.5 py-0.5 rounded-full uppercase tracking-wider font-bold">
                  v2.0 Extreme
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono tracking-tight">{translations.tagline}</p>
            </div>
          </div>

          {/* Player stats controller panel */}
          <div className="flex flex-wrap items-center justify-center gap-4 bg-slate-950 p-2 rounded-2xl border border-slate-850">
            {/* Player details */}
            <div className="flex items-center space-x-2 px-1">
              <div className="w-8.5 h-8.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 flex items-center justify-center font-bold font-mono text-sm shadow-[0_0_10px_rgba(99,102,241,0.15)]">
                {profile.level}
              </div>
              <div className="text-left leading-none">
                <span className="text-[9.5px] text-slate-500 font-bold uppercase tracking-wide block">Pilot Level</span>
                <span className="text-xs font-mono font-bold text-slate-100">{profile.name}</span>
                {/* Level mini XP bar */}
                <div className="w-20 bg-slate-900 h-1 rounded-full mt-1 overflow-hidden p-px border border-slate-800">
                  <div 
                    className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, ((profile.xp % 2000) / 2000) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="h-6 w-px bg-slate-850" />

            {/* Language dropdown select */}
            <div className="flex items-center space-x-1.5 px-2 bg-slate-900/60 rounded-xl py-1 border border-slate-850">
              <Globe size={13} className="text-indigo-400" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as Language)}
                className="bg-transparent text-[11px] font-mono font-semibold text-slate-300 border-none focus:outline-none cursor-pointer"
              >
                <option value="uz" className="bg-slate-950 text-slate-300">O'zbek</option>
                <option value="en" className="bg-slate-950 text-slate-300">English</option>
                <option value="ru" className="bg-slate-950 text-slate-300">Русский</option>
                <option value="tr" className="bg-slate-950 text-slate-300">Türkçe</option>
                <option value="ar" className="bg-slate-950 text-slate-300">العربية</option>
                <option value="hi" className="bg-slate-950 text-slate-300">हिन्दी</option>
              </select>
            </div>

            <div className="h-6 w-px bg-slate-850" />

            {/* Gold coins wallet */}
            <div className="flex items-center space-x-2.5 px-1 text-left">
              <div>
                <span className="text-[9.5px] text-slate-500 block uppercase font-mono tracking-wide">Coin Balance</span>
                <span className="text-sm font-extrabold text-yellow-500 font-mono tracking-wide flex items-center gap-1 leading-none mt-0.5">
                  <CoinIcon size={14} className="text-yellow-500" />
                  {profile.coins.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="h-6 w-px bg-slate-850" />

            {/* Premium Gem Diamonds wallet */}
            <div className="flex items-center space-x-2.5 px-1 text-left">
              <div>
                <span className="text-[9.5px] text-slate-500 block uppercase font-mono tracking-wide">Diamonds</span>
                <span className="text-sm font-extrabold text-cyan-400 font-mono tracking-wide flex items-center gap-1 leading-none mt-0.5 animate-pulse">
                  <Gem size={14} className="text-cyan-400" />
                  {profile.diamonds?.toLocaleString() || 0}
                </span>
              </div>
            </div>

          </div>

        </div>
      </header>

      {/* 2. DUST COMPRESSED NAVIGATION TAB SYSTEM */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-6">
        <div className="flex overflow-x-auto gap-2 p-1.5 bg-slate-900/60 rounded-xl border border-slate-850/80 font-mono text-xs scrollbar-none">
          
          <button
            onClick={() => setActiveTab("race")}
            className={`cursor-pointer px-4.5 py-2.5 rounded-lg transition duration-150 flex items-center gap-2 font-bold whitespace-nowrap ${activeTab === "race" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30" : "text-slate-400 hover:text-white"}`}
          >
            <Star size={14} /> {translations.playBtn.toUpperCase()}
          </button>

          <button
            onClick={() => setActiveTab("garage")}
            className={`cursor-pointer px-4.5 py-2.5 rounded-lg transition duration-150 flex items-center gap-2 font-bold whitespace-nowrap ${activeTab === "garage" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30" : "text-slate-400 hover:text-white"}`}
          >
            <CarIcon size={14} /> {translations.garageBtn.toUpperCase()} ({profile.ownedCarIds.length})
          </button>

          <button
            onClick={() => setActiveTab("career")}
            className={`cursor-pointer px-4.5 py-2.5 rounded-lg transition duration-150 flex items-center gap-2 font-bold whitespace-nowrap ${activeTab === "career" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30" : "text-slate-400 hover:text-white"}`}
          >
            <Trophy size={14} /> {translations.careerBtn.toUpperCase()} (200 STAGES)
          </button>

          <button
            onClick={() => setActiveTab("missions")}
            className={`cursor-pointer px-4.5 py-2.5 rounded-lg transition duration-150 flex items-center gap-2 font-bold whitespace-nowrap ${activeTab === "missions" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30" : "text-slate-400 hover:text-white"}`}
          >
            <Calendar size={14} /> {translations.missionsBtn.toUpperCase()} &sand; STAR DROPS
          </button>

          <button
            onClick={() => setActiveTab("pass")}
            className={`cursor-pointer px-4.5 py-2.5 rounded-lg transition duration-150 flex items-center gap-2 font-bold whitespace-nowrap ${activeTab === "pass" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30" : "text-slate-400 hover:text-white"}`}
          >
            <Gift size={14} /> CAR PASS (XP: {carPassXP})
          </button>

          <button
            onClick={() => setActiveTab("leaderboard")}
            className={`cursor-pointer px-4.5 py-2.5 rounded-lg transition duration-150 flex items-center gap-2 font-bold whitespace-nowrap ${activeTab === "leaderboard" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30" : "text-slate-400 hover:text-white"}`}
          >
            <Crown size={14} /> LEADERS
          </button>

          <button
            onClick={() => setActiveTab("clans")}
            className={`cursor-pointer px-4.5 py-2.5 rounded-lg transition duration-150 flex items-center gap-2 font-bold whitespace-nowrap ${activeTab === "clans" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30" : "text-slate-400 hover:text-white"}`}
          >
            <Users size={14} /> CLANS & CHAT
          </button>

          <button
            onClick={() => setActiveTab("unity")}
            className={`cursor-pointer px-4.5 py-2.5 rounded-lg transition duration-150 flex items-center gap-2 font-bold whitespace-nowrap ${activeTab === "unity" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30" : "text-slate-400 hover:text-white"}`}
          >
            <BookOpen size={14} /> UNITY C# SOURCE
          </button>

        </div>
      </div>

      {/* 3. CORE ROUTING MAIN CONTENT ELEMENT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 my-6">

        {/* TAB 1: 3D RACEWAY CONTROLLER */}
        {activeTab === "race" && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900/60 p-4 rounded-xl border border-slate-800/85 gap-4">
              <div>
                <h2 className="text-lg font-extrabold text-white font-sans flex items-center gap-1.5 uppercase">
                  <Star size={16} className="text-yellow-500 animate-spin" />
                  3D RACEWAY STAGE VIEW
                </h2>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Mashina: <span className="text-cyan-400 font-bold">{selectedCar.name} ({selectedCar.rarity})</span> &bull; 
                  Bosqich: <span className="text-amber-400 font-bold">{activeMatch.name}</span>
                </p>
              </div>

              {/* Mode Mode Selector (Campaign vs Infinite Free Ride) */}
              <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850 font-mono text-[11px]">
                <button
                  onClick={() => setRaceModeSelected("campaign")}
                  className={`px-3 py-1.5 rounded-lg font-bold transition ${raceModeSelected === "campaign" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"}`}
                >
                  KARYERA BOSQICHI
                </button>
                <button
                  onClick={() => setRaceModeSelected("freeride")}
                  className={`px-3 py-1.5 rounded-lg font-bold transition ${raceModeSelected === "freeride" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"}`}
                >
                  ERKIN HAYDASH (FREE RIDE)
                </button>
              </div>
            </div>

            {/* Inner dynamic 3D webGL canvas widget */}
            <ThreeGame 
              selectedCar={selectedCar}
              activeMatch={
                raceModeSelected === "campaign" 
                  ? activeMatch 
                  : { 
                      ...activeMatch, 
                      name: "Erkin Haydash - Infinite Raceway", 
                      laps: 99, 
                      reward: 0, 
                      diamondReward: 0, 
                      aiSpeed: 0, 
                      difficulty: "Oson",
                      weather: "Quyoshli"
                    }
              }
              xp={profile.xp}
              coins={profile.coins}
              addRewards={addRewards}
              incrementDriftStats={incrementDriftStats}
            />
          </div>
        )}

        {/* TAB 2: ADVANCED VEHICLE SHOWROOM GARAGE */}
        {activeTab === "garage" && (
          <Garage 
            cars={cars}
            profile={profile}
            selectCar={selectCar}
            buyCar={buyCar}
            upgradeCarAttribute={upgradeCarAttribute}
            customizeCarColor={customizeCarColor}
            buyBodyPart={buyBodyPart}
            buyWheels={buyWheels}
            lang={lang}
            translations={translations}
          />
        )}

        {/* TAB 3: 200 STAGE GRAPHIC TIMELINES */}
        {activeTab === "career" && (
          <div className="space-y-6 animate-fade">
            <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800/80">
              <h2 className="text-xl font-bold font-sans text-white flex items-center gap-1.5 uppercase">
                <Trophy size={18} className="text-yellow-500 animate-bounce" />
                200 Ta Karyera Chempionati Bosqichlari
              </h2>
              <p className="text-xs text-slate-400 font-mono leading-relaxed mt-1">
                Bosqichlarni muvaffaqiyatli yakunlab cheksiz Coins sandiqlari va Qimmatbaho olmos g'aznlarini qo'lga kiriting! Stage ortgani sari AI datchigi yuqori tezlikni yoqadi.
              </p>
            </div>

            {/* 200 stages grid viewport */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-h-[500px] overflow-y-auto pr-2">
              {matches.map((item, idx) => {
                const isSelected = activeMatchIndex === idx;
                const indexDiff = idx - activeMatchIndex;
                const isLocked = idx > 0 && !matches[idx - 1].completed;

                let difficultyColor = "text-emerald-400 border-emerald-500/20 bg-emerald-500/5";
                if (item.difficulty === "O'rtacha") difficultyColor = "text-sky-400 border-sky-500/20 bg-sky-500/5";
                else if (item.difficulty === "Qiyin") difficultyColor = "text-amber-400 border-amber-500/20 bg-amber-500/5";
                else if (item.difficulty === "Afsonaviy") difficultyColor = "text-rose-500 border-rose-500/20 bg-rose-500/5";

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (!isLocked) {
                        selectActiveMatch(idx);
                      } else {
                        alert("Ushbu bosqich qulflangan! Avvalgi poygada g'olib chiqing.");
                      }
                    }}
                    className={`p-4 rounded-xl border font-mono text-left transition relative flex flex-col justify-between h-[180px] hover:border-slate-600/80 hover:bg-slate-900/50 ${
                      isSelected 
                        ? "border-indigo-500 bg-indigo-550/10 shadow-[0_0_15px_rgba(99,102,241,0.15)] text-white" 
                        : isLocked 
                          ? "border-slate-900/60 bg-slate-950/40 text-slate-600 opacity-60 cursor-not-allowed"
                          : "border-slate-800 bg-slate-950 text-slate-300 cursor-pointer"
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-center text-[10px] mb-2 font-bold font-mono">
                        <span>STAGE #{item.id}</span>
                        <span className={`px-2 py-0.5 rounded border ${difficultyColor}`}>{item.difficulty}</span>
                      </div>

                      <h4 className="text-sm font-extrabold text-white leading-snug truncate font-sans">{item.name}</h4>
                      
                      <div className="mt-2 text-[10.5px] text-slate-450 space-y-0.5 font-mono">
                        <div className="flex justify-between">
                          <span>Map Location:</span>
                          <span className="text-indigo-300 font-semibold">{item.mapType}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Laps:</span>
                          <span className="text-white">{item.laps} laps</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Weather Profile:</span>
                          <span className="text-cyan-400">{item.weather}</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-900/80 pt-2 flex justify-between items-center mt-2">
                      <div className="flex flex-col text-[10.5px]">
                        <span className="text-emerald-450 font-extrabold flex items-center gap-0.5"><Coins size={11} className="text-yellow-500"/>+{item.reward.toLocaleString()}</span>
                        <span className="text-cyan-400 font-bold flex items-center gap-0.5"><Gem size={10} />+{item.diamondReward}</span>
                      </div>

                      {isSelected ? (
                        <span className="px-2 py-0.5 bg-indigo-600 text-white font-black text-[9px] rounded-full uppercase tracking-wider animate-pulse">SELECTED</span>
                      ) : isLocked ? (
                        <span className="text-slate-600 text-[10px] flex items-center gap-1"><Lock size={10} /> LOCKED</span>
                      ) : (
                        <span className="text-indigo-400 text-[10px] font-bold">READY DRIVE &gt;</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: MISSIONS HUB & GACHAPON STORAGE STAR DROPS */}
        {activeTab === "missions" && (
          <div className="space-y-6">
            
            {/* Split layout: star drops on left, missions on right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Star drops chest locker (Col span 5) */}
              <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 to-indigo-950/40 p-6 rounded-2xl border border-indigo-900/40 text-center flex flex-col justify-between min-h-[440px] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-44 h-44 bg-indigo-500/10 filter blur-[80px] rounded-full pointer-events-none" />

                <div>
                  <div className="flex justify-center mb-4">
                    <div className="w-16 h-16 bg-gradient-to-tr from-yellow-500 to-amber-600 rounded-2xl flex items-center justify-center shadow-lg shadow-yellow-500/20 text-white border border-yellow-400/20">
                      <Box size={35} className="animate-bounce" />
                    </div>
                  </div>

                  <h3 className="text-lg font-bold font-sans text-white uppercase tracking-tight">{translations.starDropTitle}</h3>
                  <p className="text-xs text-indigo-200/90 font-mono mt-1.5 leading-relaxed bg-black/30 p-3 rounded-xl border border-indigo-900/60 mb-6">
                    {translations.starDropDesc}
                  </p>

                  <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-850/80 flex justify-between items-center mb-6">
                    <div className="text-left font-mono">
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-bold">Sandiqlar soni</span>
                      <span className="text-2xl font-black text-white">{starDrops} Sandiq</span>
                    </div>
                    <span className="text-[10.5px] font-semibold text-amber-400 bg-amber-500/10 px-2 py-1 rounded-full border border-amber-500/25 font-mono">Free Promo drop</span>
                  </div>
                </div>

                <div className="space-y-3 z-10">
                  <button
                    onClick={triggerStarDropRoll}
                    disabled={starDrops <= 0}
                    className={`w-full py-3.5 rounded-xl font-bold font-mono text-xs flex justify-center items-center gap-2 tracking-wide shadow-lg transition-all duration-150 ${
                      starDrops > 0 
                        ? "bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-slate-950 cursor-pointer shadow-yellow-500/20" 
                        : "bg-slate-800 text-slate-500 cursor-not-allowed"
                    }`}
                  >
                    <Sparkles size={14} /> ROLL STAR DROP BOX
                  </button>
                  <p className="text-[9.5px] text-slate-500 font-mono">Marrada 1-o'rinni egallab bepul Star Drop sandiqlarini yutib oling!</p>
                </div>
              </div>

              {/* Day & Week Target missions grid (Col span 7) */}
              <div className="lg:col-span-7 space-y-4">
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/85">
                  <h3 className="text-sm font-extrabold text-white font-sans uppercase tracking-tight">KUNLIK VA HAFTALIK MISSYALAR</h3>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">Claim rewards instantly and progress levels!</p>
                </div>

                {/* 1. Daily Missions */}
                <div className="space-y-2.5">
                  <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest block px-1">DAILY TARGETS</span>
                  {dailyMissions.map((dm) => {
                    const pct = Math.min(100, (dm.current / dm.target) * 100);
                    return (
                      <div key={dm.id} className="p-4 bg-slate-950 border border-slate-850 rounded-xl font-mono flex items-center justify-between gap-4 h-[110px]">
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-1">
                            <h4 className="text-xs font-bold text-white truncate font-sans">{dm.title}</h4>
                            <div className="flex space-x-1.5 text-[10px] text-emerald-400 font-bold">
                              <span>+{dm.reward} Coins</span>
                              <span>+{dm.diamondReward} Gems</span>
                            </div>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-tight line-clamp-1 mb-2">{dm.description}</p>
                          {/* visual progress bar */}
                          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden p-0.5 border border-slate-850">
                            <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>

                        <div className="w-24 text-right">
                          {dm.claimed ? (
                            <span className="text-[9.5px] text-slate-500 font-bold border border-slate-850 px-2 py-1 rounded">CLAIMED</span>
                          ) : dm.completed ? (
                            <button
                              onClick={() => claimDailyMission(dm.id, dm.reward, dm.diamondReward, dm.xpReward)}
                              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10px] rounded"
                            >
                              CLAIM
                            </button>
                          ) : (
                            <span className="text-[9.5px] text-slate-500">{dm.current} / {dm.target}</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 2. Weekly Missions */}
                <div className="space-y-2.5 mt-4">
                  <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest block px-1">WEEKLY TARGETS</span>
                  {weeklyMissions.map((wm) => {
                    const pct = Math.min(100, (wm.current / wm.target) * 100);
                    return (
                      <div key={wm.id} className="p-4 bg-slate-950 border border-slate-850 rounded-xl font-mono flex items-center justify-between gap-4 h-[110px]">
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-1">
                            <h4 className="text-xs font-bold text-white truncate font-sans">{wm.title}</h4>
                            <div className="flex space-x-1.5 text-[10px] text-cyan-400 font-bold">
                              <span>+{wm.reward} Coins</span>
                              <span>+{wm.diamondReward} Gems</span>
                            </div>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-tight line-clamp-1 mb-2">{wm.description}</p>
                          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden p-0.5 border border-slate-850">
                            <div className="bg-indigo-505 h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: "#06b6d4" }} />
                          </div>
                        </div>

                        <div className="w-24 text-right">
                          {wm.claimed ? (
                            <span className="text-[9.5px] text-slate-500 font-bold border border-slate-850 px-2 py-1 rounded">CLAIMED</span>
                          ) : wm.completed ? (
                            <button
                              onClick={() => claimWeeklyMission(wm.id, wm.reward, wm.diamondReward, wm.xpReward)}
                              className="px-2.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-black text-[10px] rounded"
                            >
                              CLAIM
                            </button>
                          ) : (
                            <span className="text-[9.5px] text-slate-500">{wm.current} / {wm.target}</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>

            </div>

          </div>
        )}

        {/* TAB 5: CAR PASS TIER PROGRESS & GENERAL GAME ACHIEVEMENTS */}
        {activeTab === "pass" && (
          <div className="space-y-6">
            
            {/* CAR PASS CONSOLE SPLIT CONTAINER */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Leader dashboard left column: Car pass tiers (Col span 7) */}
              <div className="lg:col-span-7 bg-slate-900/60 p-6 rounded-2xl border border-slate-800/80 space-y-4">
                <div>
                  <h3 className="text-lg font-bold font-sans text-white flex items-center gap-1.5 tracking-wide uppercase">
                    <Gift size={18} className="text-indigo-400 animate-pulse" />
                    {translations.carPassTitle}
                  </h3>
                  <p className="text-xs text-slate-400 font-mono leading-relaxed mt-1">
                    {translations.carPassSeasonDesc}
                  </p>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex justify-between items-center text-xs font-mono">
                  <div>
                    <span className="text-slate-500 text-[10px] uppercase">My Car Pass XP score</span>
                    <span className="text-2xl font-extrabold text-indigo-400 block mt-0.5">{carPassXP} XP Points</span>
                  </div>
                  <span className="px-3 py-1 bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 rounded font-bold uppercase text-[9.5px]">Season 1 Active</span>
                </div>

                {/* Tier tiers lists */}
                <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {carPassTiers.map((tier) => {
                    const accumulatedPrerequisiteXP = carPassTiers
                      .filter(t => t.level <= tier.level)
                      .reduce((sum, t) => sum + t.requiredXp, 0);

                    const isUnlocked = carPassXP >= accumulatedPrerequisiteXP;

                    return (
                      <div 
                        key={tier.level} 
                        className={`p-3.5 rounded-xl border font-mono flex items-center justify-between text-xs transition ${
                          isUnlocked 
                            ? "bg-slate-950 border-slate-800 text-slate-200" 
                            : "bg-slate-950/45 border-slate-900/60 text-slate-600 opacity-60"
                        }`}
                      >
                        <div className="flex items-center space-x-3.5">
                          <span className="w-7 h-7 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center font-bold font-mono text-cyan-400">
                            {tier.level}
                          </span>
                          <div>
                            <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-bold">Free item Tier</span>
                            <span className="font-extrabold text-white leading-none block">{tier.rewardName}</span>
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          {tier.claimedFree ? (
                            <span className="px-2 py-1 bg-slate-900 text-slate-600 font-bold text-[9px] rounded uppercase border border-transparent leading-none">CLAIMED</span>
                          ) : isUnlocked ? (
                            <button
                              onClick={() => claimPassReward(tier.level, false)}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-[10px] rounded shadow transition"
                            >
                              CLAIM FREE
                            </button>
                          ) : (
                            <span className="text-[9.5px] text-slate-500 leading-none">Needs {accumulatedPrerequisiteXP} XP</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right column: Progressive Achievements list (Col span 5) */}
              <div className="lg:col-span-5 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 space-y-4">
                <div>
                  <h3 className="text-lg font-bold font-sans text-white flex items-center gap-1.5 uppercase">
                    <Award size={18} className="text-yellow-500" />
                    {translations.achievementsTitle}
                  </h3>
                  <p className="text-xs text-slate-400 font-mono leading-relaxed mt-1">
                    Barcha unvonlar uchun qo'shimcha mukofot pullari avtomatik hisobingizga kiritiladi.
                  </p>
                </div>

                <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
                  {achievements.map((ach) => {
                    const ratio = Math.min(100, (ach.current / ach.target) * 100);
                    return (
                      <div 
                        key={ach.id} 
                        className={`p-4 bg-slate-950 border border-slate-850 rounded-xl font-mono text-xs flex flex-col justify-between ${
                          ach.completed ? "border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.05)]" : ""
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <span className="font-extrabold text-white block leading-tight font-sans">{ach.title}</span>
                            <span className="text-[9.5px] text-slate-500 mt-1 block">{ach.description}</span>
                          </div>
                          
                          <div className="flex flex-col text-right">
                            {ach.completed ? (
                              <span className="text-[9.5px] font-extrabold text-emerald-400 px-1.5 py-0.5 bg-emerald-500/10 rounded-full border border-emerald-500/25">COMPLETED</span>
                            ) : (
                              <span className="text-amber-500 text-[10.5px] font-bold">+{ach.reward.toLocaleString()} Coin</span>
                            )}
                          </div>
                        </div>

                        {/* progress slider tracking indicators */}
                        <div>
                          <div className="flex justify-between text-[9px] text-slate-500 mt-2 mb-1 leading-none">
                            <span>CURRENT PROGRESS:</span>
                            <span className="text-white font-bold">{ach.current} / {ach.target}</span>
                          </div>
                          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden p-px border border-slate-850">
                            <div className="bg-gradient-to-r from-yellow-500 to-amber-500 h-full rounded-full" style={{ width: `${ratio}%` }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* TAB 6: GLOBAL LEADERS / MATCHMAKING ONLINE HALL OF FAME */}
        {activeTab === "leaderboard" && (
          <div className="space-y-6">
            <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800/80">
              <h2 className="text-xl font-bold font-sans text-white flex items-center gap-1.5 uppercase">
                <Crown size={18} className="text-yellow-500" />
                {translations.leaderboardTitle}
              </h2>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Onlayn poygachilarning dynamic reyting ball jadvali. G'alaba qozonib Global chempionlikka ko'taring!
              </p>
            </div>

            {/* Table layout with glass cards */}
            <div className="bg-slate-950 border border-slate-850 rounded-2xl overflow-hidden shadow-2xl font-mono text-sm">
              <div className="bg-slate-900 px-6 py-3.5 border-b border-slate-850/85 grid grid-cols-12 gap-4 text-slate-400 text-xs font-bold font-sans uppercase">
                <div className="col-span-2">RANKING</div>
                <div className="col-span-4">PILOT PILOT</div>
                <div className="col-span-3">ACTIVE CAR MODEL</div>
                <div className="col-span-2 text-right">RATING MMR</div>
                <div className="col-span-1 text-center">BADGE</div>
              </div>

              <div className="divide-y divide-slate-855">
                {/* 1. Show player actual state inside list if there is room */}
                <div className="px-6 py-4 grid grid-cols-12 gap-4 items-center bg-indigo-950/25 text-white">
                  <div className="col-span-2 font-black text-indigo-400 flex items-center gap-1.5 text-xs">
                    <Crown size={14} className="text-yellow-500 animate-pulse" />
                    #11 (YOU)
                  </div>
                  <div className="col-span-4 font-bold flex items-center gap-2">
                    <span className="w-5.5 h-5.5 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[10px] font-mono leading-none">{profile.level}</span>
                    <span>{profile.name}</span>
                  </div>
                  <div className="col-span-3 text-cyan-400 font-bold">{selectedCar.name}</div>
                  <div className="col-span-2 text-right text-emerald-400 font-extrabold">{profile.rankRating} MMR</div>
                  <div className="col-span-1 text-center text-[9.5px] uppercase font-bold text-indigo-300">MASTER</div>
                </div>

                {/* 2. Procedural global items */}
                {GENERATED_LEADERBOARD_INITIAL.map((item) => (
                  <div key={item.rank} className="px-6 py-4 grid grid-cols-12 gap-4 items-center text-slate-300 hover:bg-slate-900/25">
                    <div className="col-span-2 font-bold text-xs">
                      {item.rank === 1 ? "🥇 #01" : item.rank === 2 ? "🥈 #02" : item.rank === 3 ? "🥉 #03" : `#${item.rank}`}
                    </div>
                    <div className="col-span-4 font-semibold flex items-center gap-2 text-xs">
                      <span className="w-5 h-5 rounded-full bg-slate-900 text-slate-400 flex items-center justify-center text-[9px] border border-slate-800">{item.lvl}</span>
                      <span>{item.name}</span>
                    </div>
                    <div className="col-span-3 text-slate-400 font-medium text-xs truncate">{item.car}</div>
                    <div className="col-span-2 text-right text-indigo-300 font-bold text-xs">{item.rating} MMR</div>
                    <div className="col-span-1 text-center text-[9.5px]">
                      <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold ${
                        item.badge === "Legendary" ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" :
                        item.badge === "Epic" ? "bg-purple-500/10 text-purple-400 border-purple-500/20" :
                        item.badge === "Rare" ? "bg-indigo-550/10 text-indigo-400 border-indigo-500/20" :
                        "bg-slate-500/10 text-slate-400 border-slate-500/20"
                      }`}>{item.badge.toUpperCase()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: RACING CLANS & COMMUNITY QUICK MESSAGES LOBBY CHAT */}
        {activeTab === "clans" && (
          <div className="space-y-6">
            
            {/* Split layout: clan card on left, chat on right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Clan detailing card column (Col span 5) */}
              <div className="lg:col-span-5 bg-slate-900/60 p-6 rounded-2xl border border-slate-800/80 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg">
                    <Users size={18} />
                  </span>
                  <h3 className="text-sm font-extrabold text-white font-sans uppercase tracking-tight">{translations.clansTitle}</h3>
                </div>

                <p className="text-xs text-slate-400 font-mono leading-relaxed mt-1">
                  Hamkorlikda poyga klubini tuzing yoki yaqin atrofdagi neon klanlar safiga qo'shiling! Musobaqalarda klaningiz uchun nufuz ochkolari bering.
                </p>

                {/* Clan Status Board */}
                <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-3 font-mono text-xs text-slate-300 leading-snug">
                  <div className="flex justify-between">
                    <span className="text-slate-550 uppercase text-[9.5px]">Klub Nomi:</span>
                    <span className="font-bold text-white text-right">{profile.clanName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-550 uppercase text-[9.5px]">Pilot a'zolar:</span>
                    <span className="text-indigo-400 font-bold text-right">38 / 50</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-550 uppercase text-[9.5px]">Klan darajasi:</span>
                    <span className="text-amber-500 font-bold text-right">Lvl 12 (DRIFT EXPERTS)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-550 uppercase text-[9.5px]">Global Chempionat rank:</span>
                    <span className="text-cyan-400 font-bold text-right">#04 O'zbekiston</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-550 uppercase text-[9.5px]">Nufuz ballar:</span>
                    <span className="text-white font-bold text-right">182,500 XP</span>
                  </div>
                </div>

                {/* Clan list simple presentation */}
                <div className="space-y-2 font-mono text-xs text-slate-400">
                  <span className="text-[10px] font-bold text-slate-550 uppercase tracking-widest block px-1">CLAN TEAM LIST (5 active)</span>
                  <div className="divide-y divide-slate-855 leading-none">
                    <div className="py-2.5 flex justify-between">
                      <span className="text-white font-bold">1. Drift_Pharaoh (Leader)</span> <span className="text-emerald-400 text-[10px]">● Online</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-slate-300 font-bold">2. Baku_Driver (Officer)</span> <span className="text-emerald-400 text-[10px]">● Online</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-slate-300">3. SpeedyGonzales</span> <span className="text-emerald-400 text-[10px]">● Online</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-slate-300">4. NeonGlow_R-Spec</span> <span className="text-slate-650 text-[10px]">offline</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-slate-300 font-medium">5. Pilot_Legends (You)</span> <span className="text-emerald-400 text-[10px]">● Online</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lobby multi Chat column (Col span 7) */}
              <div className="lg:col-span-7 bg-slate-900/60 p-6 rounded-2xl border border-slate-800/80 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-indigo-550/10 text-indigo-400 border border-indigo-550/20 rounded-lg">
                    <MessageSquare size={18} />
                  </span>
                  <h3 className="text-sm font-extrabold text-white font-sans uppercase tracking-tight">{translations.quickChatTitle}</h3>
                </div>

                {/* simulated messaging screen */}
                <div className="bg-slate-950/90 border border-slate-850 rounded-xl p-4 h-[350px] overflow-y-auto pr-1 flex flex-col space-y-3 font-mono text-xs">
                  {chats.map((chat) => {
                    const isSelf = chat.sender === profile.name;
                    return (
                      <div key={chat.id} className={`flex flex-col max-w-[85%] ${isSelf ? "self-end items-end text-right" : "self-start items-start text-left"}`}>
                        <div className="flex items-center gap-1 mb-1 text-[9.5px] text-slate-500 font-bold">
                          <span className="text-slate-400">Lvl {chat.senderLevel}</span>
                          <span className="text-slate-300 uppercase">{chat.sender}</span>
                          <span className="text-[9px] font-mono font-medium">{chat.timestamp}</span>
                        </div>
                        <div className={`p-3 rounded-2xl ${
                          isSelf 
                            ? "bg-indigo-600 text-white rounded-tr-none" 
                            : "bg-slate-900 text-slate-200 rounded-tl-none border border-slate-800/80"
                        } leading-relaxed font-mono`}>
                          {chat.message}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Form sender text */}
                <form onSubmit={handleSendChatMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={userMsg}
                    onChange={(e) => setUserMsg(e.target.value)}
                    placeholder={translations.chatPlaceholder}
                    className="flex-1 bg-slate-950 font-mono text-xs p-3.5 rounded-xl border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="p-3.5 bg-indigo-600 hover:bg-indigo-550 text-white rounded-xl transition cursor-pointer"
                  >
                    <Send size={16} />
                  </button>
                </form>

              </div>

            </div>

          </div>
        )}

        {/* TAB 8: UNITY DEVELOPER SOURCE BLUEPRINT */}
        {activeTab === "unity" && (
          <UnityDeveloperHub />
        )}

      </main>

      {/* STAR DROP POPUP RESULT SCREEN MODAL */}
      {dropAward && dropAward.show && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex justify-center items-center z-50 animate-fade">
          <div className="bg-slate-900 border border-yellow-500/40 rounded-2xl p-8 max-w-sm text-center shadow-2xl relative flex flex-col items-center">
            
            <div className="w-20 h-20 bg-gradient-to-tr from-yellow-500 to-amber-600 rounded-full flex items-center justify-center text-slate-950 shadow-lg shadow-yellow-500/20 mb-5 relative">
              <Sparkles size={40} className="animate-spin text-slate-950" />
              <div className="absolute inset-0 border-2 border-dashed border-white/30 rounded-full animate-pulse" />
            </div>

            <h3 className="text-xl font-black font-sans text-white uppercase tracking-tight">STAR DROP UNLOCK!</h3>
            <p className="text-xs text-slate-400 font-mono mt-1">Sizga quyidagi ajoyib mukofot topshirildi:</p>
            
            <div className="bg-slate-950 py-4 px-6 rounded-xl border border-slate-850 font-mono text-yellow-400 font-extrabold text-lg my-6 border-amber-500/20 shadow-inner">
              {dropAward.title}
            </div>

            <button
              onClick={() => setDropAward(null)}
              className="px-8 py-2.5 bg-yellow-550 bg-yellow-500 hover:bg-yellow-400 text-slate-950 text-xs font-black font-mono rounded-xl shadow-lg transition"
            >
              GLORIOUS! CLAIM
            </button>
          </div>
        </div>
      )}

      {/* 4. FOOTER CREDITS */}
      <footer className="bg-slate-950 border-t border-slate-900/90 py-6 mt-12 text-center text-xs font-mono text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <p>© 2026 {translations.gameTitle} Extreme. Built on standard React + Three.js WebGL and Audio procedural loops.</p>
          <div className="flex space-x-4 items-center">
            <button
              onClick={handleResetALLProgress}
              className="text-rose-600 hover:text-rose-500 border border-rose-950 px-2.5 py-1 rounded transition text-[10px]"
            >
              {translations.resetProgress}
            </button>
            <span className="text-slate-600">Built for Google AI Studio</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
