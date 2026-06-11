import React, { useState } from "react";
import { Car, PlayerProfile } from "../types";
import { 
  getUpgradeCost, 
  MAX_LEVELS, 
  WHEELS_LIST, 
  PAINTS_LIST, 
  BODYPARTS_COSTS 
} from "../data/cars";
import { 
  Shield, 
  Sparkles, 
  Check, 
  Lock, 
  Wrench, 
  ChevronLeft, 
  ChevronRight, 
  Palette, 
  Disc, 
  Layers, 
  Coins, 
  Gem, 
  Flame, 
  Info 
} from "lucide-react";

interface GarageProps {
  cars: Car[];
  profile: PlayerProfile;
  selectCar: (carId: string) => void;
  buyCar: (carId: string, price: number) => void;
  upgradeCarAttribute: (
    carId: string, 
    attribute: "engine" | "turbo" | "nitro" | "brakes" | "handling", 
    cost: number
  ) => void;
  customizeCarColor: (carId: string, color: string, paintStyle: any) => void;
  buyBodyPart: (carId: string, partKey: "spoiler" | "kapot" | "bumper" | "sideSkirt" | "diffuser" | "roof", cost: number) => void;
  buyWheels: (carId: string, wheelId: string, wheelName: string, wheelClass: any, cost: number) => void;
  lang: string;
  translations: any;
}

export default function Garage({
  cars,
  profile,
  selectCar,
  buyCar,
  upgradeCarAttribute,
  customizeCarColor,
  buyBodyPart,
  buyWheels,
  lang,
  translations
}: GarageProps) {
  const [selectedCarIndex, setSelectedCarIndex] = useState<number>(0);
  const currentCar = cars[selectedCarIndex];

  // Tabs: "tuning" | "paint" | "rims" | "aerodynamics"
  const [activeSubTab, setActiveSubTab] = useState<"tuning" | "paint" | "rims" | "aerodynamics">("tuning");
  const [wheelsFilter, setWheelsFilter] = useState<"All" | "Sport" | "Drift" | "Racing" | "Carbon" | "Chrome">("All");

  if (!currentCar) return null;

  const handleNextCar = () => {
    setSelectedCarIndex((prev) => (prev + 1) % cars.length);
  };

  const handlePrevCar = () => {
    setSelectedCarIndex((prev) => (prev - 1 + cars.length) % cars.length);
  };

  const handleUpgrade = (attribute: "engine" | "turbo" | "nitro" | "brakes" | "handling") => {
    const currentLevel = currentCar.upgrades[attribute];
    const maxLvl = MAX_LEVELS[attribute];
    if (currentLevel >= maxLvl) return;

    const cost = getUpgradeCost(attribute, currentLevel);
    if (profile.coins >= cost) {
      upgradeCarAttribute(currentCar.id, attribute, cost);
    } else {
      alert("Coinlar etarli emas! Poygalardan ko'proq Coin to'plang.");
    }
  };

  const applyPaint = (paintId: string, hexColor: string, cost: number) => {
    if (currentCar.paintStyle === paintId && currentCar.color === hexColor) return;
    
    // Check if free or already owned or need to buy
    if (profile.coins >= cost) {
      customizeCarColor(currentCar.id, hexColor, paintId);
    } else {
      alert("Coinlar etarli emas!");
    }
  };

  const applyBodyPart = (partKey: "spoiler" | "kapot" | "bumper" | "sideSkirt" | "diffuser" | "roof", cost: number) => {
    if (currentCar.bodyParts[partKey]) return; // already installed
    if (profile.coins >= cost) {
      buyBodyPart(currentCar.id, partKey, cost);
    } else {
      alert("Coinlar etarli emas!");
    }
  };

  const applyCustomWheels = (wheelId: string, wheelName: string, wheelClass: any, cost: number) => {
    if (currentCar.wheelStyle === wheelName) return; // already installed
    if (profile.coins >= cost) {
      buyWheels(currentCar.id, wheelId, wheelName, wheelClass, cost);
    } else {
      alert("Coinlar etarli emas!");
    }
  };

  // calculate real stats including levels
  const getOverallStat = (base: number, lvl: number, maxLvl: number) => {
    const bonus = (lvl - 1) * (5 / maxLvl);
    return Math.min(10, base + bonus);
  };

  const filteredWheels = WHEELS_LIST.filter(w => wheelsFilter === "All" || w.type === wheelsFilter);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
      
      {/* SHOWROOM VIEWPORT */}
      <div className="lg:col-span-7 flex flex-col justify-between bg-slate-950/80 rounded-xl p-6 border border-slate-800/80 relative overflow-hidden min-h-[520px]">
        
        {/* Dynamic Glowing Aura behind car card */}
        <div 
          className="absolute -top-32 -left-32 w-96 h-96 rounded-full filter blur-[120px] opacity-15 transition-all duration-700"
          style={{ backgroundColor: currentCar.color }}
        />

        <div className="flex justify-between items-center z-10">
          <div>
            <h3 className="text-xs font-bold font-mono tracking-widest text-indigo-400 uppercase">
              SHOWROOM VIEWPORT
            </h3>
            <span className="text-[11px] text-slate-500 font-mono">
              Mashina {selectedCarIndex + 1} / {cars.length} &bull; {currentCar.rarity}
            </span>
          </div>
          <div className="flex space-x-2">
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold font-mono border ${
              currentCar.rarity === "Starter" ? "bg-slate-500/10 text-slate-400 border-slate-500/20" :
              currentCar.rarity === "Common" ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" :
              currentCar.rarity === "Rare" ? "bg-blue-500/10 text-blue-400 border-blue-500/20" :
              currentCar.rarity === "Epic" ? "bg-purple-500/10 text-purple-400 border-purple-500/20" :
              currentCar.rarity === "Legendary" ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" :
              currentCar.rarity === "Ultimate" ? "bg-rose-500/10 text-rose-400 border-rose-500/20 animate-pulse" :
              "bg-amber-500/10 text-amber-500 border-amber-500/20"
            }`}>
              {currentCar.rarity.toUpperCase()}
            </span>
            {currentCar.unlocked ? (
              <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold font-mono text-[10px] rounded-full flex items-center gap-1">
                <Check size={10} /> OCHIQ
              </span>
            ) : (
              <span className="px-2.5 py-1 bg-rose-500/10 text-rose-400 border border-rose-500/30 font-bold font-mono text-[10px] rounded-full flex items-center gap-1">
                <Lock size={10} /> EXCLUSIVE
              </span>
            )}
          </div>
        </div>

        {/* 3D-Card Visual Representative */}
        <div className="my-auto py-8 flex flex-col items-center">
          <div className="relative w-full max-w-md rounded-2xl p-6 bg-slate-900 border border-slate-800 overflow-hidden shadow-2xl flex flex-col justify-between group transition-all duration-300">
            {/* Glossy sheen */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent pointer-events-none" />
            
            {/* Visual Specs Indicators */}
            <div className="absolute right-4 top-4 flex space-x-2 items-center">
              {Object.entries(currentCar.bodyParts).map(([key, value]) => (
                value && (
                  <span key={key} className="text-[9px] bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 px-1 py-0.5 rounded font-mono uppercase">
                    {key.slice(0, 3)}
                  </span>
                )
              ))}
              <div 
                className="w-5 h-5 rounded-full border border-white/20 shadow-md shadow-black/50" 
                style={{ backgroundColor: currentCar.color }}
              />
            </div>

            <div>
              <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">{currentCar.rarity} model</span>
              <h4 className="text-3xl font-black text-white leading-tight font-sans tracking-tight">{currentCar.name}</h4>
              <p className="text-xs text-slate-400 font-mono mt-1">Rims: <span className="text-cyan-400 font-semibold">{currentCar.wheelStyle}</span></p>
            </div>

            <div className="flex justify-between items-end mt-8">
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-mono uppercase">NARXI</span>
                <span className="text-2xl font-extrabold text-emerald-400 font-mono flex items-center gap-1">
                  <Coins size={18} className="text-yellow-500" />
                  {currentCar.price === 0 ? "FREE" : currentCar.price.toLocaleString()}
                </span>
              </div>
              <span className="text-xs font-semibold font-mono text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded border border-indigo-500/20">
                MAX SPEED: {Math.floor(210 + (getOverallStat(currentCar.stats.speed, currentCar.upgrades.engine, 20)) * 14)} KM/H
              </span>
            </div>

            {/* Glowing neon floor casting */}
            <div 
              className="absolute bottom-0 inset-x-0 h-1 blur-md transition-all duration-500" 
              style={{ backgroundColor: currentCar.color }}
            />
          </div>
        </div>

        {/* CAR NAVIGATION BUTTONS */}
        <div className="flex space-x-4 items-center justify-between z-10 w-full mt-2 pointer-events-auto">
          <button 
            onClick={handlePrevCar}
            className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-300 transition"
          >
            <ChevronLeft size={20} />
          </button>

          {currentCar.unlocked ? (
            profile.currentCarId === currentCar.id ? (
              <span className="text-xs text-indigo-400 font-bold font-mono py-3 font-semibold flex items-center gap-1.5">
                <Check size={16} /> {translations.equippedLabel.toUpperCase()}
              </span>
            ) : (
              <button
                onClick={() => selectCar(currentCar.id)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold font-mono px-8 py-3 rounded-xl shadow-lg shadow-indigo-600/30 transition-all duration-150"
              >
                {translations.equipLabel.toUpperCase()}
              </button>
            )
          ) : (
            currentCar.rarity === "Exclusive" ? (
              <div className="flex flex-col items-center">
                <span className="text-xs text-rose-400 font-bold font-mono py-1 flex items-center gap-1.5 uppercase">
                  <Lock size={12} /> Star Drop exclusive
                </span>
                <span className="text-[10px] text-slate-500 font-mono">Faqat Star Drop sandig'idan omadingizga tushadi!</span>
              </div>
            ) : (
              <button
                onClick={() => {
                  if (profile.coins >= currentCar.price) {
                    buyCar(currentCar.id, currentCar.price);
                  } else {
                    alert("Coinlar yetarli emas! Karyera o'ynab ko'proq Coin yig'ing.");
                  }
                }}
                className={`text-xs font-bold font-mono px-8 py-3 rounded-xl shadow-lg transition-all duration-150 ${profile.coins >= currentCar.price ? "bg-emerald-650 hover:bg-emerald-500 text-white shadow-emerald-600/30" : "bg-slate-800 text-slate-500 cursor-not-allowed"}`}
              >
                SOTIB OLISH: {currentCar.price.toLocaleString()} COIN
              </button>
            )
          )}

          <button 
            onClick={handleNextCar}
            className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-300 transition"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* CUSTOMIZATION CONTROLS PANEL */}
      <div className="lg:col-span-5 flex flex-col justify-between bg-slate-950/80 rounded-xl p-6 border border-slate-800/80">
        
        <div>
          {/* Controls Sub-tabs Header */}
          <div className="grid grid-cols-4 gap-1 p-1 bg-slate-900/60 rounded-xl border border-slate-800 mb-6 font-mono text-[10px]">
            <button
              onClick={() => setActiveSubTab("tuning")}
              className={`py-2 rounded-lg text-center font-bold tracking-tight transition ${activeSubTab === "tuning" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:bg-slate-800"}`}
            >
              TUNING
            </button>
            <button
              onClick={() => setActiveSubTab("paint")}
              className={`py-2 rounded-lg text-center font-bold tracking-tight transition ${activeSubTab === "paint" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:bg-slate-800"}`}
            >
              PAINT
            </button>
            <button
              onClick={() => setActiveSubTab("rims")}
              className={`py-2 rounded-lg text-center font-bold tracking-tight transition ${activeSubTab === "rims" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:bg-slate-800"}`}
            >
              RIMS
            </button>
            <button
              onClick={() => setActiveSubTab("aerodynamics")}
              className={`py-2 rounded-lg text-center font-bold tracking-tight transition ${activeSubTab === "aerodynamics" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:bg-slate-800"}`}
            >
              BODYKIT
            </button>
          </div>

          {/* SUB-TAB 1: PERFORMANCE ENGINE TUNING */}
          {activeSubTab === "tuning" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="p-1.5 bg-indigo-550/10 text-indigo-400 rounded-lg border border-indigo-500/20">
                  <Wrench size={16} />
                </span>
                <span className="text-xs font-extrabold text-white font-sans uppercase">Texnik Yangilash Tizimi</span>
              </div>
              <p className="text-[10px] text-slate-500 font-mono mb-4 leading-relaxed">
                Level status upgrades for deep speed, brakes, drift, response and rocket capacities. 
              </p>

              {/* ENGINE LEVEL 1 - 20 */}
              <div className="flex flex-col space-y-1.5 p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                <div className="flex justify-between items-center text-[11px] font-mono">
                  <span className="text-slate-300 font-bold">Engine System (Tezlik/Speed)</span>
                  <span className="text-cyan-400 font-bold">Lvl {currentCar.upgrades.engine} / 20</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex-1 bg-slate-950 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-800">
                    <div 
                      className="bg-sky-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${(currentCar.upgrades.engine / 20) * 100}%` }}
                    />
                  </div>
                  {currentCar.upgrades.engine < 20 ? (
                    <button
                      onClick={() => handleUpgrade("engine")}
                      disabled={!currentCar.unlocked}
                      className={`px-2 py-1 bg-indigo-600/30 hover:bg-indigo-600 border border-indigo-500/40 text-[10px] font-bold font-mono text-indigo-200 rounded flex items-center gap-1 ${!currentCar.unlocked && "opacity-30 cursor-not-allowed"}`}
                    >
                      <Coins size={10} />
                      {getUpgradeCost("engine", currentCar.upgrades.engine).toLocaleString()}
                    </button>
                  ) : (
                    <span className="text-[9px] font-bold text-yellow-500 font-mono uppercase px-1.5 py-0.5 bg-yellow-500/10 rounded border border-yellow-500/30">MAX</span>
                  )}
                </div>
              </div>

              {/* TURBO LEVEL 1 - 10 */}
              <div className="flex flex-col space-y-1.5 p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                <div className="flex justify-between items-center text-[11px] font-mono">
                  <span className="text-slate-300 font-bold">Turbo Compressor (Aylanish)</span>
                  <span className="text-cyan-400 font-bold">Lvl {currentCar.upgrades.turbo} / 10</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex-1 bg-slate-950 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-800">
                    <div 
                      className="bg-cyan-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${(currentCar.upgrades.turbo / 10) * 100}%` }}
                    />
                  </div>
                  {currentCar.upgrades.turbo < 10 ? (
                    <button
                      onClick={() => handleUpgrade("turbo")}
                      disabled={!currentCar.unlocked}
                      className={`px-2 py-1 bg-indigo-600/30 hover:bg-indigo-600 border border-indigo-500/40 text-[10px] font-bold font-mono text-indigo-200 rounded flex items-center gap-1 ${!currentCar.unlocked && "opacity-30 cursor-not-allowed"}`}
                    >
                      <Coins size={10} />
                      {getUpgradeCost("turbo", currentCar.upgrades.turbo).toLocaleString()}
                    </button>
                  ) : (
                    <span className="text-[9px] font-bold text-yellow-500 font-mono uppercase px-1.5 py-0.5 bg-yellow-500/10 rounded border border-yellow-500/30">MAX</span>
                  )}
                </div>
              </div>

              {/* NITRO LEVEL 1 - 10 */}
              <div className="flex flex-col space-y-1.5 p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                <div className="flex justify-between items-center text-[11px] font-mono">
                  <span className="text-slate-300 font-bold">Nitro Capacitors (Boost duration)</span>
                  <span className="text-cyan-400 font-bold">Lvl {currentCar.upgrades.nitro} / 10</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex-1 bg-slate-950 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-800">
                    <div 
                      className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${(currentCar.upgrades.nitro / 10) * 100}%` }}
                    />
                  </div>
                  {currentCar.upgrades.nitro < 10 ? (
                    <button
                      onClick={() => handleUpgrade("nitro")}
                      disabled={!currentCar.unlocked}
                      className={`px-2 py-1 bg-indigo-600/30 hover:bg-indigo-600 border border-indigo-500/40 text-[10px] font-bold font-mono text-indigo-200 rounded flex items-center gap-1 ${!currentCar.unlocked && "opacity-30 cursor-not-allowed"}`}
                    >
                      <Coins size={10} />
                      {getUpgradeCost("nitro", currentCar.upgrades.nitro).toLocaleString()}
                    </button>
                  ) : (
                    <span className="text-[9px] font-bold text-yellow-500 font-mono uppercase px-1.5 py-0.5 bg-yellow-500/10 rounded border border-yellow-500/30">MAX</span>
                  )}
                </div>
              </div>

              {/* BRAKES LEVEL 1 - 10 */}
              <div className="flex flex-col space-y-1.5 p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                <div className="flex justify-between items-center text-[11px] font-mono">
                  <span className="text-slate-300 font-bold">Braking system (ABS Retarder)</span>
                  <span className="text-cyan-400 font-bold">Lvl {currentCar.upgrades.brakes} / 10</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex-1 bg-slate-950 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-800">
                    <div 
                      className="bg-rose-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${(currentCar.upgrades.brakes / 10) * 100}%` }}
                    />
                  </div>
                  {currentCar.upgrades.brakes < 10 ? (
                    <button
                      onClick={() => handleUpgrade("brakes")}
                      disabled={!currentCar.unlocked}
                      className={`px-2 py-1 bg-indigo-600/30 hover:bg-indigo-600 border border-indigo-500/40 text-[10px] font-bold font-mono text-indigo-200 rounded flex items-center gap-1 ${!currentCar.unlocked && "opacity-30 cursor-not-allowed"}`}
                    >
                      <Coins size={10} />
                      {getUpgradeCost("brakes", currentCar.upgrades.brakes).toLocaleString()}
                    </button>
                  ) : (
                    <span className="text-[9px] font-bold text-yellow-500 font-mono uppercase px-1.5 py-0.5 bg-yellow-500/10 rounded border border-yellow-500/30">MAX</span>
                  )}
                </div>
              </div>

              {/* HANDLING LEVEL 1 - 10 */}
              <div className="flex flex-col space-y-1.5 p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                <div className="flex justify-between items-center text-[11px] font-mono">
                  <span className="text-slate-300 font-bold">Control & Response (Handling)</span>
                  <span className="text-cyan-400 font-bold">Lvl {currentCar.upgrades.handling} / 10</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex-1 bg-slate-950 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-800">
                    <div 
                      className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${(currentCar.upgrades.handling / 10) * 100}%` }}
                    />
                  </div>
                  {currentCar.upgrades.handling < 10 ? (
                    <button
                      onClick={() => handleUpgrade("handling")}
                      disabled={!currentCar.unlocked}
                      className={`px-2 py-1 bg-indigo-600/30 hover:bg-indigo-600 border border-indigo-500/40 text-[10px] font-bold font-mono text-indigo-200 rounded flex items-center gap-1 ${!currentCar.unlocked && "opacity-30 cursor-not-allowed"}`}
                    >
                      <Coins size={10} />
                      {getUpgradeCost("handling", currentCar.upgrades.handling).toLocaleString()}
                    </button>
                  ) : (
                    <span className="text-[9px] font-bold text-yellow-500 font-mono uppercase px-1.5 py-0.5 bg-yellow-500/10 rounded border border-yellow-500/30">MAX</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 2: BODY PAINTS TUNING */}
          {activeSubTab === "paint" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Palette size={16} className="text-indigo-400" />
                <span className="text-xs font-extrabold text-white font-sans uppercase">Aero Bo'yoqlar & Ranglar</span>
              </div>
              <p className="text-[10px] text-slate-500 font-mono leading-relaxed mb-4">
                Tanlang va qo'shiqlar oqimida neon nurli mashina uslublaridan zavqlaning! Custom textures are animated in real 3D!
              </p>

              <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-1">
                {PAINTS_LIST.map((paint) => {
                  const isEquipped = currentCar.paintStyle === paint.id;
                  return (
                    <button
                      key={paint.id}
                      onClick={() => applyPaint(paint.id, paint.color, paint.cost)}
                      disabled={!currentCar.unlocked}
                      className={`p-3 rounded-xl border text-left flex flex-col justify-between transition relative ${
                        isEquipped 
                          ? "bg-indigo-650/40 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.2)]" 
                          : "bg-slate-900/60 hover:bg-slate-800 border-slate-800"
                      } ${!currentCar.unlocked && "opacity-40 cursor-not-allowed"}`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-5.5 h-5.5 rounded-full border border-white/20 shadow-inner" style={{ backgroundColor: paint.color }} />
                        <div>
                          <span className="text-xs font-bold text-white block leading-none">{paint.label}</span>
                          <span className="text-[9px] text-slate-500 font-mono uppercase">{paint.type}</span>
                        </div>
                      </div>
                      
                      <div className="mt-3 flex justify-between items-center w-full">
                        {isEquipped ? (
                          <span className="text-[9.5px] font-bold text-cyan-400 font-mono flex items-center gap-1">
                            <Check size={11} /> CURRENT
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-emerald-400 font-mono flex items-center gap-0.5">
                            <Coins size={11} className="text-yellow-500" /> {paint.cost.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SUB-TAB 3: EXTREME WHEELS SHOP */}
          {activeSubTab === "rims" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-mono font-bold mb-2">
                <span className="flex items-center gap-1.5"><Disc size={16} className="text-indigo-400" /> Rims & Wheels</span>
                <span className="text-indigo-400">{filteredWheels.length} rims found</span>
              </div>

              {/* Filter pills */}
              <div className="flex flex-wrap gap-1.5 bg-slate-900/50 p-1 rounded-lg border border-slate-800 text-[9px] font-mono mb-3">
                {["All", "Sport", "Drift", "Racing", "Carbon", "Chrome"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setWheelsFilter(tab as any)}
                    className={`px-2 py-1 rounded transition ${wheelsFilter === tab ? "bg-indigo-600 text-white font-extrabold" : "text-slate-400 hover:bg-slate-800"}`}
                  >
                    {tab.toUpperCase()}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 max-h-[240px] overflow-y-auto pr-1">
                {filteredWheels.map((wh) => {
                  const isInstalled = currentCar.wheelStyle === wh.name;
                  return (
                    <button
                      key={wh.id}
                      onClick={() => applyCustomWheels(wh.id, wh.name, wh.type, wh.cost)}
                      disabled={!currentCar.unlocked}
                      className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition ${
                        isInstalled 
                          ? "bg-indigo-650/40 border-indigo-500 shadow-md" 
                          : "bg-slate-900/60 hover:bg-slate-800 border-slate-800"
                      } ${!currentCar.unlocked && "opacity-40 cursor-not-allowed"}`}
                    >
                      <div>
                        <span className="text-[11px] font-extrabold text-white block truncate leading-none">{wh.name}</span>
                        <span className="text-[9px] text-slate-500 font-mono uppercase mt-0.5 block">{wh.type} class</span>
                      </div>

                      <div className="mt-3.5 flex justify-between items-center">
                        {isInstalled ? (
                          <span className="text-[10px] font-bold text-cyan-400 font-mono flex items-center gap-0.5"><Check size={11} /> INSTALLED</span>
                        ) : (
                          <span className="text-[10px] font-bold text-emerald-400 font-mono flex items-center gap-0.5">
                            <Coins size={11} className="text-yellow-500" /> {wh.cost.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SUB-TAB 4: AERODYNAMICS BODYKITS */}
          {activeSubTab === "aerodynamics" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Layers size={16} className="text-indigo-400" />
                <span className="text-xs font-extrabold text-white font-sans uppercase">Aero parts & Bodykits</span>
              </div>
              <p className="text-[10px] text-slate-550 font-mono leading-relaxed mb-4">
                Aerodynamic wings, hoods, splitters, side skirts, dual rear diffusers and carbon bumpers.
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                {Object.entries(BODYPARTS_COSTS).map(([partKey, cost]) => {
                  const isBought = currentCar.bodyParts[partKey as keyof typeof currentCar.bodyParts];
                  
                  // Label map
                  const labels: Record<string, string> = {
                    spoiler: "Spoiler Qanot",
                    kapot: "Kapot (Hood Cap)",
                    bumper: "Carbon Bumper",
                    sideSkirt: "Yon Qism (Skirts)",
                    diffuser: "Diffuser R-spec",
                    roof: "Kapot Tom Qismi"
                  };

                  return (
                    <button
                      key={partKey}
                      onClick={() => applyBodyPart(partKey as any, cost)}
                      disabled={!currentCar.unlocked}
                      className={`p-3 rounded-xl border text-left flex flex-col justify-between transition relative ${
                        isBought 
                          ? "bg-indigo-650/40 border-indigo-500 shadow-md" 
                          : "bg-slate-900/60 hover:bg-slate-800 border-slate-800"
                      } ${!currentCar.unlocked && "opacity-40 cursor-not-allowed"}`}
                    >
                      <div>
                        <span className="text-xs font-extrabold text-white block leading-none">{labels[partKey]}</span>
                        <span className="text-[9px] text-slate-500 font-mono mt-1 block uppercase">Aero optimization</span>
                      </div>

                      <div className="mt-3.5 flex justify-between items-center w-full">
                        {isBought ? (
                          <span className="text-[9.5px] font-bold text-cyan-400 font-mono flex items-center gap-1 leading-none">
                            <Check size={11} /> EQUIPPED
                          </span>
                        ) : (
                          <span className="text-[10.5px] font-bold text-emerald-400 font-mono flex items-center gap-0.5 leading-none">
                            <Coins size={11} className="text-yellow-500" /> {cost.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* Currency summary widget */}
        <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-800/80 flex justify-between items-center mt-6">
          <span className="text-[10px] text-slate-400 font-mono uppercase">Mablag' Balansi:</span>
          <div className="flex space-x-3 text-xs font-mono font-bold text-white">
            <span className="flex items-center gap-1.5"><Coins size={14} className="text-yellow-500" /> {profile.coins?.toLocaleString() || 0}</span>
            <span className="flex items-center gap-1.5"><Gem size={14} className="text-cyan-400" /> {profile.diamonds?.toLocaleString() || 0}</span>
          </div>
        </div>

      </div>

    </div>
  );
}
