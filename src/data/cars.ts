import { Car } from "../types";

export const INITIAL_CARS_DATA: Car[] = [
  // Boshlang'ich (Free Starter Cars)
  {
    id: "falcon_s",
    name: "Falcon S",
    price: 0,
    unlocked: true,
    color: "#3b82f6", // Blue
    paintStyle: "Blue",
    spoilerColor: "#1e293b",
    wheelColor: "#4b5563",
    wheelStyle: "Sport Classic",
    wheelClass: "Sport",
    rarity: "Starter",
    stats: { speed: 4, handling: 4, drift: 5, nitro: 4, braking: 4 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: false, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.8, length: 4.4, height: 1.2
  },
  {
    id: "thunder_gt",
    name: "Thunder GT",
    price: 0,
    unlocked: true,
    color: "#dc2626", // Red
    paintStyle: "Red",
    spoilerColor: "#111827",
    wheelColor: "#1f2937",
    wheelStyle: "Drift Star",
    wheelClass: "Drift",
    rarity: "Starter",
    stats: { speed: 5, handling: 3, drift: 6, nitro: 4, braking: 3 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: false, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.85, length: 4.5, height: 1.25
  },
  {
    id: "urban_x",
    name: "Urban X",
    price: 0,
    unlocked: true,
    color: "#10b981", // Green
    paintStyle: "Green",
    spoilerColor: "#059669",
    wheelColor: "#374151",
    wheelStyle: "City Rider",
    wheelClass: "Sport",
    rarity: "Starter",
    stats: { speed: 4, handling: 5, drift: 4, nitro: 5, braking: 5 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: false, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.78, length: 4.35, height: 1.3
  },

  // Common (50 000 - 100 000 Coins)
  {
    id: "supra_mk4",
    name: "Toyota Supra MK4",
    price: 65000,
    unlocked: false,
    color: "#ea580c", // Orange
    paintStyle: "Neon",
    spoilerColor: "#000000",
    wheelColor: "#1f2937",
    wheelStyle: "JDM Drag Special",
    wheelClass: "Racing",
    rarity: "Common",
    stats: { speed: 6, handling: 5, drift: 7, nitro: 6, braking: 5 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.86, length: 4.52, height: 1.27
  },
  {
    id: "civic_typer",
    name: "Honda Civic Type-R",
    price: 50000,
    unlocked: false,
    color: "#f3f4f6", // White
    paintStyle: "White",
    spoilerColor: "#dc2626",
    wheelColor: "#111827",
    wheelStyle: "Sport Vossen",
    wheelClass: "Sport",
    rarity: "Common",
    stats: { speed: 5, handling: 6, drift: 5, nitro: 6, braking: 6 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.87, length: 4.55, height: 1.4
  },
  {
    id: "silvia_s15",
    name: "Nissan Silvia S15",
    price: 78000,
    unlocked: false,
    color: "#4f46e5", // Purple-blue
    paintStyle: "Galaxy",
    spoilerColor: "#000000",
    wheelColor: "#9ca3af",
    wheelStyle: "Drift Meister x5",
    wheelClass: "Drift",
    rarity: "Common",
    stats: { speed: 6, handling: 5, drift: 9, nitro: 5, braking: 5 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.81, length: 4.45, height: 1.25
  },
  {
    id: "rx7_fd",
    name: "Mazda RX-7 FD",
    price: 85000,
    unlocked: false,
    color: "#eab308", // Yellow
    paintStyle: "Galaxy",
    spoilerColor: "#111827",
    wheelColor: "#111827",
    wheelStyle: "Turbo Rim Ultra",
    wheelClass: "Drift",
    rarity: "Common",
    stats: { speed: 6, handling: 6, drift: 8, nitro: 6, braking: 5 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: false, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.83, length: 4.48, height: 1.22
  },
  {
    id: "evo_x",
    name: "Mitsubishi Evo X",
    price: 90000,
    unlocked: false,
    color: "#dc2626", // Deep Red
    paintStyle: "Red",
    spoilerColor: "#000000",
    wheelColor: "#d1d5db",
    wheelStyle: "Rally Forged Steel",
    wheelClass: "Racing",
    rarity: "Common",
    stats: { speed: 6, handling: 7, drift: 6, nitro: 6, braking: 6 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.9, length: 4.58, height: 1.35
  },
  {
    id: "subaru_wrx",
    name: "Subaru WRX STI",
    price: 95000,
    unlocked: false,
    color: "#1d4ed8", // Blue
    paintStyle: "Blue",
    spoilerColor: "#facc15",
    wheelColor: "#fbbf24",
    wheelStyle: "Gold Classic Rally",
    wheelClass: "Racing",
    rarity: "Common",
    stats: { speed: 6, handling: 8, drift: 6, nitro: 7, braking: 7 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.88, length: 4.6, height: 1.32
  },

  // Rare (150 000 - 300 000 Coins)
  {
    id: "m3_e46",
    name: "BMW M3 E46",
    price: 165000,
    unlocked: false,
    color: "#94a3b8", // Silver-Gray
    paintStyle: "Silver",
    spoilerColor: "#1e3a8a",
    wheelColor: "#9ca3af",
    wheelStyle: "Chrome Blade v1",
    wheelClass: "Chrome",
    rarity: "Rare",
    stats: { speed: 7, handling: 6, drift: 7, nitro: 7, braking: 6 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.85, length: 4.54, height: 1.3
  },
  {
    id: "m4_comp",
    name: "BMW M4 Competition",
    price: 210000,
    unlocked: false,
    color: "#0891b2", // Teal
    paintStyle: "Neon",
    spoilerColor: "#111827",
    wheelColor: "#1e293b",
    wheelStyle: "Carbon Aero-Dynamic",
    wheelClass: "Carbon",
    rarity: "Rare",
    stats: { speed: 7, handling: 7, drift: 8, nitro: 7, braking: 7 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.9, length: 4.68, height: 1.28
  },
  {
    id: "c63_amg",
    name: "Mercedes C63 AMG",
    price: 230000,
    unlocked: false,
    color: "#18181b", // Black matte
    paintStyle: "Black",
    spoilerColor: "#111827",
    wheelColor: "#0f172a",
    wheelStyle: "V8 Forged Deep",
    wheelClass: "Chrome",
    rarity: "Rare",
    stats: { speed: 7, handling: 7, drift: 6, nitro: 8, braking: 7 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: false, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.92, length: 4.7, height: 1.31
  },
  {
    id: "rs5_coupe",
    name: "Audi RS5",
    price: 245000,
    unlocked: false,
    color: "#be123c", // RS Red
    paintStyle: "Red",
    spoilerColor: "#111827",
    wheelColor: "#d1d5db",
    wheelStyle: "Rotary Turbine Pro",
    wheelClass: "Sport",
    rarity: "Rare",
    stats: { speed: 7, handling: 8, drift: 6, nitro: 7, braking: 8 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.91, length: 4.65, height: 1.29
  },
  {
    id: "mustang_gt",
    name: "Ford Mustang GT",
    price: 180000,
    unlocked: false,
    color: "#166534", // Highland Green
    paintStyle: "Fire",
    spoilerColor: "#15803d",
    wheelColor: "#374151",
    wheelStyle: "Cobra Speed V12",
    wheelClass: "Sport",
    rarity: "Rare",
    stats: { speed: 8, handling: 5, drift: 6, nitro: 8, braking: 5 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.94, length: 4.75, height: 1.34
  },
  {
    id: "camaro_ss",
    name: "Chevrolet Camaro SS",
    price: 190000,
    unlocked: false,
    color: "#ea580c", // Crush Orange
    paintStyle: "Fire",
    spoilerColor: "#000000",
    wheelColor: "#050505",
    wheelStyle: "Deep Concave Dark",
    wheelClass: "Racing",
    rarity: "Rare",
    stats: { speed: 8, handling: 5, drift: 7, nitro: 8, braking: 5 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.93, length: 4.73, height: 1.32
  },
  {
    id: "challenger_srt",
    name: "Dodge Challenger",
    price: 275000,
    unlocked: false,
    color: "#7c3aed", // Plum Crazy Purple
    paintStyle: "Galaxy",
    spoilerColor: "#111827",
    wheelColor: "#111827",
    wheelStyle: "Hellcat Carbon Black",
    wheelClass: "Carbon",
    rarity: "Rare",
    stats: { speed: 8, handling: 4, drift: 7, nitro: 9, braking: 4 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.97, length: 4.88, height: 1.36
  },
  {
    id: "bmw_e30_m3",
    name: "BMW M3 Retro E30",
    price: 135000,
    unlocked: false,
    color: "#fcfcfc", // Pure Alpine White
    paintStyle: "White",
    spoilerColor: "#dc2626",
    wheelColor: "#eab308",
    wheelStyle: "Retro BBS Deep Lip",
    wheelClass: "Drift",
    rarity: "Rare",
    stats: { speed: 6, handling: 7, drift: 10, nitro: 6, braking: 6 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.76, length: 4.36, height: 1.35
  },

  // Epic (500 000 - 1 000 000 Coins)
  {
    id: "supra_mk5_a90",
    name: "Toyota Supra MK5 A90",
    price: 340000,
    unlocked: false,
    color: "#be123c", // Renaissance Red Metallic
    paintStyle: "Red",
    spoilerColor: "#050505",
    wheelColor: "#1f2937",
    wheelStyle: "JDM Rays Volk TE37",
    wheelClass: "Drift",
    rarity: "Epic",
    stats: { speed: 8, handling: 8, drift: 9, nitro: 8, braking: 7 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.88, length: 4.48, height: 1.29
  },
  {
    id: "bmw_m5_f90",
    name: "BMW M5 F90 Competition",
    price: 490000,
    unlocked: false,
    color: "#1e293b", // Frozen Snapper Rocks Blue
    paintStyle: "Galaxy",
    spoilerColor: "#020617",
    wheelColor: "#475569",
    wheelStyle: "M Sport Forged Styling",
    wheelClass: "Racing",
    rarity: "Epic",
    stats: { speed: 8, handling: 8, drift: 8, nitro: 8, braking: 8 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.94, length: 4.96, height: 1.35
  },
  {
    id: "m8_gc",
    name: "BMW M8",
    price: 550000,
    unlocked: false,
    color: "#1e1b4b", // Deep Blue Indigo
    paintStyle: "Neon",
    spoilerColor: "#111827",
    wheelColor: "#64748b",
    wheelStyle: "Bavarian Forged Chrome",
    wheelClass: "Chrome",
    rarity: "Epic",
    stats: { speed: 8, handling: 8, drift: 7, nitro: 8, braking: 8 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.95, length: 4.85, height: 1.28
  },
  {
    id: "amg_gt",
    name: "Mercedes AMG GT",
    price: 680000,
    unlocked: false,
    color: "#15803d", // Green Hell Magno
    paintStyle: "Neon",
    spoilerColor: "#000000",
    wheelColor: "#1f2937",
    wheelStyle: "AMG Edition V",
    wheelClass: "Carbon",
    rarity: "Epic",
    stats: { speed: 8, handling: 9, drift: 8, nitro: 8, braking: 8 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.98, length: 4.62, height: 1.24
  },
  {
    id: "porsche_911",
    name: "Porsche 911 Turbo",
    price: 850000,
    unlocked: false,
    color: "#f8fafc", // Pure White metallic
    paintStyle: "White",
    spoilerColor: "#ffffff",
    wheelColor: "#94a3b8",
    wheelStyle: "Stuttgart Mono",
    wheelClass: "Racing",
    rarity: "Epic",
    stats: { speed: 9, handling: 9, drift: 7, nitro: 8, braking: 9 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.93, length: 4.54, height: 1.25
  },
  {
    id: "gtr_r35",
    name: "Nissan GT-R R35",
    price: 720000,
    unlocked: false,
    color: "#0891b2", // Cyber Cyan
    paintStyle: "Ice",
    spoilerColor: "#0e7490",
    wheelColor: "#1e293b",
    wheelStyle: "R35 Carbon Tech",
    wheelClass: "Carbon",
    rarity: "Epic",
    stats: { speed: 8, handling: 8, drift: 8, nitro: 9, braking: 8 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.94, length: 4.71, height: 1.33
  },
  {
    id: "audi_r8",
    name: "Audi R8 V10",
    price: 920000,
    unlocked: false,
    color: "#f59e0b", // Vegas yellow
    paintStyle: "Gold",
    spoilerColor: "#111827",
    wheelColor: "#334155",
    wheelStyle: "R8 Forged Aero",
    wheelClass: "Chrome",
    rarity: "Epic",
    stats: { speed: 9, handling: 8, drift: 7, nitro: 9, braking: 9 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.96, length: 4.49, height: 1.2
  },
  {
    id: "ftype_jag",
    name: "Jaguar F-Type",
    price: 590000,
    unlocked: false,
    color: "#1d4ed8", // British racing blue variant
    paintStyle: "Blue",
    spoilerColor: "#1e1e24",
    wheelColor: "#475569",
    wheelStyle: "British Spitfire Rim",
    wheelClass: "Sport",
    rarity: "Epic",
    stats: { speed: 8, handling: 8, drift: 8, nitro: 8, braking: 8 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.92, length: 4.47, height: 1.31
  },

  // Legendary (2 000 000 - 5 000 000 Coins)
  {
    id: "ferrari_488",
    name: "Ferrari 488 GTB",
    price: 2200000,
    unlocked: false,
    color: "#dc2626", // Rosso Ferrari
    paintStyle: "Red",
    spoilerColor: "#dc2626",
    wheelColor: "#e2e8f0",
    wheelStyle: "Maranello Star Chrome",
    wheelClass: "Chrome",
    rarity: "Legendary",
    stats: { speed: 9, handling: 9, drift: 8, nitro: 9, braking: 9 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: false, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.01, length: 4.58, height: 1.18
  },
  {
    id: "ferrari_f8",
    name: "Ferrari F8 Tributo",
    price: 2800000,
    unlocked: false,
    color: "#991b1b", // Red Wine Spec
    paintStyle: "Galaxy",
    spoilerColor: "#111827",
    wheelColor: "#020617",
    wheelStyle: "Tributo Racing Black",
    wheelClass: "Carbon",
    rarity: "Legendary",
    stats: { speed: 9, handling: 9, drift: 9, nitro: 9, braking: 9 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.02, length: 4.61, height: 1.15
  },
  {
    id: "lamborghini_huracan",
    name: "Lamborghini Huracan",
    price: 3200000,
    unlocked: false,
    color: "#22c55e", // Verde Mantis
    paintStyle: "Neon",
    spoilerColor: "#000000",
    wheelColor: "#171717",
    wheelStyle: "Performante carbon Forge",
    wheelClass: "Carbon",
    rarity: "Legendary",
    stats: { speed: 9, handling: 9, drift: 9, nitro: 9, braking: 9 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.03, length: 4.52, height: 1.16
  },
  {
    id: "g63_amg_gwagen",
    name: "Mercedes G63 AMG (G-Wagen)",
    price: 1250000,
    unlocked: false,
    color: "#0f0f10", // Obsidian Black Matte
    paintStyle: "Black",
    spoilerColor: "#111827",
    wheelColor: "#050505",
    wheelStyle: "AMG 22-inch Cross-Spoke",
    wheelClass: "Chrome",
    rarity: "Legendary",
    stats: { speed: 8, handling: 7, drift: 6, nitro: 9, braking: 8 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: false, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.01, length: 4.88, height: 1.95 // Authentic SUV height box
  },
  {
    id: "amg_gt_black",
    name: "Mercedes AMG GT Black Series",
    price: 1850000,
    unlocked: false,
    color: "#fe5000", // Magma Beam Orange
    paintStyle: "Fire",
    spoilerColor: "#0a0a0a",
    wheelColor: "#050505",
    wheelStyle: "AMG Carbon Track forged",
    wheelClass: "Carbon",
    rarity: "Legendary",
    stats: { speed: 9, handling: 10, drift: 8, nitro: 9, braking: 10 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.02, length: 4.60, height: 1.21
  },
  {
    id: "supra_mk4_tribute",
    name: "Toyota Supra MK4 S-Edition",
    price: 850000,
    unlocked: false,
    color: "#ea580c", // Famous Candyorange
    paintStyle: "Neon",
    spoilerColor: "#cbd5e1",
    wheelColor: "#cbd5e1",
    wheelStyle: "Tribal Chrome Special",
    wheelClass: "Chrome",
    rarity: "Legendary",
    stats: { speed: 9, handling: 8, drift: 10, nitro: 9, braking: 8 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.88, length: 4.52, height: 1.27
  },
  {
    id: "lambo_aventador",
    name: "Lamborghini Aventador",
    price: 4500000,
    unlocked: false,
    color: "#f59e0b", // Arancio Argos
    paintStyle: "Fire",
    spoilerColor: "#111827",
    wheelColor: "#1e293b",
    wheelStyle: "Raza Super Forged V12",
    wheelClass: "Chrome",
    rarity: "Legendary",
    stats: { speed: 10, handling: 9, drift: 8, nitro: 10, braking: 9 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.06, length: 4.79, height: 1.136
  },
  {
    id: "mclaren_720s",
    name: "McLaren 720S",
    price: 3900000,
    unlocked: false,
    color: "#38bdf8", // Sky blue McLaren style
    paintStyle: "Ice",
    spoilerColor: "#1e293b",
    wheelColor: "#0f172a",
    wheelStyle: "MSO Lightweight Speed",
    wheelClass: "Carbon",
    rarity: "Legendary",
    stats: { speed: 9, handling: 10, drift: 8, nitro: 10, braking: 9 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.04, length: 4.54, height: 1.19
  },
  {
    id: "aston_dbs",
    name: "Aston Martin DBS",
    price: 2500000,
    unlocked: false,
    color: "#0f766e", // British racing green
    paintStyle: "Silver",
    spoilerColor: "#111827",
    wheelColor: "#64748b",
    wheelStyle: "Classic Multi-Spoke Luxury",
    wheelClass: "Chrome",
    rarity: "Legendary",
    stats: { speed: 9, handling: 8, drift: 7, nitro: 9, braking: 9 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.01, length: 4.72, height: 1.28
  },

  // Ultimate (10 000 000+ Coins)
  {
    id: "bugatti_chiron",
    name: "Bugatti Chiron",
    price: 12000000,
    unlocked: false,
    color: "#1e3a8a", // Dual blue Chiron tone
    paintStyle: "Galaxy",
    spoilerColor: "#0f172a",
    wheelColor: "#d1d5db",
    wheelStyle: "W16 Bugatti Forged",
    wheelClass: "Chrome",
    rarity: "Ultimate",
    stats: { speed: 10, handling: 9, drift: 7, nitro: 10, braking: 10 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.12, length: 4.65, height: 1.21
  },
  {
    id: "koenigsegg_jesko",
    name: "Koenigsegg Jesko",
    price: 15000000,
    unlocked: false,
    color: "#f8fafc", // White Megacar Spec
    paintStyle: "Neon",
    spoilerColor: "#eab308",
    wheelColor: "#0f172a",
    wheelStyle: "Jesko Carbon Fiber One",
    wheelClass: "Carbon",
    rarity: "Ultimate",
    stats: { speed: 10, handling: 10, drift: 8, nitro: 10, braking: 10 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.11, length: 4.84, height: 1.15
  },
  {
    id: "pagani_huayra",
    name: "Pagani Huayra",
    price: 11000000,
    unlocked: false,
    color: "#ca8a04", // Gold Tinted Carbon
    paintStyle: "Gold",
    spoilerColor: "#111827",
    wheelColor: "#ca8a04",
    wheelStyle: "Zonda Chrono Pro",
    wheelClass: "Chrome",
    rarity: "Ultimate",
    stats: { speed: 10, handling: 9, drift: 9, nitro: 10, braking: 10 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.08, length: 4.60, height: 1.169
  },
  {
    id: "rimac_nevera",
    name: "Rimac Nevera",
    price: 13500000,
    unlocked: false,
    color: "#0891b2", // Croatian Cyan Lightning
    paintStyle: "Ice",
    spoilerColor: "#1e293b",
    wheelColor: "#0891b2",
    wheelStyle: "Nevera Aero Dual-Tone",
    wheelClass: "Carbon",
    rarity: "Ultimate",
    stats: { speed: 10, handling: 10, drift: 8, nitro: 10, braking: 10 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.1, length: 4.75, height: 1.2
  },
  {
    id: "hennessey_venom",
    name: "Hennessey Venom F5",
    price: 14000000,
    unlocked: false,
    color: "#ec4899", // Venom Magenta
    paintStyle: "Fire",
    spoilerColor: "#050505",
    wheelColor: "#111827",
    wheelStyle: "Hennessey F5 Forged Custom",
    wheelClass: "Sport",
    rarity: "Ultimate",
    stats: { speed: 10, handling: 9, drift: 8, nitro: 10, braking: 10 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.13, length: 4.7, height: 1.13
  },

  // O'YINNING O'Z BRENDLARI (Custom Game Brand Cars)
  {
    id: "street_beast",
    name: "Street Beast",
    price: 180000,
    unlocked: false,
    color: "#a855f7",
    paintStyle: "Galaxy",
    spoilerColor: "#111827",
    wheelColor: "#a855f7",
    wheelStyle: "Beast Track Edition",
    wheelClass: "Drift",
    rarity: "Brand",
    stats: { speed: 7, handling: 7, drift: 9, nitro: 6, braking: 6 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.95, length: 4.65, height: 1.28
  },
  {
    id: "falcon_gt_brand",
    name: "Falcon GT",
    price: 290000,
    unlocked: false,
    color: "#3b82f6",
    paintStyle: "Neon",
    spoilerColor: "#f3f4f6",
    wheelColor: "#374151",
    wheelStyle: "Aero Turbine GT",
    wheelClass: "Sport",
    rarity: "Brand",
    stats: { speed: 8, handling: 7, drift: 7, nitro: 8, braking: 7 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.94, length: 4.58, height: 1.24
  },
  {
    id: "phantom_x",
    name: "Phantom X",
    price: 450000,
    unlocked: false,
    color: "#030712",
    paintStyle: "Galaxy",
    spoilerColor: "#ef4444",
    wheelColor: "#ef4444",
    wheelStyle: "Phantom Deep Concave",
    wheelClass: "Carbon",
    rarity: "Brand",
    stats: { speed: 8, handling: 8, drift: 8, nitro: 8, braking: 8 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.98, length: 4.75, height: 1.18
  },
  {
    id: "shadow_r",
    name: "Shadow R",
    price: 360000,
    unlocked: false,
    color: "#1f2937",
    paintStyle: "Black",
    spoilerColor: "#010103",
    wheelColor: "#4b5563",
    wheelStyle: "Shadow Spoke Stealth",
    wheelClass: "Carbon",
    rarity: "Brand",
    stats: { speed: 7, handling: 8, drift: 8, nitro: 7, braking: 8 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.88, length: 4.52, height: 1.25
  },
  {
    id: "titan_rs",
    name: "Titan RS",
    price: 640000,
    unlocked: false,
    color: "#eab308",
    paintStyle: "Gold",
    spoilerColor: "#111827",
    wheelColor: "#111827",
    wheelStyle: "Titan Iron Rim",
    wheelClass: "Chrome",
    rarity: "Brand",
    stats: { speed: 8, handling: 8, drift: 7, nitro: 9, braking: 8 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.05, length: 4.95, height: 1.45
  },
  {
    id: "neon_storm",
    name: "Neon Storm",
    price: 880000,
    unlocked: false,
    color: "#a855f7",
    paintStyle: "Neon",
    spoilerColor: "#06b6d4",
    wheelColor: "#ec4899",
    wheelStyle: "Storm Neon Dynamic",
    wheelClass: "Drift",
    rarity: "Brand",
    stats: { speed: 9, handling: 9, drift: 10, nitro: 9, braking: 9 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.01, length: 4.65, height: 1.2
  },
  {
    id: "thunder_king",
    name: "Thunder King",
    price: 980000,
    unlocked: false,
    color: "#e11d48",
    paintStyle: "Fire",
    spoilerColor: "#111827",
    wheelColor: "#111827",
    wheelStyle: "Thunder Apex Wheel",
    wheelClass: "Racing",
    rarity: "Brand",
    stats: { speed: 9, handling: 9, drift: 8, nitro: 10, braking: 9 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.02, length: 4.78, height: 1.3
  },
  {
    id: "cyber_viper",
    name: "Cyber Viper",
    price: 1100000,
    unlocked: false,
    color: "#10b981",
    paintStyle: "Ice",
    spoilerColor: "#111827",
    wheelColor: "#10b981",
    wheelStyle: "Viper Cybernetic Multi",
    wheelClass: "Carbon",
    rarity: "Brand",
    stats: { speed: 9, handling: 10, drift: 9, nitro: 10, braking: 10 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.04, length: 4.88, height: 1.15
  },
  {
    id: "inferno_gt_brand",
    name: "Inferno GT (Brand)",
    price: 1250000,
    unlocked: false,
    color: "#ea580c",
    paintStyle: "Fire",
    spoilerColor: "#050505",
    wheelColor: "#ea580c",
    wheelStyle: "Inferno Magnesium Forged",
    wheelClass: "Chrome",
    rarity: "Brand",
    stats: { speed: 10, handling: 9, drift: 9, nitro: 10, braking: 9 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.07, length: 4.76, height: 1.18
  },
  {
    id: "eclipse_r_brand",
    name: "Eclipse R",
    price: 1450000,
    unlocked: false,
    color: "#ec4899",
    paintStyle: "Galaxy",
    spoilerColor: "#111827",
    wheelColor: "#d946ef",
    wheelStyle: "Eclipse Ultra-Dish",
    wheelClass: "Chrome",
    rarity: "Brand",
    stats: { speed: 10, handling: 10, drift: 9, nitro: 10, braking: 10 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.05, length: 4.86, height: 1.2
  },

  // STAR DROP EXCLUSIVE CARS (Only drop from Legendary Star Drops!)
  {
    id: "golden_falcon",
    name: "Golden Falcon",
    price: 0,
    unlocked: false,
    color: "#fbbf24",
    paintStyle: "Gold",
    spoilerColor: "#fbbf24",
    wheelColor: "#fbbf24",
    wheelStyle: "Golden Spokes Elite",
    wheelClass: "Chrome",
    rarity: "Exclusive",
    stats: { speed: 9, handling: 8, drift: 8, nitro: 10, braking: 9 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 1.9, length: 4.6, height: 1.25
  },
  {
    id: "inferno_gt_exclusive",
    name: "Inferno GT Special",
    price: 0,
    unlocked: false,
    color: "#ef4444",
    paintStyle: "Fire",
    spoilerColor: "#050505",
    wheelColor: "#ef4444",
    wheelStyle: "Inferno Spark Light",
    wheelClass: "Racing",
    rarity: "Exclusive",
    stats: { speed: 10, handling: 9, drift: 9, nitro: 10, braking: 9 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.06, length: 4.75, height: 1.18
  },
  {
    id: "cyber_beast",
    name: "Cyber Beast",
    price: 0,
    unlocked: false,
    color: "#06b6d4",
    paintStyle: "Neon",
    spoilerColor: "#06b6d4",
    wheelColor: "#ec4899",
    wheelStyle: "Megacity Grid Rim",
    wheelClass: "Carbon",
    rarity: "Exclusive",
    stats: { speed: 10, handling: 10, drift: 9, nitro: 10, braking: 10 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.12, length: 4.95, height: 1.15
  },
  {
    id: "shadow_king",
    name: "Shadow King",
    price: 0,
    unlocked: false,
    color: "#111827",
    paintStyle: "Black",
    spoilerColor: "#ef4444",
    wheelColor: "#ef4444",
    wheelStyle: "Crown Stealth Carbon",
    wheelClass: "Carbon",
    rarity: "Exclusive",
    stats: { speed: 10, handling: 10, drift: 10, nitro: 9, braking: 10 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.1, length: 4.9, height: 1.12
  },
  {
    id: "titan_x",
    name: "Titan X",
    price: 0,
    unlocked: false,
    color: "#d1d5db",
    paintStyle: "Silver",
    spoilerColor: "#374151",
    wheelColor: "#f3f4f6",
    wheelStyle: "Monoblock Forge X",
    wheelClass: "Chrome",
    rarity: "Exclusive",
    stats: { speed: 10, handling: 10, drift: 9, nitro: 10, braking: 10 },
    upgrades: { engine: 1, turbo: 1, nitro: 1, brakes: 1, handling: 1 },
    bodyParts: { spoiler: true, kapot: false, bumper: false, sideSkirt: false, diffuser: false, roof: false },
    width: 2.15, length: 5.0, height: 1.35
  }
];

// Logarithmic or step-wise upgrade pricing calculations to support:
// - Engine: Level 1 to 20, price: 1000 -> 500000
// - Turbo: Level 1 to 10, price: 5000 -> 300000
// - Nitro: Level 1 to 10, price: 5000 -> 300000
// - Brakes: Level 1 to 10, price: 3000 -> 200000
// - Handling: Level 1 to 10, price: 3000 -> 200000

export const getUpgradeCost = (category: "engine" | "turbo" | "nitro" | "brakes" | "handling", currentLevel: number): number => {
  if (category === "engine") {
    // scale from Level 1 -> 20, price 1000 -> 500000
    if (currentLevel >= 20) return 0;
    const minCost = 1000;
    const maxCost = 500000;
    const fraction = (currentLevel - 1) / 19;
    // Logarithmic curve
    return Math.round(minCost + Math.pow(fraction, 2.2) * (maxCost - minCost));
  } else {
    // turbo, nitro scale Level 1 -> 10, price 5000 -> 300000
    // brakes, handling scale Level 1 -> 10, price 3000 -> 200000
    if (currentLevel >= 10) return 0;
    const maxLevel = 10;
    const minCost = (category === "turbo" || category === "nitro") ? 5000 : 3000;
    const maxCost = (category === "turbo" || category === "nitro") ? 300000 : 200000;
    const fraction = (currentLevel - 1) / (maxLevel - 1);
    return Math.round(minCost + Math.pow(fraction, 2.0) * (maxCost - minCost));
  }
};

export const MAX_LEVELS = {
  engine: 20,
  turbo: 10,
  nitro: 10,
  brakes: 10,
  handling: 10
};

// Wheels presets (Over 50 styles under Sport, Drift, Racing, Carbon, Chrome)
export const WHEELS_LIST = [
  ...Array.from({ length: 11 }, (_, i) => ({ id: `w_sport_${i}`, name: `Aero Sport-S${i+1}`, type: "Sport", cost: 1200 + i * 200 })),
  ...Array.from({ length: 11 }, (_, i) => ({ id: `w_drift_${i}`, name: `Slide Extreme D${i+1}`, type: "Drift", cost: 2500 + i * 400 })),
  ...Array.from({ length: 10 }, (_, i) => ({ id: `w_racing_${i}`, name: `Monoblock Forged R${i+1}`, type: "Racing", cost: 4000 + i * 600 })),
  ...Array.from({ length: 10 }, (_, i) => ({ id: `w_carbon_${i}`, name: `Carbon Weave Ultra-C${i+1}`, type: "Carbon", cost: 7500 + i * 1000 })),
  ...Array.from({ length: 10 }, (_, i) => ({ id: `w_chrome_${i}`, name: `Super Mirror Chrome H${i+1}`, type: "Chrome", cost: 9000 + i * 1200 }))
];

// Custom paints pricing
export const PAINTS_LIST = [
  { id: "Red", label: "Qizil", color: "#dc2626", cost: 500, type: "Standard" },
  { id: "Blue", label: "Ko'k", color: "#2563eb", cost: 500, type: "Standard" },
  { id: "Yashil", label: "Yashil", color: "#16a34a", cost: 500, type: "Standard" },
  { id: "White", label: "Oq", color: "#fafafa", cost: 500, type: "Standard" },
  { id: "Black", label: "Qora", color: "#171717", cost: 500, type: "Standard" },
  { id: "Gold", label: "Oltin", color: "#fbbf24", cost: 2500, type: "Premium" },
  { id: "Silver", label: "Kumush", color: "#cbd5e1", cost: 1500, type: "Premium" },
  { id: "Neon", label: "Neon", color: "#06b6d4", cost: 5000, type: "Legendary" },
  { id: "Galaxy", label: "Galaxy", color: "#8b5cf6", cost: 10000, type: "Legendary" },
  { id: "Fire", label: "Fire", color: "#f97316", cost: 12000, type: "Legendary" },
  { id: "Ice", label: "Ice", color: "#38bdf8", cost: 9500, type: "Legendary" },
];

export const BODYPARTS_COSTS = {
  spoiler: 15000,
  kapot: 25000,
  bumper: 35000,
  sideSkirt: 18000,
  diffuser: 22000,
  roof: 10000,
};
