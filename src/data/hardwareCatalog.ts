import type {
  BuildPreferences,
  BuildVsPrebuiltAnalysis,
  BuddyIntervention,
  ComponentAlternative,
  ComponentSlotKey,
  FutureUpgradeRecommendation,
  GeneratedBuild,
  RealisticAssessment,
  RetailerPrice,
  SelectedComponent,
  ShopkeeperChecklist,
} from '../types/pc.ts';
import { USE_CASE_PROFILES } from './useCases.ts';
import { formatINR } from './i18n.ts';

export const PC_BUDDY_CHIP_ICON = '/src/assets/images/pc_buddy_chip_icon_1795327178161.jpg';

const IMG = {
  cpu: '/src/assets/images/part_cpu_solo_1795327178746.jpg',
  motherboard: '/src/assets/images/part_motherboard_solo_1795327180454.jpg',
  gpu: '/src/assets/images/part_gpu_showcase_1795276221263.jpg',
  ram: '/src/assets/images/part_ram_solo_1795327178597.jpg',
  ssd: '/src/assets/images/part_ssd_solo_1795327180299.jpg',
  psu: '/src/assets/images/part_psu_solo_1795327180338.jpg',
  cabinet: '/src/assets/images/part_cabinet_solo_1795327179132.jpg',
  cooler: '/src/assets/images/part_cooler_solo_1795327179671.jpg',
  peripherals: '/src/assets/images/part_monitor_peripherals_1795276222322.jpg',
  rig: '/src/assets/images/hero_custom_pc_rig_1795276223874.jpg',
};

export const MANDATORY_BUILD_DISCLAIMER =
  'PC Buddy estimates are based on hardware specs and reference benchmarks—actual FPS, thermals, and shop prices vary by game/app version, settings, room temperature, and seller. Always check current prices, warranty terms, and official specs before paying.';

export const BUDGET_PRESETS_INR = [
  30000, 40000, 50000, 65000, 75000, 85000, 100000,
  125000, 150000, 175000, 200000, 250000, 350000, 500000,
];

export const TWENTY_INDIAN_PRICE_SOURCES = [
  { id: 'mdcomputers', name: 'MDComputers', type: 'online' },
  { id: 'vedant', name: 'Vedant Computers', type: 'online' },
  { id: 'primeabgb', name: 'PrimeABGB', type: 'online' },
  { id: 'elitehubs', name: 'EliteHubs', type: 'online' },
  { id: 'clarion', name: 'Clarion Computers', type: 'online' },
  { id: 'vishal', name: 'Vishal Peripherals', type: 'online' },
  { id: 'computech', name: 'Computech Store', type: 'online' },
  { id: 'pcstudio', name: 'PCStudio (Ankit Infotech)', type: 'online' },
  { id: 'tps', name: 'TPS Tech', type: 'online' },
  { id: 'theitdepot', name: 'TheITDepot', type: 'online' },
  { id: 'modx', name: 'ModxComputers', type: 'online' },
  { id: 'smcinternational', name: 'SMC International', type: 'online' },
  { id: 'amazon_in', name: 'Amazon India', type: 'online' },
  { id: 'flipkart', name: 'Flipkart', type: 'online' },
  { id: 'nehru_place', name: 'Nehru Place Reference (Delhi)', type: 'offline' },
  { id: 'lamington_road', name: 'Lamington Road Reference (Mumbai)', type: 'offline' },
  { id: 'sp_road', name: 'SP Road Reference (Bengaluru)', type: 'offline' },
  { id: 'ritchie_street', name: 'Ritchie Street Reference (Chennai)', type: 'offline' },
  { id: 'ctc_hyderabad', name: 'CTC Secunderabad Reference (Hyderabad)', type: 'offline' },
  { id: 'chandni_chowk', name: 'Chandni Chowk Reference (Kolkata)', type: 'offline' },
] as const;

export const DEFAULT_PREFERENCES: BuildPreferences = {
  useCaseId: 'aaa_gaming',
  useCaseIds: ['aaa_gaming'],
  budgetInr: 85000,
  includeMonitor: false,
  includePeripherals: false,
  wifiBluetooth: true,
  aesthetic: 'stealth_black',
  cabinetSize: 'mid_tower',
  futureUpgradability: true,
  noisePreference: 'max_airflow',
  includeUps: false,
  storagePriority: 'fast_nvme',
  ramCapacityGb: 32,
  gpuBrand: 'best_value',
  cpuBrand: 'no_preference',
  buyingMode: 'hybrid',
  osChoice: 'win11_trial',
  allowPreOwnedGpu: false,
  performanceVsSavings: 60,
  alreadyOwnedSlots: [],
};

interface CpuPart {
  id: string;
  name: string;
  modelCode: string;
  brand: 'AMD' | 'Intel';
  socket: 'AM4' | 'AM5' | 'LGA1700';
  ramType: 'DDR4' | 'DDR5';
  cores: number;
  threads: number;
  tdp: number;
  hasIgpu: boolean;
  price: number;
  tier: number;
  specs: string[];
  helpsHi: string;
  helpsEn: string;
  hackHi: string;
  hackEn: string;
}

interface MoboPart {
  id: string;
  name: string;
  modelCode: string;
  brand: string;
  socket: 'AM4' | 'AM5' | 'LGA1700';
  ramType: 'DDR4' | 'DDR5';
  wifi: boolean;
  formFactor: 'ATX' | 'mATX' | 'ITX';
  price: number;
  tier: number;
  specs: string[];
  helpsHi: string;
  helpsEn: string;
}

interface GpuPart {
  id: string;
  name: string;
  modelCode: string;
  brand: 'NVIDIA' | 'AMD' | 'Integrated';
  vramGb: number;
  tdp: number;
  price: number;
  tier: number;
  specs: string[];
  helpsHi: string;
  helpsEn: string;
  hackHi: string;
  hackEn: string;
  isPreOwned?: boolean;
  preOwnedWarning?: string;
}

interface SimplePart {
  id: string;
  name: string;
  modelCode: string;
  brand: string;
  price: number;
  tier: number;
  wattage: number;
  specs: string[];
  helpsHi: string;
  helpsEn: string;
  hackHi?: string;
  hackEn?: string;
  psuTier?: string;
  psuWatts?: number;
  ramType?: 'DDR4' | 'DDR5';
  ramGb?: number;
}

const CPUS: CpuPart[] = [
  {
    id: 'r5-5500gt',
    name: 'AMD Ryzen 5 5500GT',
    modelCode: '100-100001489BOX',
    brand: 'AMD',
    socket: 'AM4',
    ramType: 'DDR4',
    cores: 6,
    threads: 12,
    tdp: 65,
    hasIgpu: true,
    price: 10900,
    tier: 1,
    specs: ['6 Cores / 12 Threads', 'Up to 4.4 GHz Boost', 'Radeon Vega 7 iGPU', '65W Official TDP', 'Wraith Stealth Cooler Included'],
    helpsHi: 'Bina discrete GPU ke office, Tally, classes aur light tasks smoothly chalata hai.',
    helpsEn: 'Runs office workloads, coding basics, and light media smoothly without needing a separate GPU.',
    hackHi: 'Box ke saath stock cooler aata hai — alag cooler pe kharch karne ki zaroorat nahi.',
    hackEn: 'Includes stock cooler in the box, saving ₹1,800+ on budget builds.',
  },
  {
    id: 'i5-12400',
    name: 'Intel Core i5-12400',
    modelCode: 'BX8071512400',
    brand: 'Intel',
    socket: 'LGA1700',
    ramType: 'DDR4',
    cores: 6,
    threads: 12,
    tdp: 65,
    hasIgpu: true,
    price: 11800,
    tier: 2,
    specs: ['6 P-Cores / 12 Threads', 'Up to 4.4 GHz Boost', 'Intel UHD 730 (QuickSync)', '65W Base TDP'],
    helpsHi: 'QuickSync iGPU video editing aur Plex transcoding mein kaafi kaam aata hai.',
    helpsEn: 'Intel QuickSync iGPU accelerates H.264/HEVC timelines and low-power media transcoding.',
    hackHi: 'Agar discrete GPU le rahe ho toh i5-12400F lene par ~₹1,800 bach sakte hain.',
    hackEn: 'If pairing with a discrete GPU and you do not need QuickSync, the 12400F saves ~₹1,800.',
  },
  {
    id: 'i5-12400f',
    name: 'Intel Core i5-12400F',
    modelCode: 'BX8071512400F',
    brand: 'Intel',
    socket: 'LGA1700',
    ramType: 'DDR4',
    cores: 6,
    threads: 12,
    tdp: 65,
    hasIgpu: false,
    price: 9900,
    tier: 2,
    specs: ['6 P-Cores / 12 Threads', 'Up to 4.4 GHz Boost', 'Discrete GPU Required', '65W Base TDP'],
    helpsHi: '₹55K–₹75K budget gaming builds mein strong value deta hai taaki GPU pe zyada budget lag sake.',
    helpsEn: 'Strong budget-gaming value that frees up more rupees for a better graphics card.',
    hackHi: 'Local shops mein CPU + motherboard combo par ₹500–₹800 additional margin check karo.',
    hackEn: 'Ask local stores for a CPU + motherboard bundle quote to trim ₹500–₹800.',
  },
  {
    id: 'r5-5600',
    name: 'AMD Ryzen 5 5600',
    modelCode: '100-100000927BOX',
    brand: 'AMD',
    socket: 'AM4',
    ramType: 'DDR4',
    cores: 6,
    threads: 12,
    tdp: 65,
    hasIgpu: false,
    price: 11200,
    tier: 2,
    specs: ['6 Cores / 12 Threads', '32MB L3 Cache', 'PCIe 4.0 Support', '65W Official TDP'],
    helpsHi: '32MB L3 cache competitive titles aur budget 1080p gaming mein consistent frame pacing deta hai.',
    helpsEn: '32MB L3 cache keeps esports and 1080p gaming frame pacing steady on value DDR4 boards.',
    hackHi: '5600X se 5600 non-X lena smarter hai — real-world difference minimal hai par paise bachte hain.',
    hackEn: 'Non-X Ryzen 5 5600 delivers nearly identical real-world performance for less money than 5600X.',
  },
  {
    id: 'r5-7600',
    name: 'AMD Ryzen 5 7600',
    modelCode: '100-100001015BOX',
    brand: 'AMD',
    socket: 'AM5',
    ramType: 'DDR5',
    cores: 6,
    threads: 12,
    tdp: 65,
    hasIgpu: true,
    price: 18400,
    tier: 3,
    specs: ['6 Cores / 12 Threads (Zen 4)', 'Up to 5.1 GHz Boost', 'AM5 DDR5 Platform', '65W Official TDP'],
    helpsHi: 'AM5 platform future CPU upgrade easy rakhta hai aur 65W efficiency ki wajah se cool chalta hai.',
    helpsEn: 'Modern AM5 platform with DDR5 support, cool 65W efficiency, and clean future CPU upgrade path.',
    hackHi: '7600X ki jagah 7600 non-X choose karne se ₹1,500–₹2,000 bachta hai aur thermals cooler rehte hain.',
    hackEn: 'Choosing 7600 over 7600X saves ₹1,500–₹2,000 with lower power draw and similar real-world speed.',
  },
  {
    id: 'i5-14500',
    name: 'Intel Core i5-14500',
    modelCode: 'BX8071514500',
    brand: 'Intel',
    socket: 'LGA1700',
    ramType: 'DDR5',
    cores: 14,
    threads: 20,
    tdp: 65,
    hasIgpu: true,
    price: 22900,
    tier: 4,
    specs: ['14 Cores (6P + 8E) / 20 Threads', 'Up to 5.0 GHz Boost', 'Intel UHD 770 QuickSync', '65W Base / 154W Max Turbo'],
    helpsHi: 'Premiere Pro, Docker containers aur heavy multitasking ke liye 14 cores aur QuickSync bada advantage dete hain.',
    helpsEn: '14 cores plus UHD 770 QuickSync excel in Premiere Pro timelines, Docker builds, and heavy multitasking.',
    hackHi: 'Is CPU ke saath decent dual-tower air cooler zaroor rakho taaki turbo boost stable rahe.',
    hackEn: 'Pair with a capable tower air cooler so sustained multi-core renders stay cool.',
  },
  {
    id: 'r7-7700',
    name: 'AMD Ryzen 7 7700',
    modelCode: '100-100000592BOX',
    brand: 'AMD',
    socket: 'AM5',
    ramType: 'DDR5',
    cores: 8,
    threads: 16,
    tdp: 65,
    hasIgpu: true,
    price: 28200,
    tier: 5,
    specs: ['8 Cores / 16 Threads (Zen 4)', 'Up to 5.3 GHz Boost', 'AM5 DDR5 Platform', '65W Official TDP'],
    helpsHi: '8 high-efficiency cores gaming, editing, streaming aur dev workloads ko bina zyada heat ke handle karte hain.',
    helpsEn: '8 efficient Zen 4 cores balance creator workloads, compilation, and modern gaming cleanly.',
    hackHi: '7700X se kam power draw karta hai aur stock cooler bhi milta hai (tower cooler phir bhi recommended).',
    hackEn: 'Draws less power than 7700X while delivering nearly the same sustained productivity speed.',
  },
  {
    id: 'r7-7800x3d',
    name: 'AMD Ryzen 7 7800X3D',
    modelCode: '100-100000910WOF',
    brand: 'AMD',
    socket: 'AM5',
    ramType: 'DDR5',
    cores: 8,
    threads: 16,
    tdp: 120,
    hasIgpu: true,
    price: 39900,
    tier: 6,
    specs: ['8 Cores / 16 Threads', '96MB 3D V-Cache', 'AM5 DDR5 Platform', '120W Official TDP'],
    helpsHi: '96MB 3D V-Cache high-budget esports aur CPU-heavy games mein 1% low frame stability ko noticeably improve karta hai.',
    helpsEn: '96MB 3D V-Cache improves frame-time consistency in CPU-heavy games at higher budgets.',
    hackHi: 'Scalper price mat dena — agar ₹44K+ mile toh Ryzen 7 7700 ya 9700X value alternative consider karo.',
    hackEn: 'Avoid paying inflated scarcity markups; swap to Ryzen 7 7700 if street prices spike above MRP.',
  },
  {
    id: 'r9-7950x',
    name: 'AMD Ryzen 9 7950X',
    modelCode: '100-100000514WOF',
    brand: 'AMD',
    socket: 'AM5',
    ramType: 'DDR5',
    cores: 16,
    threads: 32,
    tdp: 170,
    hasIgpu: true,
    price: 51500,
    tier: 7,
    specs: ['16 Cores / 32 Threads', 'Up to 5.7 GHz Boost', '64MB L3 Cache', '170W Official TDP'],
    helpsHi: '3D rendering, UE5 shader compilation, VMs aur heavy 4K exports ke liye true workstation multi-core power.',
    helpsEn: 'Full 16-core workstation throughput for UE5 shader builds, VMs, and heavy multi-threaded production.',
    hackHi: 'Iske saath 360mm AIO ya flagship dual-tower cooler + good VRM B650/X670 board zaroori hai.',
    hackEn: 'Requires a strong B650/X670 VRM motherboard and 360mm AIO or flagship dual-tower cooling.',
  },
];

const MOBOS: MoboPart[] = [
  {
    id: 'msi-b450m-pro-vdh',
    name: 'MSI B450M PRO-VDH MAX',
    modelCode: 'B450M-PRO-VDH-MAX',
    brand: 'MSI',
    socket: 'AM4',
    ramType: 'DDR4',
    wifi: false,
    formFactor: 'mATX',
    price: 5900,
    tier: 1,
    specs: ['Socket AM4 · Micro-ATX', '4x DDR4 DIMM Slots', '1x M.2 NVMe Slot', 'VRM Heatsink · Realtek GbE LAN'],
    helpsHi: '4 RAM slots milte hain taaki baad mein RAM upgrade karna easy rahe.',
    helpsEn: '4 DDR4 slots make future RAM expansion straightforward on entry AM4 builds.',
  },
  {
    id: 'msi-b550m-pro-vdh-wifi',
    name: 'MSI B550M PRO-VDH WiFi',
    modelCode: 'B550M-PRO-VDH-WIFI',
    brand: 'MSI',
    socket: 'AM4',
    ramType: 'DDR4',
    wifi: true,
    formFactor: 'mATX',
    price: 9600,
    tier: 2,
    specs: ['Socket AM4 · Micro-ATX', 'PCIe 4.0 x16 + 2x M.2 Slots', 'Built-in WiFi + Bluetooth', '4x DDR4 Slots · BIOS Flashback'],
    helpsHi: 'Built-in WiFi/Bluetooth, PCIe 4.0 aur reliable VRM heatsink — budget AM4 mein balanced pick.',
    helpsEn: 'Built-in WiFi/BT, PCIe 4.0 support, dual M.2 slots, and solid VRM cooling for AM4.',
  },
  {
    id: 'msi-pro-b760m-e-ddr4',
    name: 'MSI PRO B760M-E DDR4',
    modelCode: 'PRO-B760M-E-DDR4',
    brand: 'MSI',
    socket: 'LGA1700',
    ramType: 'DDR4',
    wifi: false,
    formFactor: 'mATX',
    price: 8900,
    tier: 2,
    specs: ['Socket LGA1700 · Micro-ATX', '2x DDR4 DIMM Slots', '1x Gen4 M.2 Slot', 'PCIe 4.0 x16 Steel Armor'],
    helpsHi: 'Core i5-12400/12400F ke liye clean budget LGA1700 board bina H610 limitations ke.',
    helpsEn: 'Clean budget B760 platform for Core i5-12400 class CPUs with PCIe 4.0 support.',
  },
  {
    id: 'msi-b760m-bomber-wifi-ddr4',
    name: 'MSI B760M Bomber WiFi DDR4',
    modelCode: 'B760M-BOMBER-WIFI-DDR4',
    brand: 'MSI',
    socket: 'LGA1700',
    ramType: 'DDR4',
    wifi: true,
    formFactor: 'mATX',
    price: 10900,
    tier: 2,
    specs: ['Socket LGA1700 · Micro-ATX', 'Built-in WiFi 6E + BT 5.3', '2x Gen4 M.2 Slots', 'VRM Heatsink'],
    helpsHi: 'Inbuilt WiFi 6E aur Bluetooth ke saath dongle ka jhanjhat khatam.',
    helpsEn: 'Includes integrated WiFi 6E and Bluetooth 5.3 with dual Gen4 M.2 storage slots.',
  },
  {
    id: 'gigabyte-b760m-ds3h-ax-ddr5',
    name: 'Gigabyte B760M DS3H AX DDR5',
    modelCode: 'B760M-DS3H-AX',
    brand: 'Gigabyte',
    socket: 'LGA1700',
    ramType: 'DDR5',
    wifi: true,
    formFactor: 'mATX',
    price: 14400,
    tier: 3,
    specs: ['Socket LGA1700 · Micro-ATX', '4x DDR5 DIMM Slots', 'Built-in WiFi 6E + 2.5GbE LAN', '2x PCIe 4.0 M.2 Slots'],
    helpsHi: '14th-Gen Intel DDR5 creator/dev builds ke liye 4 RAM slots aur 2.5GbE LAN deta hai.',
    helpsEn: '4 DDR5 slots, WiFi 6E, and 2.5GbE LAN suited for Intel DDR5 productivity builds.',
  },
  {
    id: 'msi-b650m-gaming-wifi',
    name: 'MSI B650M Gaming WiFi',
    modelCode: 'B650M-GAMING-WIFI',
    brand: 'MSI',
    socket: 'AM5',
    ramType: 'DDR5',
    wifi: true,
    formFactor: 'mATX',
    price: 11200,
    tier: 3,
    specs: ['Socket AM5 · Micro-ATX', '2x DDR5 Slots (EXPO Ready)', 'Built-in WiFi 6E + 2.5GbE LAN', '2x PCIe 4.0 M.2 Slots'],
    helpsHi: 'Entry AM5 DDR5 builds ko budget mein rakhne ke liye WiFi 6E aur VRM heatsink ke saath solid pick.',
    helpsEn: 'Keeps entry AM5 DDR5 builds affordable while retaining WiFi 6E, 2.5GbE LAN, and VRM heatsinks.',
  },
  {
    id: 'msi-b650-gaming-plus-wifi',
    name: 'MSI B650 Gaming Plus WiFi',
    modelCode: 'B650-GAMING-PLUS-WIFI',
    brand: 'MSI',
    socket: 'AM5',
    ramType: 'DDR5',
    wifi: true,
    formFactor: 'ATX',
    price: 16800,
    tier: 4,
    specs: ['Socket AM5 · Full ATX', '12+2+1 Phase VRM Heatsink', '4x DDR5 DIMM Slots', 'WiFi 6E + BT 5.3 + 2.5GbE LAN'],
    helpsHi: 'Strong 12+2+1 VRM future Ryzen 7/9 upgrades ko bina thermal throttling ke support karta hai.',
    helpsEn: 'Robust 12+2+1 phase VRM and 4 DDR5 slots support future Ryzen 7/9 CPU upgrades comfortably.',
  },
  {
    id: 'asus-tuf-b650-plus-wifi',
    name: 'ASUS TUF Gaming B650-PLUS WiFi',
    modelCode: 'TUF-GAMING-B650-PLUS-WIFI',
    brand: 'ASUS',
    socket: 'AM5',
    ramType: 'DDR5',
    wifi: true,
    formFactor: 'ATX',
    price: 21500,
    tier: 5,
    specs: ['Socket AM5 · Full ATX', '12+2 Teamed 60A Power Stages', '3x M.2 Slots (1x PCIe 5.0)', 'WiFi 6 + 2.5GbE + USB-C'],
    helpsHi: '3 M.2 slots aur heavy VRM cooling high-end creator aur 16-core workstation builds ke liye built hai.',
    helpsEn: 'Triple M.2 slots (including PCIe 5.0) and heavy VRM heatsinks built for high-power Ryzen CPUs.',
  },
];

const GPUS: GpuPart[] = [
  {
    id: 'igpu-only',
    name: 'Integrated CPU Graphics (No Discrete GPU)',
    modelCode: 'IGPU-ONBOARD',
    brand: 'Integrated',
    vramGb: 0,
    tdp: 0,
    price: 0,
    tier: 0,
    specs: ['Uses CPU Built-in Graphics', 'HDMI / DisplayPort via Motherboard', 'Low Electricity Consumption', 'PCIe x16 Slot Open for Future GPU'],
    helpsHi: 'Office, Tally, coding, trading aur home PCs ke liye discrete GPU ki zaroorat nahi — paisa CPU/SSD pe lagao.',
    helpsEn: 'Ideal for office, Tally, coding, and family PCs; leaves the PCIe x16 slot open for a future GPU.',
    hackHi: 'Dual-channel RAM (2 sticks) lagane se integrated graphics performance noticeably smoother chalti hai.',
    hackEn: 'Always run dual-channel RAM (2 sticks) to give integrated graphics full memory bandwidth.',
  },
  {
    id: 'rx-6600-8gb',
    name: 'ASRock Radeon RX 6600 Challenger D 8GB',
    modelCode: 'RX6600-CLD-8G',
    brand: 'AMD',
    vramGb: 8,
    tdp: 132,
    price: 19500,
    tier: 1,
    specs: ['8GB GDDR6 · 128-bit Bus', 'PCIe 4.0 x8', '132W Official TBP', 'Dual-Fan Cooler'],
    helpsHi: 'Entry 1080p gaming builds ke liye ₹20K ke aaspaas practical value option.',
    helpsEn: 'Practical entry-level 1080p graphics card around ₹20K for budget gaming rigs.',
    hackHi: 'GT 1030 ya RTX 3050 6GB se dur raho — unse kaafi better value RX 6600 deta hai.',
    hackEn: 'Avoid overpriced entry traps like RTX 3050 6GB; RX 6600 delivers much stronger 1080p raster value.',
  },
  {
    id: 'rtx-3060-12gb',
    name: 'ZOTAC Gaming GeForce RTX 3060 Twin Edge 12GB',
    modelCode: 'ZT-A30600E-10M',
    brand: 'NVIDIA',
    vramGb: 12,
    tdp: 170,
    price: 25500,
    tier: 2,
    specs: ['12GB GDDR6 · 192-bit Bus', 'CUDA + OptiX + NVENC', '170W Official TDP', 'Dual-Fan Compact Shroud'],
    helpsHi: '12GB VRAM + CUDA budget AI/ComfyUI, Blender aur video editing learners ke liye entry sweet spot hai.',
    helpsEn: '12GB VRAM with CUDA/NVENC makes this a strong entry point for Blender, Premiere, and local AI.',
    hackHi: '8GB version mat lena — box par clearly "12GB GDDR6" aur 192-bit check zaroor karna.',
    hackEn: 'Verify the box explicitly reads 12GB GDDR6—avoid the slower cut-down 8GB variant.',
  },
  {
    id: 'rtx-4060-8gb',
    name: 'Gigabyte GeForce RTX 4060 Windforce OC 8GB',
    modelCode: 'GV-N4060WF2OC-8GD',
    brand: 'NVIDIA',
    vramGb: 8,
    tdp: 115,
    price: 28900,
    tier: 3,
    specs: ['8GB GDDR6 · DLSS 3 + AV1 Encoder', '115W Low Power Draw', 'Dual-Fan Cooler', '3-Year Brand Warranty'],
    helpsHi: 'Low-wattage 1080p gaming + single-PC AV1/NVENC streaming ke liye efficient card hai.',
    helpsEn: 'Power-efficient 1080p gaming GPU with AV1/NVENC hardware encoding for single-PC streaming.',
    hackHi: '8GB VRAM limit dhyan mein rakho — 1440p heavy AAA textures ke liye 12GB+ card better rahega.',
    hackEn: 'Keep the 8GB VRAM ceiling in mind; step up to 12GB–16GB if targeting 1440p High textures.',
  },
  {
    id: 'rx-7700-xt-12gb',
    name: 'Sapphire Pulse Radeon RX 7700 XT 12GB',
    modelCode: '11335-04-20G',
    brand: 'AMD',
    vramGb: 12,
    tdp: 245,
    price: 39800,
    tier: 4,
    specs: ['12GB GDDR6 · 192-bit Bus', 'FSR + AV1 Hardware Encode', '245W Official TBP', 'Dual-Fan Sapphire Cooling'],
    helpsHi: '12GB VRAM ke saath 1080p High aur 1440p raster gaming ke liye ₹40K bracket mein solid value.',
    helpsEn: '12GB VRAM gives comfortable headroom for 1080p High and 1440p raster gaming around ₹40K.',
    hackHi: 'Pure gaming mein strong hai; agar Blender ya CUDA AI priority hai toh NVIDIA card pick karo.',
    hackEn: 'Great raster value for gaming; switch to NVIDIA if CUDA AI or Blender Cycles is your main workload.',
  },
  {
    id: 'rtx-4060-ti-16gb',
    name: 'MSI GeForce RTX 4060 Ti Ventus 2X Black 16GB',
    modelCode: 'RTX-4060-TI-VENTUS-2X-16G',
    brand: 'NVIDIA',
    vramGb: 16,
    tdp: 165,
    price: 44900,
    tier: 4,
    specs: ['16GB GDDR6 · CUDA + Tensor Cores', 'DLSS 3 + Dual NVENC/AV1', '165W Official TDP', 'Low-Power AI & Creator Card'],
    helpsHi: '16GB NVIDIA VRAM budget local LLMs (quantized 7B–14B), Stable Diffusion/ComfyUI aur Blender ke liye kaafi helpful hai.',
    helpsEn: '16GB NVIDIA VRAM fits quantized local LLMs, ComfyUI workflows, and heavy Blender scenes under ₹46K.',
    hackHi: 'Pure gaming ke liye RX 7800 XT faster raster deta hai; 4060 Ti 16GB tab lo jab CUDA + 16GB VRAM zaroori ho.',
    hackEn: 'Choose this specifically for 16GB CUDA/AI workloads; gamers get better raster value from RX 7800 XT.',
  },
  {
    id: 'rx-7800-xt-16gb',
    name: 'Gigabyte Radeon RX 7800 XT Gaming OC 16GB',
    modelCode: 'GV-R78XTGAMING-OC-16GD',
    brand: 'AMD',
    vramGb: 16,
    tdp: 263,
    price: 48500,
    tier: 5,
    specs: ['16GB GDDR6 · 256-bit Bus', 'Triple-Fan Windforce Cooler', '263W Official TBP', '1440p High-Refresh Raster Class'],
    helpsHi: '16GB VRAM aur 256-bit bus 1440p gaming ke liye ₹50K ke neeche strong price-to-performance deta hai.',
    helpsEn: '16GB VRAM on a 256-bit bus delivers strong 1440p raster gaming value under ₹50K.',
    hackHi: 'Dual 8-pin separate PCIe cables PSU se lagwana — single daisy-chain cable avoid karo.',
    hackEn: 'Use two separate 8-pin PCIe power cables from your PSU rather than a single daisy-chained cable.',
  },
  {
    id: 'rtx-4070-super-12gb',
    name: 'ZOTAC Gaming GeForce RTX 4070 Super Twin Edge 12GB',
    modelCode: 'ZT-D40720E-10M',
    brand: 'NVIDIA',
    vramGb: 12,
    tdp: 220,
    price: 57500,
    tier: 6,
    specs: ['12GB GDDR6X · 192-bit Bus', 'DLSS 3 + Ray Tracing + NVENC', '220W Official TDP', '12VHPWR Connector'],
    helpsHi: '1440p gaming, Ray Tracing, Blender Cycles aur Premiere Pro sab mein balanced efficiency deta hai.',
    helpsEn: 'Well-balanced 1440p gaming, ray tracing, and creator performance at an efficient 220W power draw.',
    hackHi: 'ATX 3.0/3.1 PSU ke native 12VHPWR/12V-2x6 cable se connect karna cleanest aur safest rehta hai.',
    hackEn: 'Connect using a native ATX 3.0/3.1 12VHPWR cable to avoid bulky adapters.',
  },
  {
    id: 'rtx-4070-ti-super-16gb',
    name: 'MSI GeForce RTX 4070 Ti Super Ventus 3X 16GB',
    modelCode: 'RTX-4070-TI-SUPER-16G-V3X',
    brand: 'NVIDIA',
    vramGb: 16,
    tdp: 285,
    price: 79500,
    tier: 7,
    specs: ['16GB GDDR6X · 256-bit Bus', 'Dual NVENC AV1 Encoders', '285W Official TDP', 'Triple-Fan Cooling'],
    helpsHi: '16GB GDDR6X + 256-bit bus 1440p Ultra, 4K DLSS gaming, 3D VFX aur local AI sabke liye reliable sweet spot hai.',
    helpsEn: '16GB GDDR6X on a 256-bit bus handles 1440p high settings, 4K with upscaling, 3D VFX, and local AI.',
    hackHi: 'Verify cabinet GPU length clearance (308mm+) before finalizing a compact case.',
    hackEn: 'Verify cabinet GPU length clearance (308mm+) before buying a compact case.',
  },
  {
    id: 'rtx-4080-super-16gb',
    name: 'ASUS TUF Gaming GeForce RTX 4080 Super 16GB',
    modelCode: 'TUF-RTX4080S-16G-GAMING',
    brand: 'NVIDIA',
    vramGb: 16,
    tdp: 320,
    price: 108000,
    tier: 8,
    specs: ['16GB GDDR6X · 256-bit Bus', '4K Upscaled + Ray Tracing Class', '320W Official TDP', '348mm Triple-Fan Heatsink'],
    helpsHi: 'High-end 4K gaming (with DLSS), heavy Unreal Engine 5 aur professional 3D/AI workloads ke liye flagship class card.',
    helpsEn: 'Flagship-tier GPU suited for 4K gaming with DLSS, demanding ray tracing, and heavy UE5/AI production.',
    hackHi: 'Minimum 850W ATX 3.1 Gold PSU aur full-size mesh cabinet (360mm+ GPU clearance) mandatory rakho.',
    hackEn: 'Pair with an 850W+ ATX 3.1 Gold PSU and a cabinet with at least 360mm GPU clearance.',
  },
  {
    id: 'preowned-rtx-3080-10gb',
    name: 'Pre-Owned GeForce RTX 3080 10GB (Reference Option)',
    modelCode: 'USED-RTX3080-10G',
    brand: 'NVIDIA',
    vramGb: 10,
    tdp: 320,
    price: 33500,
    tier: 5,
    specs: ['10GB GDDR6X · 320-bit Bus', 'Pre-Owned Market Estimate', '320W Official TDP', 'Requires Thorough Stress Testing'],
    helpsHi: 'Tight budget mein strong raster performance mil sakti hai, par sirf tab jab physical inspection aur FurMark/3DMark test khud dekho.',
    helpsEn: 'High raster performance per rupee on the used market, provided you verify thermals and bill history in person.',
    hackHi: 'Bina original GST bill, serial match aur 15-minute FurMark thermal test dekhe used GPU bilkul mat kharido.',
    hackEn: 'Never buy a used GPU without checking original GST invoice, serial match, and a live 15-minute thermal stress test.',
    isPreOwned: true,
    preOwnedWarning:
      'Pre-Owned Risk Warning: Verify physical warranty seal, original GST bill, fan bearings, and hotspot temperatures in person before paying. PC Buddy does not inspect used hardware.',
  },
];

const RAM_KITS: SimplePart[] = [
  {
    id: 'ddr4-16-gskill',
    name: 'G.Skill Ripjaws V 16GB (2x8GB) DDR4-3200 CL16',
    modelCode: 'F4-3200C16D-16GVKB',
    brand: 'G.Skill',
    price: 3400,
    tier: 1,
    wattage: 8,
    ramType: 'DDR4',
    ramGb: 16,
    specs: ['16GB (2x8GB) Dual-Channel Kit', 'DDR4-3200 MHz · CL16', 'XMP 2.0 Profile', 'Low-Profile Heatspreader'],
    helpsHi: 'Dual-channel (2 sticks) single 16GB stick se clearly smoother frame pacing aur multitasking deta hai.',
    helpsEn: 'Dual-channel 2x8GB avoids single-channel bandwidth bottlenecks on DDR4 systems.',
  },
  {
    id: 'ddr4-32-corsair',
    name: 'Corsair Vengeance LPX 32GB (2x16GB) DDR4-3200 CL16',
    modelCode: 'CMK32GX4M2E3200C16',
    brand: 'Corsair',
    price: 6200,
    tier: 2,
    wattage: 10,
    ramType: 'DDR4',
    ramGb: 32,
    specs: ['32GB (2x16GB) Dual-Channel Kit', 'DDR4-3200 MHz · CL16', 'Low-Profile 34mm Height', 'XMP 2.0 Ready'],
    helpsHi: '32GB RAM modern games + browser + Discord/OBS ya Premiere Pro timelines ko smooth rakhta hai.',
    helpsEn: '32GB handles modern games, editing timelines, and heavy browser multitasking without swapping to disk.',
  },
  {
    id: 'ddr4-64-gskill',
    name: 'G.Skill Ripjaws V 64GB (2x32GB) DDR4-3200 CL16',
    modelCode: 'F4-3200C16D-64GVK',
    brand: 'G.Skill',
    price: 12400,
    tier: 3,
    wattage: 14,
    ramType: 'DDR4',
    ramGb: 64,
    specs: ['64GB (2x32GB) Dual-Channel Kit', 'DDR4-3200 MHz · CL16', 'Workstation / VM / 3D Grade'],
    helpsHi: 'Heavy Docker VMs, Blender scenes aur After Effects RAM previews ke liye headroom deta hai.',
    helpsEn: 'Ample capacity for heavy VMs, Docker stacks, Blender scenes, and After Effects previews.',
  },
  {
    id: 'ddr5-16-crucial',
    name: 'Crucial Pro 16GB (2x8GB) DDR5-5600',
    modelCode: 'CP2K8G56C46U5',
    brand: 'Crucial',
    price: 5400,
    tier: 2,
    wattage: 8,
    ramType: 'DDR5',
    ramGb: 16,
    specs: ['16GB (2x8GB) DDR5 Kit', '5600 MT/s · Plug-and-Play', 'AMD EXPO & Intel XMP'],
    helpsHi: 'Tight budget AM5 builds ko ₹1L ke neeche rakhne ke liye clean DDR5 entry kit.',
    helpsEn: 'Clean entry DDR5 kit to keep AM5 builds within tighter budgets.',
  },
  {
    id: 'ddr5-32-gskill',
    name: 'G.Skill Flare X5 32GB (2x16GB) DDR5-6000 CL30',
    modelCode: 'F5-6000J3038F16GX2-FX5',
    brand: 'G.Skill',
    price: 9900,
    tier: 3,
    wattage: 10,
    ramType: 'DDR5',
    ramGb: 32,
    specs: ['32GB (2x16GB) Dual-Channel', 'DDR5-6000 MT/s · Low-Latency CL30', 'AMD EXPO Certified', '33mm Low-Profile Height'],
    helpsHi: 'Ryzen AM5 ke liye DDR5-6000 CL30 optimal memory speed aur latency sweet spot hai.',
    helpsEn: 'DDR5-6000 CL30 is the efficiency and latency sweet spot for AMD AM5 and modern Intel builds.',
  },
  {
    id: 'ddr5-64-corsair',
    name: 'Corsair Vengeance 64GB (2x32GB) DDR5-6000 CL30',
    modelCode: 'CMK64GX5M2B6000Z30',
    brand: 'Corsair',
    price: 19800,
    tier: 4,
    wattage: 14,
    ramType: 'DDR5',
    ramGb: 64,
    specs: ['64GB (2x32GB) Dual-Channel', 'DDR5-6000 MT/s · CL30', 'AMD EXPO & Intel XMP'],
    helpsHi: 'UE5, local AI offloading, 4K editing aur heavy Blender workloads mein RAM bottleneck khatam karta hai.',
    helpsEn: 'Prevents RAM saturation during UE5 builds, 4K timelines, 3D scenes, and local AI model loading.',
  },
  {
    id: 'ddr5-128-corsair',
    name: 'Corsair Vengeance 128GB (4x32GB) DDR5-5600',
    modelCode: 'CMK128GX5M4B5600C40',
    brand: 'Corsair',
    price: 39500,
    tier: 5,
    wattage: 20,
    ramType: 'DDR5',
    ramGb: 128,
    specs: ['128GB (4x32GB) Matched Kit', 'DDR5-5600 MT/s', 'Note: 4-DIMM DDR5 runs at conservative speeds'],
    helpsHi: 'Massive VFX simulations, local LLM CPU-offloading aur enterprise VMs ke liye high capacity.',
    helpsEn: 'Built for heavy VFX sims, multiple VMs, and large local AI datasets.',
  },
];

const PRIMARY_SSDS: SimplePart[] = [
  {
    id: 'wd-sn580-500',
    name: 'Western Digital Blue SN580 500GB Gen4 NVMe',
    modelCode: 'WDS500G3B0E',
    brand: 'Western Digital',
    price: 3600,
    tier: 1,
    wattage: 4,
    specs: ['500GB · PCIe Gen4 x4 NVMe', 'TLC NAND Flash · 300 TBW', 'Up to 4,000 MB/s Sequential Read', '5-Year Limited Warranty'],
    helpsHi: 'TLC NAND ke saath budget office/student builds ko snappy boot aur app loading deta hai.',
    helpsEn: 'Reliable TLC Gen4 NVMe that keeps entry builds responsive without QLC slowdown.',
  },
  {
    id: 'wd-sn770-1tb',
    name: 'Western Digital Black SN770 1TB Gen4 NVMe',
    modelCode: 'WDS100T3X0E',
    brand: 'Western Digital',
    price: 6100,
    tier: 2,
    wattage: 5,
    specs: ['1TB · PCIe Gen4 x4 NVMe', 'TLC NAND · 600 TBW Endurance', 'Up to 5,150 MB/s Read', '5-Year Limited Warranty'],
    helpsHi: '₹6K bracket mein trusted TLC Gen4 SSD — games aur OS dono fast load hote hain.',
    helpsEn: 'Trusted 1TB TLC Gen4 SSD offering strong real-world responsiveness around ₹6K.',
  },
  {
    id: 'kingston-kc3000-2tb',
    name: 'Kingston KC3000 2TB PCIe 4.0 NVMe (DRAM Cache)',
    modelCode: 'SKC3000D/2048G',
    brand: 'Kingston',
    price: 13200,
    tier: 3,
    wattage: 7,
    specs: ['2TB · PCIe Gen4 x4 NVMe', 'Dedicated DRAM Cache + TLC NAND', 'Up to 7,000 MB/s Read · 1,600 TBW', '5-Year Limited Warranty'],
    helpsHi: 'Dedicated DRAM cache aur 1,600 TBW endurance 4K video scratch disks aur bade game libraries ke liye top-class hai.',
    helpsEn: 'Dedicated DRAM cache and 1,600 TBW endurance excel for 4K editing scratch disks and large libraries.',
  },
];

const SECONDARY_STORAGE: SimplePart[] = [
  {
    id: 'sec-none',
    name: 'Not Included (Expand Later via Open M.2 / SATA Port)',
    modelCode: 'OPTIONAL-EXPANSION',
    brand: 'Optional',
    price: 0,
    tier: 0,
    wattage: 0,
    specs: ['100% Budget Focused on Primary Parts', 'Add 2nd NVMe or HDD Anytime Later'],
    helpsHi: 'Abhi extra storage pe paisa kharch karne ki zaroorat nahi — baad mein 5 minute mein add ho jata hai.',
    helpsEn: 'Keeps budget focused on core performance today; add a second SSD or HDD anytime later.',
  },
  {
    id: 'wd-blue-2tb-hdd',
    name: 'Western Digital Blue 2TB 7200RPM SATA HDD',
    modelCode: 'WD20EZBX',
    brand: 'Western Digital',
    price: 5400,
    tier: 1,
    wattage: 7,
    specs: ['2TB · 3.5" SATA 6Gb/s', '7200 RPM · 256MB Cache', 'Bulk Media / RAW / Archive Storage'],
    helpsHi: 'Photos, video footage aur backups store karne ke liye economical bulk archive drive.',
    helpsEn: 'Cost-effective bulk storage for raw video footage, photo archives, and backups.',
  },
  {
    id: 'seagate-ironwolf-4tb',
    name: 'Seagate IronWolf 4TB NAS SATA HDD',
    modelCode: 'ST4000VN006',
    brand: 'Seagate',
    price: 10200,
    tier: 2,
    wattage: 8,
    specs: ['4TB · CMR NAS-Grade Drive', '24x7 Workload Rated (180 TB/yr)', '3-Year Warranty'],
    helpsHi: 'Home NAS/Plex server aur 24x7 uptime ke liye CMR IronWolf normal desktop HDD se zyada reliable hai.',
    helpsEn: 'CMR NAS-grade reliability engineered for 24x7 Plex/Jellyfin media servers.',
  },
  {
    id: 'crucial-p3plus-2tb',
    name: 'Crucial P3 Plus 2TB PCIe 4.0 Secondary NVMe',
    modelCode: 'CT2000P3PSSD8',
    brand: 'Crucial',
    price: 10800,
    tier: 3,
    wattage: 5,
    specs: ['2TB · PCIe Gen4 NVMe M.2', 'Up to 5,000 MB/s Read', 'Great Secondary Game / Project Drive'],
    helpsHi: 'Bade games aur media projects ke liye quiet, cable-free secondary NVMe storage.',
    helpsEn: 'Fast, cable-free secondary M.2 drive for expanding game or project libraries.',
  },
];

const PSUS: SimplePart[] = [
  {
    id: 'cooler-master-mwe450',
    name: 'Cooler Master MWE 450 V2 80+ Bronze',
    modelCode: 'MPE-4501-ACABW-IN',
    brand: 'Cooler Master',
    price: 3200,
    tier: 1,
    wattage: 0,
    psuWatts: 450,
    psuTier: 'Tier-C Verified Entry',
    specs: ['450W Continuous Output', '80+ Bronze Efficiency', 'DC-to-DC Topology · Flat Black Cables', '5-Year Warranty'],
    helpsHi: 'Integrated-graphics aur entry builds mein cheap unbranded PSU se bachaata hai.',
    helpsEn: 'Safe DC-to-DC entry PSU that protects budget builds from unrated generic power supplies.',
  },
  {
    id: 'msi-mag-a650bn',
    name: 'MSI MAG A650BN 650W 80+ Bronze',
    modelCode: 'MAG-A650BN',
    brand: 'MSI',
    price: 4500,
    tier: 2,
    wattage: 0,
    psuWatts: 650,
    psuTier: 'Tier-C Trusted Mid-Range',
    specs: ['650W Continuous Output', '80+ Bronze · DC-to-DC Circuit', 'OVP / OCP / OPP / SCP Protections', '5-Year Warranty'],
    helpsHi: '₹60K–₹1.1L mid-range builds ke liye India mein sabse reliable value Bronze PSU options mein se ek.',
    helpsEn: 'Dependable 650W DC-to-DC power supply with full protection suite for mid-range GPU rigs.',
  },
  {
    id: 'deepcool-pm750d',
    name: 'DeepCool PM750D 750W 80+ Gold',
    modelCode: 'R-PM750D-FA0B-UK',
    brand: 'DeepCool',
    price: 6800,
    tier: 3,
    wattage: 0,
    psuWatts: 750,
    psuTier: 'Tier-B 80+ Gold',
    specs: ['750W Continuous Output', '80+ Gold High Efficiency', 'Dual EPS + PCIe Power Rails', '5-Year Warranty'],
    helpsHi: 'RX 7800 XT / RTX 4070 Super class builds ko solid efficiency aur voltage stability deta hai.',
    helpsEn: '80+ Gold efficiency and 750W headroom suited for RX 7800 XT and RTX 4070 Super class systems.',
  },
  {
    id: 'msi-mag-a850gl',
    name: 'MSI MAG A850GL PCIE5 850W 80+ Gold (ATX 3.0)',
    modelCode: 'MAG-A850GL-PCIE5',
    brand: 'MSI',
    price: 9600,
    tier: 4,
    wattage: 0,
    psuWatts: 850,
    psuTier: 'Tier-A ATX 3.0 Gold',
    specs: ['850W Full Modular · ATX 3.0', 'Native 12VHPWR 600W Cable', '80+ Gold · High-Temp Capacitors', '7-Year Warranty'],
    helpsHi: 'RTX 4070 Ti Super / 4080 Super ke liye native 12VHPWR cable aur high-spike ATX 3.0 protection deta hai.',
    helpsEn: 'Full modular ATX 3.0 Gold unit with native 12VHPWR cable built for flagship GPU transients.',
  },
];

const CABINETS: SimplePart[] = [
  {
    id: 'deepcool-matrexx-40',
    name: 'DeepCool Matrexx 40 3FS Micro-ATX Mesh',
    modelCode: 'DP-MATX-MATREXX40-3FS',
    brand: 'DeepCool',
    price: 3600,
    tier: 1,
    wattage: 0,
    specs: ['Micro-ATX / Mini-ITX Support', 'Full Mesh Front Panel', '3x Pre-Installed Fans', 'Max GPU Clearance: 320mm'],
    helpsHi: 'Compact footprint aur full front mesh Indian summers mein bhi airflow healthy rakhta hai.',
    helpsEn: 'Compact mesh-front mATX chassis with 3 pre-installed fans and 320mm GPU clearance.',
  },
  {
    id: 'msi-mag-forge-120a',
    name: 'MSI MAG Forge 120A Airflow Mid-Tower',
    modelCode: 'MAG-FORGE-120A-AIRFLOW',
    brand: 'MSI',
    price: 3900,
    tier: 2,
    wattage: 0,
    specs: ['ATX / mATX / ITX Support', 'Mesh Front · 6x Auto-RGB Fans', 'Max GPU Clearance: 330mm', 'Tempered Glass Side Panel'],
    helpsHi: '₹4K ke neeche mesh front aur pre-installed fans milne se alag case fans par kharch bachta hai.',
    helpsEn: 'High-airflow mesh mid-tower with pre-installed fans and 330mm GPU clearance under ₹4K.',
  },
  {
    id: 'corsair-4000d-airflow',
    name: 'Corsair 4000D Airflow Mid-Tower (Black)',
    modelCode: 'CC-9011200-WW',
    brand: 'Corsair',
    price: 6800,
    tier: 3,
    wattage: 0,
    specs: ['ATX / mATX / ITX Support', 'Perforated Steel Front Panel', 'Max GPU Clearance: 360mm', 'Easy Cable Routing + Dust Filters'],
    helpsHi: 'Clean stealth design, removable dust filters (Indian dust ke liye must!) aur 360mm GPU clearance.',
    helpsEn: 'Minimalist high-airflow chassis with removable dust filters and generous 360mm GPU clearance.',
  },
  {
    id: 'lianli-lancool-216-white',
    name: 'Lian Li Lancool 216 Mesh Mid-Tower (White)',
    modelCode: 'LANCOOL-216RW',
    brand: 'Lian Li',
    price: 8900,
    tier: 4,
    wattage: 0,
    specs: ['E-ATX / ATX / mATX Support', '2x 160mm Front + 1x 140mm Rear Fans', 'Max GPU Clearance: 392mm', '360mm Top Radiator Support'],
    helpsHi: '160mm front fans kam RPM par zyada hawa dete hain — silent aur cool thermals dono milte hain.',
    helpsEn: 'Dual 160mm front fans deliver strong airflow at lower noise with 392mm GPU clearance.',
  },
];

const COOLERS: SimplePart[] = [
  {
    id: 'stock-cooler',
    name: 'Included Brand Stock CPU Cooler (In-Box)',
    modelCode: 'OEM-BOX-COOLER',
    brand: 'AMD / Intel',
    price: 0,
    tier: 1,
    wattage: 4,
    specs: ['Included with 65W Boxed CPU', 'Pre-Applied Thermal Paste', 'Zero Extra Cost on Entry Builds'],
    helpsHi: '65W office/budget CPUs ke liye stock cooler theek kaam karta hai — baad mein ₹1,900 mein tower cooler upgrade kar sakte ho.',
    helpsEn: 'Adequate for 65W entry/office CPUs; saves budget for core performance parts.',
  },
  {
    id: 'deepcool-ag400',
    name: 'DeepCool AG400 120mm Tower Air Cooler',
    modelCode: 'R-AG400-BKNNMN-G-1',
    brand: 'DeepCool',
    price: 1950,
    tier: 2,
    wattage: 5,
    specs: ['4x Direct-Touch Copper Heatpipes', '120mm PWM Fan · 220W Rated Dissipation', 'Height: 150mm (Fits Most Cases)'],
    helpsHi: 'Indian summer heat (35°C–42°C ambient) mein stock cooler ke muqable CPU temps kaafi neeche rakhta hai.',
    helpsEn: 'Noticeably quieter and cooler than stock coolers during warm Indian ambient temperatures.',
  },
  {
    id: 'deepcool-ak620',
    name: 'DeepCool AK620 Dual-Tower Air Cooler',
    modelCode: 'R-AK620-BKNNMT-G',
    brand: 'DeepCool',
    price: 5600,
    tier: 3,
    wattage: 8,
    specs: ['Dual-Tower · 6x Copper Heatpipes', '2x 120mm FDB Silent PWM Fans', '260W Rated Dissipation · Zero Pump Failure Risk'],
    helpsHi: 'Liquid cooler jaisi cooling performance deta hai bina pump failure ya leak tension ke — ultra-silent aur durable.',
    helpsEn: 'High-capacity dual-tower air cooling with quiet FDB fans and zero liquid-pump maintenance.',
  },
  {
    id: 'arctic-lf3-360',
    name: 'Arctic Liquid Freezer III 360 AIO Cooler',
    modelCode: 'ACFRE00136A',
    brand: 'Arctic',
    price: 9800,
    tier: 4,
    wattage: 14,
    specs: ['360mm Thick Radiator · 3x 120mm PWM Fans', 'Integrated VRM Cooling Fan', '6-Year Manufacturer Warranty'],
    helpsHi: '16-core workstation CPUs (Ryzen 9 / heavy rendering) ke sustained full-load temps control mein rakhta hai.',
    helpsEn: 'Handles sustained heavy all-core rendering loads on 16-core CPUs with integrated VRM airflow.',
  },
];

function buildRetailers(onlineBest: number, offlineLow: number, offlineHigh: number): RetailerPrice[] {
  if (onlineBest <= 0) return [];
  const stepA = Math.round(onlineBest * 1.015 / 50) * 50;
  const stepB = Math.round(onlineBest * 1.028 / 50) * 50;
  const stepC = Math.round(onlineBest * 1.045 / 50) * 50;
  return [
    {
      store: 'MDComputers / Vedant / PrimeABGB (Online Ref.)',
      priceInr: onlineBest,
      type: 'online',
      statusLabel: 'Sample Reference — Verify Live',
    },
    {
      store: 'EliteHubs / Clarion / Vishal (Online Ref.)',
      priceInr: stepA,
      type: 'online',
      statusLabel: 'Sample Reference — Verify Live',
    },
    {
      store: 'Amazon India / Flipkart (Online Ref.)',
      priceInr: stepC,
      type: 'online',
      statusLabel: 'Sample Reference — Verify Live',
    },
    {
      store: `Estimated Local Offline Range (Incl. 18% GST — Verify in Your City)`,
      priceInr: Math.round((offlineLow + offlineHigh) / 2),
      type: 'offline_estimate',
      statusLabel: `Approx. ${formatINR(offlineLow)}–${formatINR(offlineHigh)}`,
    },
  ];
}

function calcOfflineRange(onlinePrice: number): { low: number; high: number } {
  if (onlinePrice <= 0) return { low: 0, high: 0 };
  const low = Math.round((onlinePrice * 0.945) / 50) * 50;
  const high = Math.round((onlinePrice * 0.985) / 50) * 50;
  return { low, high };
}

function buildRealisticAssessment(
  useCaseId: string,
  gpu: GpuPart,
  cpu: CpuPart,
  ramGb: number,
  budgetInr: number
): RealisticAssessment {
  const canDoHi: string[] = [];
  const canDoEn: string[] = [];
  const strugglesHi: string[] = [];
  const strugglesEn: string[] = [];

  if (gpu.tier === 0) {
    canDoHi.push('Office apps (Tally, Excel, Word), browser multitasking, coding IDEs aur 4K video playback smoothly chalega.');
    canDoEn.push('Office apps (Tally, Excel), heavy browser tabs, coding IDEs, and 4K media playback run smoothly.');
    canDoHi.push('Light esports ya purane casual titles 720p/1080p Low settings pe chal sakte hain.');
    canDoEn.push('Older or lightweight casual games may run at 720p–1080p Low settings.');
    strugglesHi.push('Modern AAA 3D games, GPU-accelerated Blender Cycles aur local AI/Stable Diffusion is par nahi chalenge (discrete GPU nahi hai).');
    strugglesEn.push('Not suited for modern AAA 3D gaming, GPU Blender Cycles, or local AI without adding a discrete GPU later.');
  } else if (gpu.vramGb <= 8) {
    canDoHi.push('1080p Medium–High settings par modern games aur esports titles comfortably chalenge.');
    canDoEn.push('Modern titles at 1080p Medium–High and competitive esports games run comfortably.');
    if (gpu.brand === 'NVIDIA') {
      canDoHi.push('1080p video editing, OBS NVENC/AV1 streaming aur light 3D work cleanly handle hoga.');
      canDoEn.push('Handles 1080p video timelines, OBS NVENC/AV1 streaming, and light 3D work well.');
    }
    strugglesHi.push('8GB VRAM ki wajah se 1440p Ultra textures, heavy Ray Tracing aur 4K gaming mein VRAM limit aa jayegi — 4K Ultra ka jhooth main nahi bolunga.');
    strugglesEn.push('8GB VRAM limits 1440p Ultra textures, heavy ray tracing, and native 4K gaming—expect to dial textures down in newer AAA titles.');
  } else if (gpu.vramGb <= 12) {
    canDoHi.push('1080p High–Ultra aur 1440p Medium–High settings par modern AAA games smoothly chalne chahiye.');
    canDoEn.push('Comfortable for 1080p High–Ultra and 1440p Medium–High across most modern titles.');
    if (gpu.brand === 'NVIDIA') {
      canDoHi.push('12GB CUDA VRAM ke saath 4K editing timelines, Blender Cycles aur quantized 7B–8B local LLMs chal jayenge.');
      canDoEn.push('12GB CUDA VRAM handles 4K editing, Blender Cycles, and quantized 7B–8B local LLMs well.');
    }
    strugglesHi.push('Native 4K Ultra + Path Tracing ya bade 14B+ unquantized AI models mein 12GB VRAM tight padega (upscaling/quantization chahiye hoga).');
    strugglesEn.push('Native 4K Ultra with heavy ray tracing or large 14B+ AI models will hit the 12GB VRAM ceiling without upscaling/quantization.');
  } else {
    canDoHi.push('16GB VRAM ke saath 1440p High–Ultra gaming aur 4K gaming (DLSS/FSR upscaling ke saath) strong headroom milega.');
    canDoEn.push('16GB VRAM provides strong headroom for 1440p High–Ultra and 4K gaming using DLSS/FSR upscaling.');
    if (gpu.brand === 'NVIDIA') {
      canDoHi.push('Heavy Blender Cycles, DaVinci Resolve 4K effects aur quantized 14B–24B local AI workflows cleanly handle honge.');
      canDoEn.push('Strong for heavy Blender Cycles, 4K Resolve color/effects, and quantized local AI workflows.');
    }
    strugglesHi.push('Extreme Path Tracing bina upscaling ke ya 70B+ local LLMs consumer 16GB GPU ki limit se bahar hote hain.');
    strugglesEn.push('Full native 4K path tracing without upscaling or 70B+ local LLMs exceed single 16GB consumer GPU limits.');
  }

  if (ramGb <= 16) {
    strugglesHi.push('16GB RAM daily work/gaming ke liye theek hai, par heavy Docker, 4K After Effects ya UE5 mein 32GB upgrade helpful rahega.');
    strugglesEn.push('16GB RAM is fine for everyday gaming/office, but heavy Docker, 4K After Effects, or UE5 benefit from 32GB.');
  }

  if (useCaseId === '4k_raytracing' && budgetInr < 140000) {
    strugglesHi.unshift(
      'Sach bolun toh is budget mein 4K Ray Tracing unrealistic hai — ye rig 1080p/1440p ke liye balanced hai; true 4K RT ke liye ₹1.4L+ tower budget chahiye.'
    );
    strugglesEn.unshift(
      'Honestly, comfortable 4K Ray Tracing is unrealistic at this budget—this build targets 1080p/1440p; plan ₹1.4L+ for 4K RT.'
    );
  }

  const tierLabel =
    gpu.tier === 0
      ? 'Integrated Productivity & Everyday Class'
      : gpu.vramGb <= 8
      ? '1080p Balanced Gaming / Creator Class'
      : gpu.vramGb <= 12
      ? '1080p High / 1440p Capable Class'
      : '1440p High / 4K Upscaled & Heavy Creator Class';

  return {
    tierLabel,
    canDoHinglish: canDoHi,
    canDoEnglish: canDoEn,
    strugglesWithHinglish: strugglesHi,
    strugglesWithEnglish: strugglesEn,
    honestSummaryHinglish:
      gpu.tier === 0
        ? `Ye ${cpu.name} + ${ramGb}GB RAM setup daily office, coding aur study ke liye clean aur reliable hai — gaming GPU bina add kiye heavy 3D games ki ummeed mat rakhna.`
        : `Ye ${cpu.name} + ${gpu.name} (${gpu.vramGb}GB VRAM) setup ${tierLabel} ke hisab se balanced hai. Actual performance game optimization, drivers aur ambient temps par depend karti hai.`,
    honestSummaryEnglish:
      gpu.tier === 0
        ? `This ${cpu.name} + ${ramGb}GB RAM configuration is built for reliable everyday productivity—do not expect modern 3D gaming until a discrete GPU is added.`
        : `This ${cpu.name} + ${gpu.name} (${gpu.vramGb}GB VRAM) rig fits the ${tierLabel}. Actual performance varies by software version, settings, and cooling.`,
    mandatoryDisclaimer: MANDATORY_BUILD_DISCLAIMER,
  };
}

export function getCatalogPriceSeedList(): Array<{
  partId: string;
  slotKey: ComponentSlotKey;
  partName: string;
  modelCode: string;
  brand: string;
  onlineBestPrice: number;
  offlineLowPrice: number;
  offlineHighPrice: number;
}> {
  const rows: Array<{
    partId: string;
    slotKey: ComponentSlotKey;
    partName: string;
    modelCode: string;
    brand: string;
    onlineBestPrice: number;
    offlineLowPrice: number;
    offlineHighPrice: number;
  }> = [];
  const pushList = (
    list: Array<{ id: string; name: string; modelCode: string; brand: string; price: number }>,
    slotKey: ComponentSlotKey
  ) => {
    for (const p of list) {
      if (p.price <= 0) continue;
      const off = calcOfflineRange(p.price);
      rows.push({
        partId: p.id,
        slotKey,
        partName: p.name,
        modelCode: p.modelCode,
        brand: p.brand,
        onlineBestPrice: p.price,
        offlineLowPrice: off.low,
        offlineHighPrice: off.high,
      });
    }
  };
  pushList(CPUS, 'cpu');
  pushList(MOBOS, 'motherboard');
  pushList(GPUS, 'gpu');
  pushList(RAM_KITS, 'ram');
  pushList(PRIMARY_SSDS, 'primarySsd');
  pushList(PSUS, 'psu');
  pushList(CABINETS, 'cabinet');
  pushList(COOLERS, 'cooler');
  return rows;
}

export function generateOptimizedBuild(
  prefs: BuildPreferences,
  userLocationLabel?: string,
  swappedParts?: Partial<Record<ComponentSlotKey, string>>,
  cachedPriceMap?: Record<string, number>
): GeneratedBuild {
  const activeUseCaseIds =
    Array.isArray(prefs.useCaseIds) && prefs.useCaseIds.length > 0
      ? prefs.useCaseIds
      : [prefs.useCaseId || 'aaa_gaming'];
  const selectedUseCases = activeUseCaseIds
    .map((id) => USE_CASE_PROFILES.find((u) => u.id === id))
    .filter((u): u is NonNullable<typeof u> => Boolean(u));
  const primaryUseCase = selectedUseCases[0] || USE_CASE_PROFILES[1];
  const blendedGpuWeight =
    selectedUseCases.length > 1
      ? Math.max(...selectedUseCases.map((u) => u.gpuWeight))
      : primaryUseCase.gpuWeight;
  const blendedCpuWeight =
    selectedUseCases.length > 1
      ? Math.max(...selectedUseCases.map((u) => u.cpuWeight))
      : primaryUseCase.cpuWeight;
  const blendedPrefersNvidia = selectedUseCases.some((u) => u.prefersNvidia);
  const useCase = {
    ...primaryUseCase,
    gpuWeight: blendedGpuWeight,
    cpuWeight: blendedCpuWeight,
    prefersNvidia: blendedPrefersNvidia,
  };

  const priceOf = (partId: string, basePrice: number): number => {
    if (basePrice <= 0) return 0;
    const override = cachedPriceMap?.[partId];
    return typeof override === 'number' && Number.isFinite(override) && override > 0 ? Math.round(override) : basePrice;
  };

  const ownedSet = new Set<ComponentSlotKey>(prefs.alreadyOwnedSlots || []);
  const swaps = swappedParts || {};

  // Compute extras budget first so the Tower fits cleanly inside total budget!
  let monitorCost = 0;
  let monitorName = '';
  let peripheralsCost = 0;
  let upsCost = 0;
  let osCost = 0;

  if (!ownedSet.has('peripherals')) {
    if (prefs.includeMonitor) {
      if (prefs.budgetInr >= 145000) {
        monitorCost = 18500;
        monitorName = 'LG UltraGear 27GS75Q 27" 1440p IPS 180Hz';
      } else if (prefs.budgetInr >= 75000) {
        monitorCost = 11500;
        monitorName = 'MSI G244F E2 24" 1080p IPS 180Hz';
      } else {
        monitorCost = 8200;
        monitorName = 'Acer EK240Y 24" 1080p IPS 100Hz';
      }
    }
    if (prefs.includePeripherals) {
      peripheralsCost = prefs.budgetInr >= 110000 ? 4800 : 2400;
    }
    if (prefs.includeUps) {
      upsCost = prefs.budgetInr >= 120000 ? 6400 : 4200;
    }
    if (prefs.osChoice === 'win11_licensed') {
      osCost = 9900;
    }
  }

  const extrasSubtotal = monitorCost + peripheralsCost + upsCost + osCost;
  // Allocate remaining budget to tower; if user owns parts, effective budget stretches further!
  const savingsFactor = 0.88 + (prefs.performanceVsSavings / 100) * 0.14; // 0.88x (max savings) to 1.02x (max perf)
  const ownedBoost = ownedSet.size > 0 ? ownedSet.size * 5500 : 0;
  const effectiveTowerBudget = Math.max(20000, Math.round((prefs.budgetInr - extrasSubtotal) * savingsFactor) + ownedBoost);

  const needsDiscreteGpu = useCase.gpuWeight >= 0.12 && effectiveTowerBudget >= 42000;

  // 1. Choose GPU (or override via user swap)
  let gpuPool = GPUS.filter((g) => {
    if (!needsDiscreteGpu) return g.id === 'igpu-only';
    if (g.id === 'igpu-only') return false;
    if (g.isPreOwned && !prefs.allowPreOwnedGpu) return false;
    if (prefs.gpuBrand === 'nvidia' && g.brand !== 'NVIDIA') return false;
    if (prefs.gpuBrand === 'amd' && g.brand !== 'AMD') return false;
    if (useCase.prefersNvidia && prefs.gpuBrand === 'best_value' && effectiveTowerBudget >= 68000 && g.brand !== 'NVIDIA') {
      return false;
    }
    return true;
  });
  if (gpuPool.length === 0) {
    gpuPool = needsDiscreteGpu ? GPUS.filter((g) => g.tier > 0 && !g.isPreOwned) : [GPUS[0]];
  }

  const targetGpuSpend = needsDiscreteGpu ? effectiveTowerBudget * Math.min(0.5, Math.max(0.28, useCase.gpuWeight + 0.04)) : 0;
  let selectedGpu =
    (swaps.gpu ? GPUS.find((g) => g.id === swaps.gpu) : undefined) ||
    gpuPool.reduce((best, cand) =>
      Math.abs(cand.price - targetGpuSpend) < Math.abs(best.price - targetGpuSpend) ? cand : best
    );

  // If GPU itself exceeds 55% of tower budget (except ultra-low), step down one tier for balance
  if (!swaps.gpu && needsDiscreteGpu && selectedGpu.price > effectiveTowerBudget * 0.56) {
    const cheaper = gpuPool.filter((g) => g.price <= effectiveTowerBudget * 0.54).sort((a, b) => b.price - a.price)[0];
    if (cheaper) selectedGpu = cheaper;
  }

  // 2. Choose CPU
  const preferAm5 = prefs.futureUpgradability && effectiveTowerBudget >= 68000 && prefs.cpuBrand !== 'intel';
  let cpuPool = CPUS.filter((c) => {
    if (!needsDiscreteGpu && !c.hasIgpu) return false;
    if (prefs.cpuBrand === 'amd' && c.brand !== 'AMD') return false;
    if (prefs.cpuBrand === 'intel' && c.brand !== 'Intel') return false;
    if (preferAm5 && c.socket !== 'AM5') return false;
    return true;
  });
  if (cpuPool.length === 0) {
    cpuPool = CPUS.filter((c) => (needsDiscreteGpu ? true : c.hasIgpu));
  }

  const remainingAfterGpu = Math.max(15000, effectiveTowerBudget - (ownedSet.has('gpu') ? 0 : selectedGpu.price));
  const targetCpuSpend = Math.min(remainingAfterGpu * 0.36, effectiveTowerBudget * Math.max(0.18, useCase.cpuWeight));
  let selectedCpu =
    (swaps.cpu ? CPUS.find((c) => c.id === swaps.cpu) : undefined) ||
    cpuPool.reduce((best, cand) =>
      Math.abs(cand.price - targetCpuSpend) < Math.abs(best.price - targetCpuSpend) ? cand : best
    );

  // 3. Choose Motherboard matching CPU socket + RAM type
  const compatMobos = MOBOS.filter((m) => m.socket === selectedCpu.socket && m.ramType === selectedCpu.ramType);
  let moboPool = compatMobos.filter((m) => (prefs.wifiBluetooth ? m.wifi : true));
  if (moboPool.length === 0) moboPool = compatMobos;
  if (moboPool.length === 0) moboPool = [MOBOS[0]];

  const targetMoboSpend = Math.min(22000, Math.max(6000, effectiveTowerBudget * 0.14));
  const selectedMobo =
    (swaps.motherboard ? compatMobos.find((m) => m.id === swaps.motherboard) : undefined) ||
    moboPool.reduce((best, cand) =>
      Math.abs(cand.price - targetMoboSpend) < Math.abs(best.price - targetMoboSpend) ? cand : best
    );

  // 4. Choose RAM matching motherboard ramType
  const compatRam = RAM_KITS.filter((r) => r.ramType === selectedMobo.ramType);
  const desiredRamGb =
    effectiveTowerBudget < 48000 && prefs.ramCapacityGb > 16
      ? 16
      : prefs.ramCapacityGb;
  const selectedRam =
    (swaps.ram ? compatRam.find((r) => r.id === swaps.ram) : undefined) ||
    compatRam.find((r) => r.ramGb === desiredRamGb) ||
    compatRam.reduce((best, cand) =>
      Math.abs((cand.ramGb || 16) - desiredRamGb) < Math.abs((best.ramGb || 16) - desiredRamGb) ? cand : best
    );

  // 5. Primary SSD
  const targetSsdTier = effectiveTowerBudget >= 135000 || prefs.storagePriority === 'fast_nvme' && effectiveTowerBudget >= 115000 ? 3 : effectiveTowerBudget >= 42000 ? 2 : 1;
  const selectedPrimarySsd =
    (swaps.primarySsd ? PRIMARY_SSDS.find((s) => s.id === swaps.primarySsd) : undefined) ||
    PRIMARY_SSDS.find((s) => s.tier === targetSsdTier) ||
    PRIMARY_SSDS[1];

  // 6. Secondary Storage
  const defaultSecId =
    useCase.id === 'home_media_nas'
      ? 'seagate-ironwolf-4tb'
      : prefs.storagePriority === 'bulk_hdd_ssd' && effectiveTowerBudget >= 55000
      ? 'wd-blue-2tb-hdd'
      : effectiveTowerBudget >= 210000
      ? 'crucial-p3plus-2tb'
      : 'sec-none';
  const selectedSecondary =
    (swaps.secondaryStorage ? SECONDARY_STORAGE.find((s) => s.id === swaps.secondaryStorage) : undefined) ||
    SECONDARY_STORAGE.find((s) => s.id === defaultSecId) ||
    SECONDARY_STORAGE[0];

  // 7. Estimated System Peak Wattage -> Safe PSU Selection
  const estimatedPeakDraw =
    selectedCpu.tdp +
    selectedGpu.tdp +
    (selectedRam.wattage || 10) +
    (selectedPrimarySsd.wattage || 5) +
    (selectedSecondary.wattage || 0) +
    45; // motherboard, fans, USB overhead
  const recommendedPsuWatts =
    estimatedPeakDraw <= 240 ? 450 : estimatedPeakDraw <= 380 ? 650 : estimatedPeakDraw <= 480 ? 750 : 850;

  const compatPsus = PSUS.filter((p) => (p.psuWatts || 450) >= recommendedPsuWatts);
  const selectedPsu =
    (swaps.psu ? PSUS.find((p) => p.id === swaps.psu) : undefined) ||
    compatPsus[0] ||
    PSUS[PSUS.length - 1];

  // 8. Cabinet
  const defaultCabId =
    prefs.aesthetic === 'all_white' && effectiveTowerBudget >= 80000
      ? 'lianli-lancool-216-white'
      : prefs.cabinetSize === 'micro_atx' && selectedMobo.formFactor === 'mATX'
      ? 'deepcool-matrexx-40'
      : effectiveTowerBudget >= 110000
      ? 'corsair-4000d-airflow'
      : 'msi-mag-forge-120a';
  const selectedCabinet =
    (swaps.cabinet ? CABINETS.find((c) => c.id === swaps.cabinet) : undefined) ||
    CABINETS.find((c) => c.id === defaultCabId) ||
    CABINETS[1];

  // 9. CPU Cooler
  const defaultCoolerId =
    selectedCpu.tdp >= 170
      ? 'arctic-lf3-360'
      : selectedCpu.tdp >= 120 || prefs.noisePreference === 'ultra_silent'
      ? 'deepcool-ak620'
      : effectiveTowerBudget >= 52000 || !selectedCpu.hasIgpu
      ? 'deepcool-ag400'
      : 'stock-cooler';
  const selectedCooler =
    (swaps.cooler ? COOLERS.find((c) => c.id === swaps.cooler) : undefined) ||
    COOLERS.find((c) => c.id === defaultCoolerId) ||
    COOLERS[1];

  // 10. Peripherals / Monitor / UPS / OS bundle slot
  const extrasSpecs: string[] = [];
  if (monitorCost > 0) extrasSpecs.push(`Monitor: ${monitorName} (${formatINR(monitorCost)})`);
  if (peripheralsCost > 0) extrasSpecs.push(`Keyboard + Mouse + Headset Bundle (${formatINR(peripheralsCost)})`);
  if (upsCost > 0) extrasSpecs.push(`APC / CyberPower 1100VA Line-Interactive UPS (${formatINR(upsCost)})`);
  if (osCost > 0) extrasSpecs.push(`Windows 11 Home Genuine Retail Key (${formatINR(osCost)})`);
  if (extrasSpecs.length === 0) {
    extrasSpecs.push('No extra monitor/UPS/OS added — 100% budget stays on the PC Tower');
    extrasSpecs.push('Official Windows 11 Installation Media (Free Trial Mode)');
  }

  const peripheralsName =
    extrasSubtotal > 0
      ? [
          monitorCost > 0 ? monitorName : null,
          peripheralsCost > 0 ? 'KB + Mouse Combo' : null,
          upsCost > 0 ? '1100VA UPS' : null,
          osCost > 0 ? 'Windows 11 Retail' : null,
        ]
          .filter(Boolean)
          .join(' + ')
      : 'Tower-Only Build (Windows 11 Official Trial Media)';

  // Helper to construct SelectedComponent with accurate specs + verified alternatives
  const toAlt = (p: {
    id: string;
    name: string;
    modelCode: string;
    brand: string;
    price: number;
    specs: string[];
    tdp?: number;
    wattage?: number;
    psuTier?: string;
    socket?: string;
    ramType?: 'DDR4' | 'DDR5';
    vramGb?: number;
  }, note: string): ComponentAlternative => {
    const resolvedPrice = priceOf(p.id, p.price);
    const off = calcOfflineRange(resolvedPrice);
    return {
      id: p.id,
      name: p.name,
      modelCode: p.modelCode,
      brand: p.brand,
      specs: p.specs,
      wattage: p.tdp ?? p.wattage ?? 0,
      onlineBestPrice: resolvedPrice,
      offlineLowPrice: off.low,
      offlineHighPrice: off.high,
      note,
      psuTier: p.psuTier,
      socket: p.socket,
      ramType: p.ramType,
      vramGb: p.vramGb,
    };
  };

  const makeSlot = (
    slot: ComponentSlotKey,
    slotLabel: string,
    partId: string,
    name: string,
    modelCode: string,
    brand: string,
    specs: string[],
    ratedTdpWatts: number | null,
    estimatedDrawWatts: number,
    rawPrice: number,
    imgSrc: string,
    imgCaption: string,
    alternatives: ComponentAlternative[],
    helpsHi: string,
    helpsEn: string,
    hackHi: string,
    hackEn: string,
    extraMeta?: Partial<SelectedComponent>
  ): SelectedComponent => {
    const owned = ownedSet.has(slot);
    const resolvedPrice = priceOf(partId, rawPrice);
    const effectivePrice = owned ? 0 : resolvedPrice;
    const off = calcOfflineRange(effectivePrice);
    return {
      slot,
      slotLabel,
      partId,
      name,
      modelCode,
      brand,
      specs,
      ratedTdpWatts,
      estimatedDrawWatts,
      onlineBestPrice: effectivePrice,
      offlineLowPrice: off.low,
      offlineHighPrice: off.high,
      isOwnedByUser: owned,
      retailers: buildRetailers(effectivePrice, off.low, off.high),
      gallery: [
        { label: slotLabel, src: imgSrc, caption: imgCaption },
        { label: 'Reference Build', src: IMG.rig, caption: 'Reference custom desktop assembly layout' },
      ],
      alternatives,
      whereItHelpsHinglish: helpsHi,
      whereItHelpsEnglish: helpsEn,
      costSavingHackHinglish: hackHi,
      costSavingHackEnglish: hackEn,
      dataStatus: 'Sample / Reference Estimate — Verify Live Price Before Buying',
      referenceSources: ['Manufacturer Spec Sheet', 'Tom\'s Hardware / TechPowerUp Reference', 'Indian Online Reference Range'],
      ...extraMeta,
    };
  };

  const cpuAlts = CPUS.filter((c) => c.id !== selectedCpu.id && (needsDiscreteGpu ? true : c.hasIgpu))
    .slice(0, 3)
    .map((c) => toAlt(c, `${c.socket} · ${c.ramType} · ${c.cores}C/${c.threads}T`));

  const moboAlts = compatMobos
    .filter((m) => m.id !== selectedMobo.id)
    .slice(0, 3)
    .map((m) => toAlt(m, `${m.formFactor} · ${m.wifi ? 'WiFi Built-in' : 'Ethernet'}`));

  const gpuAlts = GPUS.filter((g) => g.id !== selectedGpu.id && (!g.isPreOwned || prefs.allowPreOwnedGpu))
    .sort((a, b) => Math.abs(a.price - selectedGpu.price) - Math.abs(b.price - selectedGpu.price))
    .slice(0, 3)
    .map((g) => toAlt(g, g.vramGb > 0 ? `${g.vramGb}GB VRAM · ${g.brand}` : 'Integrated Graphics'));

  const ramAlts = compatRam
    .filter((r) => r.id !== selectedRam.id)
    .slice(0, 3)
    .map((r) => toAlt(r, `${r.ramGb}GB ${r.ramType}`));

  const ssdAlts = PRIMARY_SSDS.filter((s) => s.id !== selectedPrimarySsd.id)
    .map((s) => toAlt(s, 'PCIe Gen4 TLC NVMe'));

  const secAlts = SECONDARY_STORAGE.filter((s) => s.id !== selectedSecondary.id)
    .map((s) => toAlt(s, s.price === 0 ? 'Zero extra cost' : 'Secondary expansion'));

  const psuAlts = PSUS.filter((p) => p.id !== selectedPsu.id && (p.psuWatts || 450) >= recommendedPsuWatts)
    .map((p) => toAlt(p, `${p.psuWatts}W · ${p.psuTier}`));

  const cabAlts = CABINETS.filter((c) => c.id !== selectedCabinet.id)
    .map((c) => toAlt(c, 'Mesh Airflow Chassis'));

  const coolerAlts = COOLERS.filter((c) => c.id !== selectedCooler.id)
    .map((c) => toAlt(c, c.price === 0 ? 'Stock in-box' : 'Aftermarket thermal upgrade'));

  const components: SelectedComponent[] = [
    makeSlot(
      'cpu',
      '1. Processor (CPU)',
      selectedCpu.id,
      selectedCpu.name,
      selectedCpu.modelCode,
      selectedCpu.brand,
      selectedCpu.specs,
      selectedCpu.tdp,
      selectedCpu.tdp,
      selectedCpu.price,
      IMG.cpu,
      `${selectedCpu.name} single-subject reference visual`,
      cpuAlts,
      selectedCpu.helpsHi,
      selectedCpu.helpsEn,
      selectedCpu.hackHi,
      selectedCpu.hackEn,
      { socket: selectedCpu.socket, ramType: selectedCpu.ramType }
    ),
    makeSlot(
      'motherboard',
      '2. Motherboard',
      selectedMobo.id,
      selectedMobo.name,
      selectedMobo.modelCode,
      selectedMobo.brand,
      selectedMobo.specs,
      null, // NEVER put TDP on Motherboard!
      30,
      selectedMobo.price,
      IMG.motherboard,
      `${selectedMobo.name} ATX/mATX layout reference`,
      moboAlts,
      selectedMobo.helpsHi,
      selectedMobo.helpsEn,
      'Local shops mein CPU + motherboard ek saath lene par ₹500–₹1,000 combo margin mil jata hai.',
      'Bundling CPU + motherboard at the same store typically yields ₹500–₹1,000 off.',
      { socket: selectedMobo.socket, ramType: selectedMobo.ramType }
    ),
    makeSlot(
      'gpu',
      '3. Graphics Card (GPU)',
      selectedGpu.id,
      selectedGpu.name,
      selectedGpu.modelCode,
      selectedGpu.brand,
      selectedGpu.specs,
      selectedGpu.tdp > 0 ? selectedGpu.tdp : null,
      selectedGpu.tdp,
      selectedGpu.price,
      IMG.gpu,
      `${selectedGpu.name} graphics card reference`,
      gpuAlts,
      selectedGpu.helpsHi,
      selectedGpu.helpsEn,
      selectedGpu.hackHi,
      selectedGpu.hackEn,
      {
        vramGb: selectedGpu.vramGb,
        isPreOwnedOption: selectedGpu.isPreOwned,
        preOwnedWarning: selectedGpu.preOwnedWarning,
      }
    ),
    makeSlot(
      'ram',
      '4. Memory (RAM)',
      selectedRam.id,
      selectedRam.name,
      selectedRam.modelCode,
      selectedRam.brand,
      selectedRam.specs,
      null,
      selectedRam.wattage,
      selectedRam.price,
      IMG.ram,
      `${selectedRam.name} dual-channel memory kit`,
      ramAlts,
      selectedRam.helpsHi,
      selectedRam.helpsEn,
      'BIOS mein XMP / EXPO profile enable karwana mat bhoolna warna RAM base speed par atak jayegi.',
      'Remember to enable XMP / EXPO in BIOS so the kit runs at its rated speed.',
      { ramType: selectedRam.ramType }
    ),
    makeSlot(
      'primarySsd',
      '5. Primary NVMe SSD',
      selectedPrimarySsd.id,
      selectedPrimarySsd.name,
      selectedPrimarySsd.modelCode,
      selectedPrimarySsd.brand,
      selectedPrimarySsd.specs,
      null,
      selectedPrimarySsd.wattage,
      selectedPrimarySsd.price,
      IMG.ssd,
      `${selectedPrimarySsd.name} M.2 NVMe module`,
      ssdAlts,
      selectedPrimarySsd.helpsHi,
      selectedPrimarySsd.helpsEn,
      'Sasti unknown QLC SSD se bacho — TLC Gen4 NVMe long-term speed aur durability mein better hai.',
      'Avoid cheap unbranded QLC drives; TLC Gen4 NVMe holds sustained write speeds far better.'
    ),
    makeSlot(
      'secondaryStorage',
      '6. Secondary Storage',
      selectedSecondary.id,
      selectedSecondary.name,
      selectedSecondary.modelCode,
      selectedSecondary.brand,
      selectedSecondary.specs,
      null,
      selectedSecondary.wattage,
      selectedSecondary.price,
      IMG.ssd,
      'Secondary expansion storage slot',
      secAlts,
      selectedSecondary.helpsHi,
      selectedSecondary.helpsEn,
      'Agar tight budget hai toh secondary drive baad mein add karo aur abhi budget CPU/GPU par rakho.',
      'Skip secondary drives on tight budgets—you can plug in an extra M.2 or SATA drive anytime.'
    ),
    makeSlot(
      'psu',
      '7. Power Supply (PSU)',
      selectedPsu.id,
      selectedPsu.name,
      selectedPsu.modelCode,
      selectedPsu.brand,
      selectedPsu.specs,
      null, // Rated output wattage is in specs, not TDP!
      0,
      selectedPsu.price,
      IMG.psu,
      `${selectedPsu.name} power supply reference`,
      psuAlts,
      selectedPsu.helpsHi,
      selectedPsu.helpsEn,
      'PSU par kabhi ₹1,000 bachane ke chakkar mein generic brand mat lagwana — ek kharab PSU poora PC uda sakta hai.',
      'Never downgrade to an unrated generic PSU to save ₹1,000; power protection safeguards every other component.',
      { psuTier: selectedPsu.psuTier }
    ),
    makeSlot(
      'cabinet',
      '8. PC Cabinet (Case)',
      selectedCabinet.id,
      selectedCabinet.name,
      selectedCabinet.modelCode,
      selectedCabinet.brand,
      selectedCabinet.specs,
      null, // NEVER put TDP on Cabinet!
      8,
      selectedCabinet.price,
      IMG.cabinet,
      `${selectedCabinet.name} airflow chassis reference`,
      cabAlts,
      selectedCabinet.helpsHi,
      selectedCabinet.helpsEn,
      'Solid glass front wale cases avoid karo — Indian garmi mein mesh front airflow 8–12°C cooler rakhta hai.',
      'Prefer perforated mesh front panels over sealed glass fronts for noticeably lower temperatures.'
    ),
    makeSlot(
      'cooler',
      '9. CPU Cooler',
      selectedCooler.id,
      selectedCooler.name,
      selectedCooler.modelCode,
      selectedCooler.brand,
      selectedCooler.specs,
      null,
      selectedCooler.wattage,
      selectedCooler.price,
      IMG.cooler,
      `${selectedCooler.name} CPU cooling reference`,
      coolerAlts,
      selectedCooler.helpsHi,
      selectedCooler.helpsEn,
      'Dual-tower air coolers liquid AIOs se zyada reliable rehte hain aur 5+ saal maintenance-free chalte hain.',
      'Quality air coolers avoid pump failures and deliver reliable thermals for years.'
    ),
    makeSlot(
      'peripherals',
      '10. Monitor / UPS / Peripherals / OS',
      'extras-bundle',
      peripheralsName,
      extrasSubtotal > 0 ? 'EXTRAS-SELECTED' : 'TOWER-ONLY',
      'Optional Add-Ons',
      extrasSpecs,
      null,
      0,
      extrasSubtotal,
      IMG.peripherals,
      'Optional monitor, UPS, peripherals & OS breakdown',
      [],
      'Monitor, UPS aur peripherals alag se tracked hain taaki tumhe Tower vs Extras ka exact budget split dikhe.',
      'Monitor, UPS, and peripherals are separated cleanly from Tower cost so you always see exact allocation.',
      'Windows 11 official ISO Microsoft site se free download karke trial mode mein chala sakte ho jab tak retail license na lo.',
      'You can install official Windows 11 media in unactivated mode first and purchase a genuine retail license later.',
      { isExtraNonTower: true }
    ),
  ];

  // Calculate strict Tower vs Extras totals + owned deductions
  const towerSubtotalOnline = components
    .filter((c) => !c.isExtraNonTower)
    .reduce((sum, c) => sum + c.onlineBestPrice, 0);
  const extrasSubtotalOnline = components
    .filter((c) => c.isExtraNonTower)
    .reduce((sum, c) => sum + c.onlineBestPrice, 0);
  const totalOnlinePrice = towerSubtotalOnline + extrasSubtotalOnline;
  const totalOfflineLow = components.reduce((sum, c) => sum + c.offlineLowPrice, 0);
  const totalOfflineHigh = components.reduce((sum, c) => sum + c.offlineHighPrice, 0);

  // Calculate owned deduction estimate for transparency
  const rawPricesBySlot: Record<ComponentSlotKey, number> = {
    cpu: selectedCpu.price,
    motherboard: selectedMobo.price,
    gpu: selectedGpu.price,
    ram: selectedRam.price,
    primarySsd: selectedPrimarySsd.price,
    secondaryStorage: selectedSecondary.price,
    psu: selectedPsu.price,
    cabinet: selectedCabinet.price,
    cooler: selectedCooler.price,
    peripherals: extrasSubtotal,
  };
  const ownedDeductionOnline = Array.from(ownedSet).reduce((sum, s) => sum + (rawPricesBySlot[s] || 0), 0);

  // Honest Buddy Interventions
  const interventions: BuddyIntervention[] = [];
  if (prefs.osChoice === 'win11_licensed' && prefs.budgetInr < 110000) {
    interventions.push({
      id: 'save-win11',
      severity: 'save',
      title: 'Windows Retail License vs Hardware Priority',
      messageHinglish:
        'Mere hisab se abhi ₹9,900 Windows license par lagane ki jagah official Windows 11 trial media use karo aur wo budget better GPU/SSD mein lagao — license baad mein bhi activate ho sakta hai.',
      messageEnglish:
        'Using official Windows 11 installation media first frees ₹9,900 for stronger core hardware today; you can activate a genuine license later.',
      savingsInr: 9900,
      fixActionLabel: 'Switch to Official Trial Media',
      patchPreferences: { osChoice: 'win11_trial' },
    });
  }

  if (useCase.id === 'stock_trading' && !prefs.includeUps) {
    interventions.push({
      id: 'trading-ups',
      severity: 'warning',
      title: 'Add UPS Protection for Trading',
      messageHinglish:
        'Mere hisab se Stock Trading rig mein bina UPS kaam karna risky hai — achanak power cut aaya toh open positions ruk sakti hain. 1100VA UPS add kar lo.',
      messageEnglish:
        'For stock trading setups, a sudden power cut can interrupt active orders. Adding an 1100VA UPS protects your session.',
      fixActionLabel: 'Add 1100VA UPS',
      patchPreferences: { includeUps: true },
    });
  }

  if (prefs.ramCapacityGb === 16 && ['3d_blender_vfx', 'local_ai_llm', 'youtube_editing', 'game_dev_ue5'].includes(useCase.id) && prefs.budgetInr >= 75000) {
    interventions.push({
      id: 'upgrade-ram-32',
      severity: 'tip',
      title: '32GB RAM Recommended for This Workload',
      messageHinglish:
        'Mere hisab se 16GB nahi, 32GB RAM lena chahiye — iske fayde ye hain ki heavy timelines, 3D scenes aur shaders disk-swap kiye bina smooth chalenge.',
      messageEnglish:
        'For editing, 3D, AI, or UE5 workloads, stepping up to 32GB dual-channel RAM prevents frustrating memory bottlenecks.',
      fixActionLabel: 'Switch to 32GB RAM',
      patchPreferences: { ramCapacityGb: 32 },
    });
  }

  if (totalOnlinePrice > prefs.budgetInr * 1.08) {
    interventions.push({
      id: 'over-budget-notice',
      severity: 'warning',
      title: 'Current Selection Exceeds Target Budget',
      messageHinglish: `Current reference total (${formatINR(totalOnlinePrice)}) tumhare target budget (${formatINR(prefs.budgetInr)}) se ${formatINR(totalOnlinePrice - prefs.budgetInr)} upar hai. Performance slider thoda Savings ki taraf karo ya Monitor/Extras alag se plan karo.`,
      messageEnglish: `Current reference total (${formatINR(totalOnlinePrice)}) is ${formatINR(totalOnlinePrice - prefs.budgetInr)} above target. Shift the slider toward Savings or swap a component alternative below.`,
      fixActionLabel: 'Optimize Toward Savings',
      patchPreferences: { performanceVsSavings: 20 },
    });
  }

  // Location-neutral Shopkeeper Checklist (ONLY uses city/area if user explicitly provided one!)
  const hasUserLocation = Boolean(userLocationLabel && userLocationLabel.trim().length > 0);
  const locationLabel = hasUserLocation
    ? userLocationLabel!.trim()
    : 'Local Offline Computer Store (Your City)';

  const checklist: ShopkeeperChecklist = {
    locationLabel,
    locationIsUserSelected: hasUserLocation,
    marketTip: hasUserLocation
      ? `Compare quotes across 2–3 stores in ${locationLabel} with this exact model sheet before paying.`
      : 'Enter your city in the Nearby Shops tab to localize this sheet, and always compare 2–3 local shop quotes before paying.',
    targetTotalWithGstLow: totalOfflineLow,
    targetTotalWithGstHigh: totalOfflineHigh,
    gstNote:
      'Approximate negotiation range including 18% GST — local shop prices vary daily by distributor stock and city. Always verify live quotes and demand a proper GST tax invoice.',
    exactModelList: components.map((c) => {
      if (c.isOwnedByUser) {
        return {
          slot: c.slotLabel,
          model: `${c.name} — Already Owned`,
          sku: c.modelCode,
          targetOffline: '₹0 (Already Owned)',
          owned: true,
          optionalNotNeeded: false,
        };
      }
      if (c.partId === 'sec-none') {
        return {
          slot: c.slotLabel,
          model: 'Not Needed (Saved Budget)',
          sku: 'OPTIONAL',
          targetOffline: '₹0 (Saved Budget)',
          owned: false,
          optionalNotNeeded: true,
        };
      }
      if (c.slot === 'peripherals' && c.onlineBestPrice === 0) {
        return {
          slot: c.slotLabel,
          model: 'Not Needed — Tower Only (Saved Budget)',
          sku: 'TOWER-ONLY',
          targetOffline: '₹0 (Saved Budget)',
          owned: false,
          optionalNotNeeded: true,
        };
      }
      if (c.partId === 'igpu-only') {
        return {
          slot: c.slotLabel,
          model: 'Integrated CPU Graphics — Not Needed (Saved Budget)',
          sku: 'IGPU-ONBOARD',
          targetOffline: '₹0 (Included in CPU)',
          owned: false,
          optionalNotNeeded: true,
        };
      }
      if (c.partId === 'stock-cooler') {
        return {
          slot: c.slotLabel,
          model: 'Included Brand Stock Cooler (In-Box)',
          sku: 'OEM-BOX-COOLER',
          targetOffline: '₹0 (In CPU Box)',
          owned: false,
          optionalNotNeeded: true,
        };
      }
      return {
        slot: c.slotLabel,
        model: c.name,
        sku: c.modelCode,
        targetOffline: `${formatINR(c.offlineLowPrice)} – ${formatINR(c.offlineHighPrice)}`,
        owned: false,
        optionalNotNeeded: false,
      };
    }),
    bargainingScripts: [
      '"Bhaiya, mujhe yahi exact model numbers aur SKUs chahiye — bina meri written approval ke koi bhi alternate brand ya model mat lagana."',
      '"Har part par proper 18% GST tax invoice chahiye jisme individual serial numbers mentioned hon, taaki official brand warranty valid rahe."',
      `"Mera approximate target offline range ${formatINR(totalOfflineLow)} se ${formatINR(totalOfflineHigh)} (GST included) hai — full tower ek saath lene par apna best final rate bata dijiye."`,
      '"Agar budget tight hone par main khud koi lower-cost alternative maangu, toh usse clearly bill par \'Buyer Requested Lower-Cost Alternative\' likh kar mention karna."',
    ],
    mandatoryChecks: [
      'Seal Check: Har component box (CPU, GPU, Motherboard, RAM, SSD, PSU) aapke saamne factory-sealed open hona chahiye.',
      'Serial Match: Box sticker, physical hardware sticker aur GST invoice ke serial numbers match karein.',
      'Power Cable Check: GPU mein alag-alag PCIe power cables lagein (daisy-chain avoid) aur 24-pin/8-pin EPS connectors tightly click hon.',
      'BIOS Verification: Delivery se pehle live BIOS screen par exact CPU, total RAM capacity, XMP/EXPO profile, aur NVMe SSD detect hote hue dekhein.',
      'Genuine Software Only: Kisi bhi pirated/cracked OS ya shady third-party activator tool ko install mat hone dein — sirf official Windows installation media aur official brand drivers use karein.',
    ],
    partSwapTraps: [
      'PSU Trap: Shopkeeper kahe "same 650W sasta local PSU le lo" — mana kar do! Sirf selected 80+ Bronze/Gold DC-to-DC model lo.',
      'Single-Stick RAM Trap: 2x16GB ki jagah single 1x32GB ya slower CL40/CL46 kit mat lo unless tumne khud manga ho.',
      'SSD Trap: TLC Gen4 NVMe ki jagah cheap DRAM-less QLC ya Gen3 drive mat accept karo.',
      'Motherboard VRM Trap: High-watt CPU ke saath bare-VRM entry chipset board (jaise H610/A620) mat accept karo.',
    ],
  };

  const realisticAssessment = buildRealisticAssessment(
    useCase.id,
    selectedGpu,
    selectedCpu,
    selectedRam.ramGb || 16,
    prefs.budgetInr
  );

  const compatNotes = [
    `CPU (${selectedCpu.socket}) & Motherboard (${selectedMobo.socket}) socket verified compatible`,
    `Memory (${selectedRam.ramType}) matched to Motherboard (${selectedMobo.ramType})`,
    `Estimated peak draw ~${estimatedPeakDraw}W paired with ${selectedPsu.psuWatts}W PSU (${Math.max(0, (selectedPsu.psuWatts || 450) - estimatedPeakDraw)}W safety headroom)`,
  ];

  const balanceLabel =
    selectedGpu.tier === 0
      ? 'Integrated Productivity Balance'
      : Math.abs(selectedCpu.tier - selectedGpu.tier) <= 2
      ? 'Well-Balanced CPU/GPU Pairing'
      : selectedGpu.tier > selectedCpu.tier + 2
      ? 'GPU-Heavy Allocation (Strong for AAA / AI)'
      : 'CPU-Heavy Allocation (Strong for Dev / Esports)';

  // Compute PC Buddy's "Future-Proof Upgrade Comparison" recommendation
  let futureUpgradeOption: FutureUpgradeRecommendation | null = null;
  if (selectedCpu.ramType === 'DDR4' && !ownedSet.has('cpu') && !ownedSet.has('motherboard')) {
    const am5Cpu = CPUS.find((c) => c.id === 'r5-7600')!;
    const am5Mobo = MOBOS.find((m) => m.id === 'msi-b650m-gaming-wifi')!;
    const am5Ram = RAM_KITS.find((r) => r.id === (prefs.ramCapacityGb >= 32 ? 'ddr5-32-gskill' : 'ddr5-16-crucial'))!;
    const currentComboCost = selectedCpu.price + selectedMobo.price + selectedRam.price;
    const futureComboCost = am5Cpu.price + am5Mobo.price + am5Ram.price;
    const delta = Math.max(1500, futureComboCost - currentComboCost);
    const futureOff = calcOfflineRange(futureComboCost);
    futureUpgradeOption = {
      id: 'upgrade-am5-ddr5-platform',
      focusArea: 'platform_am5',
      title: 'Step Up to AM5 + DDR5 Platform (Zero Dead-End Upgrade Path)',
      currentPick: {
        slot: 'motherboard',
        label: 'Current DDR4 Platform (CPU + Board + RAM)',
        name: `${selectedCpu.name} + ${selectedMobo.name}`,
        modelCode: `${selectedCpu.socket} / DDR4`,
        specsSummary: `${selectedCpu.socket} Socket · ${selectedRam.name}`,
        priceInr: currentComboCost,
      },
      futurePick: {
        slot: 'motherboard',
        label: 'Future-Ready AM5 / DDR5 Platform Combo',
        name: `${am5Cpu.name} + ${am5Mobo.name} + ${am5Ram.ramGb}GB DDR5`,
        modelCode: 'AM5 / B650M / DDR5',
        specsSummary: `Socket AM5 · PCIe 4.0 · WiFi 6E · ${am5Ram.name}`,
        priceInr: futureComboCost,
        retailers: buildRetailers(futureComboCost, futureOff.low, futureOff.high),
      },
      priceDeltaInr: delta,
      whySavesMoneyHinglish: `Abhi ${formatINR(delta)} extra lagane se 2–3 saal baad CPU upgrade karte waqt naya motherboard aur DDR5 RAM dubara nahi kharidna padega — purane DDR4 platform par future mein poora combo badalna padta hai.`,
      whySavesMoneyEnglish: `Investing ${formatINR(delta)} more today means you will not have to throw away and re-buy your motherboard and RAM when upgrading your CPU 2–3 years later.`,
      applyAction: {
        type: 'upgrade_platform_am5',
        patchPreferences: {
          futureUpgradability: true,
          cpuBrand: 'amd',
          performanceVsSavings: Math.max(prefs.performanceVsSavings, 65),
        },
      },
    };
  } else if (selectedGpu.tier > 0 && selectedGpu.vramGb <= 8 && !ownedSet.has('gpu')) {
    const targetGpu =
      selectedGpu.id === 'rx-6600-8gb'
        ? GPUS.find((g) => g.id === 'rtx-3060-12gb')!
        : GPUS.find((g) => g.id === 'rx-7700-xt-12gb')!;
    const delta = Math.max(1000, targetGpu.price - selectedGpu.price);
    const futureOff = calcOfflineRange(targetGpu.price);
    futureUpgradeOption = {
      id: `upgrade-gpu-${targetGpu.id}`,
      focusArea: 'gpu_vram',
      title: `Move from 8GB to ${targetGpu.vramGb}GB VRAM GPU (Avoid Early GPU Replacement)`,
      currentPick: {
        slot: 'gpu',
        label: 'Current 8GB Budget GPU',
        name: selectedGpu.name,
        modelCode: selectedGpu.modelCode,
        specsSummary: `${selectedGpu.vramGb}GB VRAM · ${selectedGpu.specs[0]}`,
        priceInr: selectedGpu.price,
      },
      futurePick: {
        slot: 'gpu',
        partId: targetGpu.id,
        label: `Future-Ready ${targetGpu.vramGb}GB VRAM GPU`,
        name: targetGpu.name,
        modelCode: targetGpu.modelCode,
        specsSummary: `${targetGpu.vramGb}GB VRAM · ${targetGpu.specs.slice(0, 2).join(' · ')}`,
        priceInr: targetGpu.price,
        retailers: buildRetailers(targetGpu.price, futureOff.low, futureOff.high),
      },
      priceDeltaInr: delta,
      whySavesMoneyHinglish: `Abhi ${formatINR(delta)} extra lagane se naye AAA games, 1440p textures aur AI/editing apps mein 8GB VRAM limit jaldi nahi aayegi — 1–2 saal mein naya GPU kharidne ka bada kharch bach jayega.`,
      whySavesMoneyEnglish: `Adding ${formatINR(delta)} now jumps from 8GB to ${targetGpu.vramGb}GB VRAM so upcoming AAA games and creative workloads do not force an early GPU replacement.`,
      applyAction: { type: 'swap_slot', slot: 'gpu', partId: targetGpu.id },
    };
  } else if ((selectedPsu.psuWatts || 0) < 850 && !ownedSet.has('psu')) {
    const targetPsu =
      (selectedPsu.psuWatts || 0) <= 450
        ? PSUS.find((p) => p.id === 'deepcool-pm750d')!
        : PSUS.find((p) => p.id === 'msi-mag-a850gl')!;
    const delta = Math.max(1000, targetPsu.price - selectedPsu.price);
    const futureOff = calcOfflineRange(targetPsu.price);
    futureUpgradeOption = {
      id: `upgrade-psu-${targetPsu.id}`,
      focusArea: 'psu_atx3',
      title: `Higher-Headroom ${targetPsu.psuWatts}W Gold PSU (Ready for Future GPU Upgrades)`,
      currentPick: {
        slot: 'psu',
        label: 'Current Budget PSU',
        name: selectedPsu.name,
        modelCode: selectedPsu.modelCode,
        specsSummary: `${selectedPsu.psuWatts}W · ${selectedPsu.psuTier}`,
        priceInr: selectedPsu.price,
      },
      futurePick: {
        slot: 'psu',
        partId: targetPsu.id,
        label: `Future-Ready ${targetPsu.psuWatts}W 80+ Gold PSU`,
        name: targetPsu.name,
        modelCode: targetPsu.modelCode,
        specsSummary: `${targetPsu.psuWatts}W · ${targetPsu.psuTier} · ${targetPsu.specs[1]}`,
        priceInr: targetPsu.price,
        retailers: buildRetailers(targetPsu.price, futureOff.low, futureOff.high),
      },
      priceDeltaInr: delta,
      whySavesMoneyHinglish: `Abhi ${formatINR(delta)} extra lagane se 2–3 saal baad jab aap powerful GPU (RTX 4070/5070 class) lagayenge, toh naya PSU dubara kharidna aur poori cabinet wiring kholni nahi padegi.`,
      whySavesMoneyEnglish: `Spending ${formatINR(delta)} more on a higher-headroom Gold ATX 3.0 PSU lets you drop in a stronger GPU years later without replacing your PSU or rewiring your PC.`,
      applyAction: { type: 'swap_slot', slot: 'psu', partId: targetPsu.id },
    };
  } else if (selectedMobo.id === 'msi-b650m-gaming-wifi' && !ownedSet.has('motherboard')) {
    const targetMobo = MOBOS.find((m) => m.id === 'msi-b650-gaming-plus-wifi')!;
    const delta = Math.max(1000, targetMobo.price - selectedMobo.price);
    const futureOff = calcOfflineRange(targetMobo.price);
    futureUpgradeOption = {
      id: `upgrade-mobo-${targetMobo.id}`,
      focusArea: 'mobo_vrm',
      title: 'Full ATX B650 Board with 4x DDR5 Slots & Stronger 12+2+1 VRM',
      currentPick: {
        slot: 'motherboard',
        label: 'Current 2-Slot mATX Board',
        name: selectedMobo.name,
        modelCode: selectedMobo.modelCode,
        specsSummary: 'Micro-ATX · 2x DDR5 DIMM Slots',
        priceInr: selectedMobo.price,
      },
      futurePick: {
        slot: 'motherboard',
        partId: targetMobo.id,
        label: 'Future-Ready Full ATX 4-DIMM Board',
        name: targetMobo.name,
        modelCode: targetMobo.modelCode,
        specsSummary: 'Full ATX · 12+2+1 VRM · 4x DDR5 Slots · WiFi 6E',
        priceInr: targetMobo.price,
        retailers: buildRetailers(targetMobo.price, futureOff.low, futureOff.high),
      },
      priceDeltaInr: delta,
      whySavesMoneyHinglish: `Abhi ${formatINR(delta)} extra lagane se 4 RAM slots aur stronger VRM milte hain — future mein Ryzen 7/9 CPU ya extra RAM sticks add karte waqt purana motherboard phenkna nahi padega.`,
      whySavesMoneyEnglish: `Paying ${formatINR(delta)} extra gets 4 DDR5 slots and stronger 12+2+1 VRM cooling so future Ryzen 7/9 CPUs and RAM expansions drop straight in.`,
      applyAction: { type: 'swap_slot', slot: 'motherboard', partId: targetMobo.id },
    };
  } else if (selectedPrimarySsd.id !== 'kingston-kc3000-2tb' && !ownedSet.has('primarySsd')) {
    const targetSsd = PRIMARY_SSDS.find((s) => s.id === 'kingston-kc3000-2tb')!;
    const delta = Math.max(1000, targetSsd.price - selectedPrimarySsd.price);
    const futureOff = calcOfflineRange(targetSsd.price);
    futureUpgradeOption = {
      id: `upgrade-ssd-${targetSsd.id}`,
      focusArea: 'ssd_dram',
      title: '2TB Dedicated DRAM Gen4 NVMe (High Endurance & Capacity Headroom)',
      currentPick: {
        slot: 'primarySsd',
        label: 'Current Primary NVMe SSD',
        name: selectedPrimarySsd.name,
        modelCode: selectedPrimarySsd.modelCode,
        specsSummary: selectedPrimarySsd.specs.slice(0, 2).join(' · '),
        priceInr: selectedPrimarySsd.price,
      },
      futurePick: {
        slot: 'primarySsd',
        partId: targetSsd.id,
        label: 'Future-Ready 2TB DRAM NVMe SSD',
        name: targetSsd.name,
        modelCode: targetSsd.modelCode,
        specsSummary: '2TB Gen4 · Dedicated DRAM · 1,600 TBW Endurance',
        priceInr: targetSsd.price,
        retailers: buildRetailers(targetSsd.price, futureOff.low, futureOff.high),
      },
      priceDeltaInr: delta,
      whySavesMoneyHinglish: `Abhi ${formatINR(delta)} extra lagane se primary M.2 slot par double storage aur DRAM endurance milta hai — baad mein OS clone karke SSD upgrade karne ka jhanjhat nahi hoga.`,
      whySavesMoneyEnglish: `Adding ${formatINR(delta)} now doubles capacity with dedicated DRAM cache and 1,600 TBW endurance, avoiding tedious OS cloning upgrades later.`,
      applyAction: { type: 'swap_slot', slot: 'primarySsd', partId: targetSsd.id },
    };
  }

  const combinedTitle =
    selectedUseCases.length > 1
      ? `${selectedUseCases
          .slice(0, 2)
          .map((u) => u.shortTitle)
          .join(' + ')}${selectedUseCases.length > 2 ? ` +${selectedUseCases.length - 2}` : ''} Rig (${formatINR(prefs.budgetInr)})`
      : `${useCase.shortTitle} Rig (${formatINR(prefs.budgetInr)})`;

  return {
    id: `${activeUseCaseIds.join('_')}-${prefs.budgetInr}-${selectedCpu.id}-${selectedGpu.id}`,
    title: combinedTitle,
    useCase,
    selectedUseCases,
    preferences: prefs,
    components,
    towerSubtotalOnline,
    extrasSubtotalOnline,
    ownedDeductionOnline,
    totalOnlinePrice,
    totalOfflineLow,
    totalOfflineHigh,
    budgetDeltaInr: totalOnlinePrice - prefs.budgetInr,
    estimatedSavingsOffline: Math.max(0, totalOnlinePrice - totalOfflineLow),
    totalWattage: estimatedPeakDraw,
    recommendedPsuWattage: recommendedPsuWatts,
    balanceLabel,
    balanceNote: 'Component balance is estimated from hardware tiers; verify app/game-specific benchmarks before purchase.',
    compatibilityPassed: selectedCpu.socket === selectedMobo.socket && selectedMobo.ramType === selectedRam.ramType,
    compatibilityNotes: compatNotes,
    referenceSourcesList: [
      'AMD / Intel Official Spec Sheets',
      'NVIDIA / AMD GPU Spec Sheets',
      'TechPowerUp & Tom\'s Hardware Reference Guides',
      'Gamers Nexus & Hardware Unboxed Thermal/Value Reviews',
      'PSU Cultists Reference Tier List',
      'Indian Online Reference Pricing (Verify Live Before Buying)',
    ],
    interventions,
    realisticAssessment,
    checklist,
    futureUpgradeOption,
  };
}

/**
 * Auto-Adjust Other Parts: Keeps the user's selected budget fixed and trims
 * non-essential parts (secondary storage, cabinet, cooler, OS license, value slider,
 * or non-locked slot tiers) so the newly requested item/swap fits within budget.
 */
export function autoAdjustBuildToFitBudget(
  basePrefs: BuildPreferences,
  baseSwaps: Partial<Record<ComponentSlotKey, string>>,
  pendingPrefsPatch: Partial<BuildPreferences> | undefined,
  pendingSwap: { slot: ComponentSlotKey; partId: string } | undefined,
  userLocationLabel?: string,
  cachedPriceMap?: Record<string, number>
): {
  prefs: BuildPreferences;
  swaps: Partial<Record<ComponentSlotKey, string>>;
  build: GeneratedBuild;
  fitsBudget: boolean;
  adjustmentsApplied: string[];
} {
  let prefs: BuildPreferences = { ...basePrefs, ...(pendingPrefsPatch || {}) };
  let swaps: Partial<Record<ComponentSlotKey, string>> = { ...baseSwaps };
  if (pendingSwap) {
    swaps[pendingSwap.slot] = pendingSwap.partId;
  }

  const lockedSlot = pendingSwap?.slot;
  const adjustments: string[] = [];

  const check = () => generateOptimizedBuild(prefs, userLocationLabel, swaps, cachedPriceMap);
  let build = check();

  if (build.totalOnlinePrice <= prefs.budgetInr) {
    return { prefs, swaps, build, fitsBudget: true, adjustmentsApplied: adjustments };
  }

  // Step 1: Switch paid Windows license to free official trial media
  if (prefs.osChoice === 'win11_licensed' && pendingPrefsPatch?.osChoice !== 'win11_licensed') {
    prefs = { ...prefs, osChoice: 'win11_trial' };
    adjustments.push('Switched OS to Official Win 11 Trial Media (₹0)');
    build = check();
    if (build.totalOnlinePrice <= prefs.budgetInr) {
      return { prefs, swaps, build, fitsBudget: true, adjustmentsApplied: adjustments };
    }
  }

  // Step 2: Trim secondary storage if not explicitly locked
  if (lockedSlot !== 'secondaryStorage' && build.components.find((c) => c.slot === 'secondaryStorage')?.onlineBestPrice) {
    prefs = { ...prefs, storagePriority: 'fast_nvme' };
    swaps = { ...swaps, secondaryStorage: 'sec-none' };
    adjustments.push('Deferred Secondary Storage (expand anytime later)');
    build = check();
    if (build.totalOnlinePrice <= prefs.budgetInr) {
      return { prefs, swaps, build, fitsBudget: true, adjustmentsApplied: adjustments };
    }
  }

  // Step 3: Shift Performance vs Savings slider toward Savings
  if (prefs.performanceVsSavings > 10) {
    prefs = { ...prefs, performanceVsSavings: 10 };
    adjustments.push('Shifted balance toward Maximum Savings');
    build = check();
    if (build.totalOnlinePrice <= prefs.budgetInr) {
      return { prefs, swaps, build, fitsBudget: true, adjustmentsApplied: adjustments };
    }
  }

  // Step 4: Trim Cabinet to value high-airflow mesh
  if (lockedSlot !== 'cabinet') {
    const currentCab = build.components.find((c) => c.slot === 'cabinet');
    if (currentCab && currentCab.onlineBestPrice > 3600) {
      swaps = { ...swaps, cabinet: 'deepcool-matrexx-40' };
      adjustments.push('Trimmed Cabinet to DeepCool Matrexx 40 Mesh');
      build = check();
      if (build.totalOnlinePrice <= prefs.budgetInr) {
        return { prefs, swaps, build, fitsBudget: true, adjustmentsApplied: adjustments };
      }
    }
  }

  // Step 5: Trim Cooler to AG400 / Stock cooler
  if (lockedSlot !== 'cooler') {
    const currentCooler = build.components.find((c) => c.slot === 'cooler');
    if (currentCooler && currentCooler.onlineBestPrice > 1950) {
      swaps = { ...swaps, cooler: 'deepcool-ag400' };
      adjustments.push('Trimmed Cooler to DeepCool AG400 Tower');
      build = check();
      if (build.totalOnlinePrice <= prefs.budgetInr) {
        return { prefs, swaps, build, fitsBudget: true, adjustmentsApplied: adjustments };
      }
    }
    if (build.totalOnlinePrice > prefs.budgetInr && currentCooler && currentCooler.onlineBestPrice > 0) {
      const cpu = build.components.find((c) => c.slot === 'cpu');
      if (cpu && (cpu.ratedTdpWatts || 65) <= 65) {
        swaps = { ...swaps, cooler: 'stock-cooler' };
        adjustments.push('Used Included Stock Box Cooler');
        build = check();
        if (build.totalOnlinePrice <= prefs.budgetInr) {
          return { prefs, swaps, build, fitsBudget: true, adjustmentsApplied: adjustments };
        }
      }
    }
  }

  // Step 6: Trim Primary SSD from 2TB to 1TB or 500GB if not locked
  if (lockedSlot !== 'primarySsd') {
    const currentSsd = build.components.find((c) => c.slot === 'primarySsd');
    if (currentSsd && currentSsd.onlineBestPrice > 6100) {
      swaps = { ...swaps, primarySsd: 'wd-sn770-1tb' };
      adjustments.push('Adjusted Primary SSD to WD Black SN770 1TB');
      build = check();
      if (build.totalOnlinePrice <= prefs.budgetInr) {
        return { prefs, swaps, build, fitsBudget: true, adjustmentsApplied: adjustments };
      }
    }
    if (build.totalOnlinePrice > prefs.budgetInr && currentSsd && currentSsd.onlineBestPrice > 3600) {
      swaps = { ...swaps, primarySsd: 'wd-sn580-500' };
      adjustments.push('Adjusted Primary SSD to WD Blue SN580 500GB');
      build = check();
      if (build.totalOnlinePrice <= prefs.budgetInr) {
        return { prefs, swaps, build, fitsBudget: true, adjustmentsApplied: adjustments };
      }
    }
  }

  // Step 7: Trim RAM one step if not locked and not the requested patch
  if (lockedSlot !== 'ram' && !pendingPrefsPatch?.ramCapacityGb && prefs.ramCapacityGb > 16) {
    const lowerRam = prefs.ramCapacityGb === 128 ? 64 : prefs.ramCapacityGb === 64 ? 32 : 16;
    prefs = { ...prefs, ramCapacityGb: lowerRam as 16 | 32 | 64 };
    adjustments.push(`Adjusted RAM to ${lowerRam}GB Dual-Channel`);
    build = check();
    if (build.totalOnlinePrice <= prefs.budgetInr) {
      return { prefs, swaps, build, fitsBudget: true, adjustmentsApplied: adjustments };
    }
  }

  // Step 8: Step down GPU one tier ONLY if GPU is NOT the locked/requested part
  if (lockedSlot !== 'gpu') {
    const currentGpu = build.components.find((c) => c.slot === 'gpu');
    if (currentGpu && currentGpu.onlineBestPrice > 0) {
      const cheaperGpus = GPUS.filter((g) => g.price > 0 && g.price < currentGpu.onlineBestPrice).sort(
        (a, b) => b.price - a.price
      );
      for (const candidate of cheaperGpus) {
        swaps = { ...swaps, gpu: candidate.id };
        build = check();
        if (build.totalOnlinePrice <= prefs.budgetInr) {
          adjustments.push(`Balanced GPU to ${candidate.name}`);
          return { prefs, swaps, build, fitsBudget: true, adjustmentsApplied: adjustments };
        }
      }
    }
  }

  // Step 9: Step down Motherboard to most affordable compatible board if not locked
  if (lockedSlot !== 'motherboard') {
    const cpuSlot = build.components.find((c) => c.slot === 'cpu');
    const moboSlot = build.components.find((c) => c.slot === 'motherboard');
    if (cpuSlot?.socket && moboSlot) {
      const cheaperMobos = MOBOS.filter(
        (m) => m.socket === cpuSlot.socket && m.ramType === cpuSlot.ramType && m.price < moboSlot.onlineBestPrice
      ).sort((a, b) => a.price - b.price);
      if (cheaperMobos[0]) {
        swaps = { ...swaps, motherboard: cheaperMobos[0].id };
        adjustments.push(`Adjusted Motherboard to ${cheaperMobos[0].name}`);
        build = check();
      }
    }
  }

  return {
    prefs,
    swaps,
    build,
    fitsBudget: build.totalOnlinePrice <= prefs.budgetInr,
    adjustmentsApplied: adjustments,
  };
}

export function buildBaselinePrebuiltComparison(
  build: GeneratedBuild,
  priority: 'performance' | 'budget' | 'ease_of_use'
): BuildVsPrebuiltAnalysis {
  const target = build.totalOnlinePrice || build.preferences.budgetInr;
  const cpuComp = build.components.find((c) => c.slot === 'cpu');
  const gpuComp = build.components.find((c) => c.slot === 'gpu');
  const psuComp = build.components.find((c) => c.slot === 'psu');
  const moboComp = build.components.find((c) => c.slot === 'motherboard');

  const prebuilts = [
    {
      name: target >= 120000 ? 'HP Omen 25L / 40L Desktop (Reference Class)' : 'HP Victus 15L Gaming Desktop (Reference Class)',
      brand: 'HP India',
      priceInr: Math.round((target * 1.09) / 100) * 100,
      retailer: 'Amazon India / HP Store (Reference)',
      cpu: target >= 120000 ? 'Core i7-14700F / Ryzen 7 Class' : 'Core i5-13400F / Ryzen 5 Class',
      gpu: target >= 120000 ? 'RTX 4070 12GB OEM Blower/Dual' : 'RTX 4060 8GB OEM',
      ram: '16GB Single-Channel (Often 1x16GB)',
      storage: '512GB / 1TB OEM NVMe SSD',
      psuQuality: 'Proprietary 500W–600W OEM PSU (limited upgrade headroom)',
      motherboardQuality: 'Custom OEM mATX board with locked BIOS & basic VRM cooling',
      upgradeabilityScore: 4,
      performanceSummary: 'Typically trails custom builds on sustained thermals and dual-channel memory bandwidth',
      warrantyNotes: '1-Year Onsite Brand Warranty (shorter than 3–7 yr individual part warranties)',
      pros: ['Ready out-of-the-box with Windows pre-installed', 'Single brand point of contact for 1 year', 'Compact factory finish'],
      cons: ['Frequently ships with single-channel RAM and tighter airflow', 'Proprietary PSU/case limits future GPU upgrades', 'Typically costs 8%–15% more for lower-tier PSU/board'],
    },
    {
      name: target >= 120000 ? 'Lenovo Legion Tower 5 (Reference Class)' : 'ASUS ROG Strix G13CH Desktop (Reference Class)',
      brand: target >= 120000 ? 'Lenovo India' : 'ASUS India',
      priceInr: Math.round((target * 1.12) / 100) * 100,
      retailer: 'Flipkart / Brand Store (Reference)',
      cpu: target >= 120000 ? 'Ryzen 7 7700 / i7 Class' : 'Core i5-13400F Class',
      gpu: target >= 120000 ? 'RTX 4070 Super OEM' : 'RTX 4060 8GB',
      ram: '16GB DDR5 (Verify 1x16 vs 2x8)',
      storage: '1TB Gen4 OEM SSD',
      psuQuality: '550W–650W OEM Bronze PSU',
      motherboardQuality: 'OEM B-series board with basic heatsink & restricted fan tuning',
      upgradeabilityScore: 6,
      performanceSummary: 'Reasonable everyday performance, though case thermals vary under long loads',
      warrantyNotes: '1-Year Brand Onsite Warranty',
      pros: ['Clean out-of-box setup & licensed Windows included', 'EMI and card offers often available online', 'Decent standard ATX compatibility on higher Legion models'],
      cons: ['Noticeably pricier than buying individual components', 'Shorter 1-year system warranty vs 3–7 year component warranties', 'Limited RAM/storage flexibility at purchase'],
    },
    {
      name: 'Indian Boutique Custom SI Pre-Assembled Rig (Reference Class)',
      brand: 'Boutique Indian SI (e.g. Ant PC / TheMVP / Bitkart Class)',
      priceInr: Math.round((target * 1.06) / 100) * 100,
      retailer: 'Direct SI Website (Reference)',
      cpu: cpuComp?.name || 'Retail Boxed CPU',
      gpu: gpuComp?.name || 'Retail Boxed GPU',
      ram: 'Dual-Channel Retail RAM Kit',
      storage: '1TB Retail Gen4 NVMe',
      psuQuality: 'Standard Retail Bronze/Gold PSU',
      motherboardQuality: 'Standard Retail Motherboard',
      upgradeabilityScore: 9,
      performanceSummary: 'Matches custom build performance closely with an added assembly & shipping fee',
      warrantyNotes: 'Individual brand part warranties (3–7 yrs) + SI assembly support',
      pros: ['Uses standard upgradeable retail parts', 'Arrives assembled and stress-tested', 'No proprietary OEM lock-in'],
      cons: ['Typically adds ₹4,000–₹8,000 assembly/shipping premium', 'Transit risk during courier delivery if GPU not packed separately', 'Always verify exact PSU & SSD models before paying'],
    },
  ];

  const winner = priority === 'ease_of_use' ? 'prebuilt' : 'custom';

  return {
    customBuildSummary: {
      totalOnlineInr: build.totalOnlinePrice,
      totalOfflineTargetInr: build.totalOfflineLow,
      upgradeabilityScore: 10,
      componentQualityScore: 9.2,
      psuGrade: `${psuComp?.name || 'Verified Branded PSU'} (${psuComp?.psuTier || 'DC-to-DC'})`,
      motherboardGrade: `${moboComp?.name || 'Retail Motherboard'} (Standard ATX/mATX)`,
    },
    prebuilts,
    comparisonRows: [
      {
        dimension: 'Approximate Cost (INR)',
        customBuild: `${formatINR(build.totalOnlinePrice)} online ref. (${formatINR(build.totalOfflineLow)}–${formatINR(build.totalOfflineHigh)} offline est.)`,
        prebuiltAverage: `~${formatINR(Math.round(target * 1.09))} (OEM retail reference)`,
        winner: 'custom',
      },
      {
        dimension: 'PSU & Motherboard Quality',
        customBuild: `${psuComp?.psuTier || 'Retail Branded PSU'} + Standard Retail Board`,
        prebuiltAverage: 'Often OEM-grade PSU & locked-BIOS motherboard',
        winner: 'custom',
      },
      {
        dimension: 'Upgradeability',
        customBuild: 'Standard ATX/mATX — easy GPU, RAM, SSD & PSU swaps',
        prebuiltAverage: 'OEM cases/PSUs often restrict future upgrades',
        winner: 'custom',
      },
      {
        dimension: 'Warranty Structure',
        customBuild: '3 to 7 years individual manufacturer warranties (with GST invoice)',
        prebuiltAverage: 'Usually 1-year single-point onsite warranty',
        winner: 'tie',
      },
      {
        dimension: 'Out-of-Box Convenience',
        customBuild: 'Requires self-assembly or hiring a qualified technician',
        prebuiltAverage: 'Plug-and-play delivery with OS pre-installed',
        winner: 'prebuilt',
      },
    ],
    recommendation: {
      winner,
      priorityMatch:
        priority === 'ease_of_use'
          ? 'Ease of Use & Single-Point Setup'
          : priority === 'budget'
          ? 'Maximum Value per Rupee'
          : 'Performance & Long-Term Quality',
      headline:
        winner === 'custom'
          ? 'Custom Build Wins on Component Quality, Upgradeability & Value'
          : 'A Retail-Part Boutique SI Pre-Built Fits Your Ease-of-Use Priority Best',
      buddyVerdict:
        winner === 'custom'
          ? 'Mere hisab se brand-name OEM pre-built ki jagah custom parts lena better rahega — iske fayde ye hain ki tumhe trusted branded PSU, dual-channel RAM, 3–7 saal individual warranty aur clean upgrade path milta hai. Assembly khud nahi karni toh qualified local technician ya retail-part SI se assemble karwa lo.'
          : 'Agar tum bilkul zero assembly tension aur plug-and-play setup chahte ho, toh boutique retail-part SI (jo standard parts use kare) ya extended warranty wala pre-built consider karo — bas payment se pehle exact PSU aur RAM configuration zaroor verify kar lena.',
      whenToPickCustom:
        'Choose custom components when you want better PSU/motherboard quality, full upgrade flexibility, and stronger hardware per rupee.',
      whenToPickPrebuilt:
        'Choose a pre-built only when 1-click plug-and-play delivery or single-brand 1-year onsite support matters more than long-term upgradeability.',
      estimated3YearValueNote:
        'Standard retail components avoid proprietary replacement costs when upgrading GPU/RAM over 3+ years (actual savings vary by upgrade cycle).',
    },
    groundingSources: [],
    researchedLive: false,
    dataStatusLabel: 'Sample / Reference Comparison — Tap "Run Live Web Research" to verify current listings',
  };
}
