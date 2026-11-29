import type { LanguageCode } from '../types/pc.ts';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'hinglish', label: 'Hinglish', nativeLabel: 'Hinglish (Default)' },
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'हिन्दी (Hindi)', nativeLabel: 'हिन्दी (Hindi)' },
  { code: 'ta', label: 'தமிழ் (Tamil)', nativeLabel: 'தமிழ் (Tamil)' },
  { code: 'te', label: 'తెలుగు (Telugu)', nativeLabel: 'తెలుగు (Telugu)' },
  { code: 'bn', label: 'বাংলা (Bengali)', nativeLabel: 'বাংলা (Bengali)' },
  { code: 'mr', label: 'मराठी (Marathi)', nativeLabel: 'मराठी (Marathi)' },
  { code: 'gu', label: 'ગુજરાતી (Gujarati)', nativeLabel: 'ગુજરાતી (Gujarati)' },
  { code: 'kn', label: 'ಕನ್ನಡ (Kannada)', nativeLabel: 'ಕನ್ನಡ (Kannada)' },
];

export interface UseCaseTranslation {
  shortTitle: string;
  description: string;
}

export interface UIStrings {
  welcomeHook: string;
  welcomeSub: string;
  opinionatedPrefix: string;
  shopkeeperTitle: string;
  shopkeeperSubtitle: string;
  navUseBudget: string;
  navBuildPrices: string;
  navNearbyShops: string;
  navNewsRadar: string;
  navShopkeeperCare: string;
  askBuddyCta: string;
  askCareCta: string;
  signInGateTitle: string;
  signInGateSub: string;
  safetyTitle: string;
  safetyBody: string;
  disclaimerBody: string;
  proBadgeCta: string;
  saveBuildCta: string;
  onlineEstimate: string;
  offlineEstimate: string;
  estimatedSavings: string;
  compatibilityOk: string;
  wattageHeadroom: string;
  futureUpgradeTitle: string;
  futureUpgradeNote: string;
  futureUpgradeSwapCta: string;
  futureUpgradeWhyLabel: string;
  topStatusFromTop: string;
  step1Label: string;
  step1Heading: string;
  step1MultiHint: string;
  clearAllLabel: string;
  selectedCountLabel: string;
  step2Label: string;
  step2Heading: string;
  targetBudgetLabel: string;
  maxSavingsLabel: string;
  maxPerfLabel: string;
  step3Label: string;
  step3Heading: string;
  startFreshLabel: string;
  updateRefreshBuildLabel: string;
  show10ComponentsCta: string;
  customizeBuildCta: string;
  prepareShopkeeperSlipCta: string;
  whyThisPickLabel: string;
  alreadyOwnLabel: string;
  sortLabel: string;
  sortDefaultOrder: string;
  sortPriceHighLow: string;
  sortPriceLowHigh: string;
  sortCoreTowerOnly: string;
  whatToTellShopkeeper: string;
  mandatoryChecksTitle: string;
  partSwapTrapsTitle: string;
  copyWhatsAppCta: string;
  copiedWhatsAppCta: string;
  printPdfSheetCta: string;
  noHumanInboxNotice: string;
  pcBuddyGreeting: string;
  pcCareGreeting: string;
  shopkeeperBargainingScripts: (offlineLow: string, offlineHigh: string) => string[];
  shopkeeperMandatoryChecks: string[];
  shopkeeperPartSwapTraps: string[];
  useCaseLabels: Record<string, UseCaseTranslation>;
}

const USE_CASES_EN: Record<string, UseCaseTranslation> = {
  competitive_fps: { shortTitle: 'Competitive FPS', description: 'Esports shooters like Valorant, CS2, Apex focused on low latency & steady frames.' },
  aaa_gaming: { shortTitle: 'AAA Gaming', description: 'Modern single-player titles like Cyberpunk 2077, Wukong, RDR2 at realistic settings.' },
  '4k_raytracing': { shortTitle: '4K + Ray Tracing', description: 'High-resolution gaming with DLSS/FSR upscaling and ray tracing on higher budgets.' },
  youtube_editing: { shortTitle: 'Video Editing', description: '1080p/4K timelines in Premiere Pro, DaVinci Resolve, and After Effects.' },
  '3d_blender_vfx': { shortTitle: '3D & Blender', description: 'Blender Cycles, Cinema 4D, Houdini, and Unreal cinematics.' },
  local_ai_llm: { shortTitle: 'Local AI & LLMs', description: 'Quantized local LLMs, ComfyUI image workflows, and PyTorch CUDA.' },
  coding_docker: { shortTitle: 'Coding & Docker', description: 'Android Studio, Docker containers, WSL2, backend & full-stack builds.' },
  stock_trading: { shortTitle: 'Stock Trading', description: 'Responsive charting across 2–4 displays with reliable UPS backup.' },
  streaming_gaming: { shortTitle: 'Streaming + Gaming', description: 'Play and stream via OBS NVENC/AV1 simultaneously without CPU lag.' },
  architecture_cad: { shortTitle: 'CAD & Architecture', description: 'AutoCAD drafting, Revit BIM, SketchUp, Lumion, and V-Ray renders.' },
  graphic_design: { shortTitle: 'Design & UI/UX', description: 'Figma, Photoshop, Illustrator, InDesign on an sRGB-accurate IPS display.' },
  music_production: { shortTitle: 'Music & DAWs', description: 'FL Studio, Ableton Live, Cubase with quiet cooling & multi-core CPU.' },
  office_tally_excel: { shortTitle: 'Office & Tally', description: 'TallyPrime, large Excel sheets, GST billing, and daily multitasking.' },
  student_allrounder: { shortTitle: 'Student All-Rounder', description: 'Online lectures, Python/Java/Web dev, assignments & casual games.' },
  home_media_nas: { shortTitle: 'Plex & Home NAS', description: 'Low-power 24x7 Jellyfin/Plex streaming with reliable bulk storage.' },
  family_home_pc: { shortTitle: 'Family Home PC', description: 'Online banking, video calls, schoolwork, and quiet long-life reliability.' },
  photo_lightroom: { shortTitle: 'Photo & Lightroom', description: 'RAW batch exports, AI Denoise, and Photoshop masking for photographers.' },
  game_dev_ue5: { shortTitle: 'Game Dev (UE5)', description: 'Unreal Engine 5 shader compilation, 3D viewports, C++/C# builds.' },
};

const USE_CASES_HINGLISH: Record<string, UseCaseTranslation> = {
  competitive_fps: { shortTitle: 'Competitive FPS', description: 'Valorant, CS2, Apex ke liye fast CPU aur smooth frame pacing.' },
  aaa_gaming: { shortTitle: 'AAA Gaming', description: 'Cyberpunk 2077, Wukong, RDR2 jaise modern games realistic settings par.' },
  '4k_raytracing': { shortTitle: '4K + Ray Tracing', description: 'High budget mein DLSS/FSR upscaling ke saath 4K aur Ray Tracing.' },
  youtube_editing: { shortTitle: 'Video Editing', description: 'Premiere Pro, DaVinci Resolve aur After Effects mein 1080p/4K editing.' },
  '3d_blender_vfx': { shortTitle: '3D & Blender', description: 'Blender Cycles, Cinema 4D, Houdini aur Unreal cinematics rendering.' },
  local_ai_llm: { shortTitle: 'Local AI & LLMs', description: 'Local quantized LLMs, ComfyUI image generation aur PyTorch CUDA.' },
  coding_docker: { shortTitle: 'Coding & Docker', description: 'Android Studio, Docker containers, WSL2 aur full-stack development.' },
  stock_trading: { shortTitle: 'Stock Trading', description: '2–4 monitors par fast charts aur power-cut ke liye UPS protection.' },
  streaming_gaming: { shortTitle: 'Streaming + Gaming', description: 'Ek hi PC par gaming + OBS NVENC/AV1 streaming bina lag ke.' },
  architecture_cad: { shortTitle: 'CAD & Architecture', description: 'AutoCAD, Revit BIM, SketchUp, Lumion aur V-Ray walkthroughs.' },
  graphic_design: { shortTitle: 'Design & UI/UX', description: 'Figma, Photoshop, Illustrator aur color-accurate IPS monitor workflow.' },
  music_production: { shortTitle: 'Music & DAWs', description: 'FL Studio, Ableton, Cubase — silent cooling aur strong multi-core CPU.' },
  office_tally_excel: { shortTitle: 'Office & Tally', description: 'TallyPrime, heavy Excel files, GST billing aur smooth daily office work.' },
  student_allrounder: { shortTitle: 'Student All-Rounder', description: 'Classes, coding basics, college projects aur light casual gaming.' },
  home_media_nas: { shortTitle: 'Plex & Home NAS', description: 'Low-wattage 24x7 Jellyfin/Plex server aur bulk media storage.' },
  family_home_pc: { shortTitle: 'Family Home PC', description: 'Banking, video calls, homework aur lambi life wala quiet ghar ka PC.' },
  photo_lightroom: { shortTitle: 'Photo & Lightroom', description: 'RAW batch exports, AI Denoise aur fast Photoshop masking.' },
  game_dev_ue5: { shortTitle: 'Game Dev (UE5)', description: 'UE5 shader compilation, 3D viewports aur C++/C# game builds.' },
};

const USE_CASES_HI: Record<string, UseCaseTranslation> = {
  competitive_fps: { shortTitle: 'कॉम्पिटिटिव FPS गेमिंग', description: 'Valorant, CS2 जैसे गेम्स के लिए तेज़ CPU और स्मूद फ्रेम पेसिंग।' },
  aaa_gaming: { shortTitle: 'AAA स्टोरी गेमिंग', description: 'आधुनिक सिंगल-प्लेयर गेम्स के लिए संतुलित GPU और VRAM परफॉर्मेंस।' },
  '4k_raytracing': { shortTitle: '4K व रे-ट्रेसिंग', description: 'उच्च बजट में DLSS/FSR के साथ 4K गेमिंग और रे-ट्रेसिंग।' },
  youtube_editing: { shortTitle: 'वीडियो एडिटिंग', description: 'Premiere Pro और DaVinci Resolve में 1080p/4K टाइमलाइन व एक्सपोर्ट।' },
  '3d_blender_vfx': { shortTitle: '3D और Blender VFX', description: 'Blender Cycles, Cinema 4D और 3D रेंडरिंग के लिए CUDA शक्ति।' },
  local_ai_llm: { shortTitle: 'लोकल AI व LLM', description: 'लोकल LLM मॉडल, ComfyUI और PyTorch CUDA के लिए अधिक VRAM।' },
  coding_docker: { shortTitle: 'कोडिंग और Docker', description: 'Android Studio, Docker, WSL2 और मल्टी-सर्विस सॉफ्टवेयर डेवलपमेंट।' },
  stock_trading: { shortTitle: 'स्टॉक ट्रेडिंग', description: 'मल्टी-मॉनिटर चार्टिंग और बिजली कटौती से सुरक्षा के लिए UPS।' },
  streaming_gaming: { shortTitle: 'स्ट्रीमिंग + गेमिंग', description: 'एक ही PC पर OBS NVENC/AV1 के साथ स्मूद गेमिंग और लाइव स्ट्रीम।' },
  architecture_cad: { shortTitle: 'CAD और आर्किटेक्चर', description: 'AutoCAD, Revit, SketchUp और Lumion/V-Ray रेंडरिंग।' },
  graphic_design: { shortTitle: 'ग्राफिक डिज़ाइन / UI-UX', description: 'Photoshop, Figma और Illustrator के लिए तेज़ RAM व सटीक रंग।' },
  music_production: { shortTitle: 'म्यूज़िक प्रोडक्शन', description: 'FL Studio, Ableton और शांत कूलिंग के साथ मल्टी-कोर प्रोसेसिंग।' },
  office_tally_excel: { shortTitle: 'ऑफिस और Tally', description: 'TallyPrime, बड़े Excel शीट, GST बिलिंग और रोज़मर्रा का काम।' },
  student_allrounder: { shortTitle: 'स्टूडेंट ऑल-राउंडर', description: 'ऑनलाइन क्लास, कोडिंग, असाइनमेंट और हल्की गेमिंग।' },
  home_media_nas: { shortTitle: 'होम मीडिया / NAS', description: 'कम बिजली में 24x7 Plex/Jellyfin सर्वर और बड़ी स्टोरेज।' },
  family_home_pc: { shortTitle: 'फैमिली होम PC', description: 'बैंकिंग, वीडियो कॉल, पढ़ाई और टिकाऊ घरेलू उपयोग।' },
  photo_lightroom: { shortTitle: 'फोटो और Lightroom', description: 'RAW बैच एक्सपोर्ट, AI Denoise और Photoshop एडिटिंग।' },
  game_dev_ue5: { shortTitle: 'गेम डेवलपमेंट (UE5)', description: 'Unreal Engine 5 शेडर कम्पाइल, 3D व्यूपोर्ट और C++ बिल्ड।' },
};

const USE_CASES_TA: Record<string, UseCaseTranslation> = {
  competitive_fps: { shortTitle: 'போட்டி FPS கேமிங்', description: 'Valorant, CS2 போன்ற கேம்களுக்கு குறைந்த லேட்டன்சி மற்றும் வேகமான CPU.' },
  aaa_gaming: { shortTitle: 'AAA கேமிங்', description: 'நவீன AAA கேம்களுக்கு சிறந்த GPU மற்றும் போதுமான VRAM.' },
  '4k_raytracing': { shortTitle: '4K + ரே டிரேசிங்', description: 'அதிக பட்ஜெட்டில் DLSS/FSR உடன் 4K கேமிங்.' },
  youtube_editing: { shortTitle: 'வீடியோ எடிட்டிங்', description: 'Premiere Pro & DaVinci Resolve 1080p/4K எடிட்டிங்.' },
  '3d_blender_vfx': { shortTitle: '3D & Blender', description: 'Blender Cycles மற்றும் 3D ரெண்டரிங் பணிகள்.' },
  local_ai_llm: { shortTitle: 'லோக்கல் AI & LLM', description: 'லோக்கல் LLM, ComfyUI மற்றும் CUDA வேலைகள்.' },
  coding_docker: { shortTitle: 'கோடிங் & Docker', description: 'Android Studio, Docker மற்றும் முழு மென்பொருள் உருவாக்கம்.' },
  stock_trading: { shortTitle: 'பங்கு வர்த்தகம்', description: 'பல திரைகள் மற்றும் UPS மின் பாதுகாப்பு.' },
  streaming_gaming: { shortTitle: 'ஸ்ட்ரீமிங் + கேமிங்', description: 'ஒரே PC-இல் OBS ஸ்ட்ரீமிங் மற்றும் கேமிங்.' },
  architecture_cad: { shortTitle: 'CAD & கட்டிடக்கலை', description: 'AutoCAD, Revit, SketchUp மற்றும் V-Ray.' },
  graphic_design: { shortTitle: 'டிசைன் & UI/UX', description: 'Figma, Photoshop மற்றும் Illustrator வேலைகள்.' },
  music_production: { shortTitle: 'இசை தயாரிப்பு', description: 'FL Studio, Ableton மற்றும் அமைதியான கூலிங்.' },
  office_tally_excel: { shortTitle: 'அலுவலகம் & Tally', description: 'TallyPrime, Excel மற்றும் தினசரி அலுவலக பணிகள்.' },
  student_allrounder: { shortTitle: 'மாணவர் PC', description: 'ஆன்லைன் வகுப்பு, கோடிங் மற்றும் கல்விப் பணிகள்.' },
  home_media_nas: { shortTitle: 'ஹோம் மீடியா / NAS', description: 'குறைந்த மின்சாரத்தில் 24x7 Plex/Jellyfin.' },
  family_home_pc: { shortTitle: 'குடும்ப PC', description: 'வங்கி, வீடியோ கால் மற்றும் நீண்ட ஆயுள்.' },
  photo_lightroom: { shortTitle: 'போட்டோ & Lightroom', description: 'RAW எக்ஸ்போர்ட் மற்றும் AI Denoise.' },
  game_dev_ue5: { shortTitle: 'கேம் டெவ் (UE5)', description: 'Unreal Engine 5 மற்றும் 3D கேம் உருவாக்கம்.' },
};

const USE_CASES_TE: Record<string, UseCaseTranslation> = {
  competitive_fps: { shortTitle: 'కాంపిటీటివ్ FPS', description: 'Valorant, CS2 వంటి గేమ్స్ కోసం వేగవంతమైన CPU & స్మూత్ ఫ్రేమ్స్.' },
  aaa_gaming: { shortTitle: 'AAA గేమింగ్', description: 'ఆధునిక సింగిల్-ప్లేయర్ గేమ్స్ కోసం బలమైన GPU & VRAM.' },
  '4k_raytracing': { shortTitle: '4K + రే ట్రేసింగ్', description: 'అధిక బడ్జెట్‌లో DLSS/FSR తో 4K గేమింగ్.' },
  youtube_editing: { shortTitle: 'వీడియో ఎడిటింగ్', description: 'Premiere Pro, DaVinci Resolve 1080p/4K ఎడిటింగ్.' },
  '3d_blender_vfx': { shortTitle: '3D & Blender', description: 'Blender Cycles మరియు 3D VFX రెండరింగ్.' },
  local_ai_llm: { shortTitle: 'లోకల్ AI & LLMs', description: 'లోకల్ LLM మోడల్స్, ComfyUI & PyTorch CUDA.' },
  coding_docker: { shortTitle: 'కోడింగ్ & Docker', description: 'Android Studio, Docker & సాఫ్ట్‌వేర్ డెవలప్‌మెంట్.' },
  stock_trading: { shortTitle: 'స్టాక్ ట్రేడింగ్', description: 'మల్టీ-మానిటర్ చార్టింగ్ & UPS పవర్ బ్యాకప్.' },
  streaming_gaming: { shortTitle: 'స్ట్రీమింగ్ + గేమింగ్', description: 'ఒకే PC లో OBS స్ట్రీమింగ్ మరియు గేమింగ్.' },
  architecture_cad: { shortTitle: 'CAD & ఆర్కిటెక్చర్', description: 'AutoCAD, Revit, SketchUp & V-Ray.' },
  graphic_design: { shortTitle: 'డిజైన్ & UI/UX', description: 'Figma, Photoshop, Illustrator వర్క్‌ఫ్లో.' },
  music_production: { shortTitle: 'మ్యూజిక్ & DAWs', description: 'FL Studio, Ableton కోసం తక్కువ శబ్దం & ఎక్కువ కోర్లు.' },
  office_tally_excel: { shortTitle: 'ఆఫీస్ & Tally', description: 'TallyPrime, Excel & రోజువారీ ఆఫీస్ పనులు.' },
  student_allrounder: { shortTitle: 'స్టూడెంట్ PC', description: 'ఆన్‌లైన్ క్లాసులు, కోడింగ్ & ప్రాజెక్టులు.' },
  home_media_nas: { shortTitle: 'హోమ్ మీడియా / NAS', description: 'తక్కువ విద్యుత్‌తో 24x7 Plex/Jellyfin సర్వర్.' },
  family_home_pc: { shortTitle: 'ఫ్యామిలీ హోమ్ PC', description: 'బ్యాంకింగ్, వీడియో కాల్స్ & దీర్ఘకాల మన్నిక.' },
  photo_lightroom: { shortTitle: 'ఫోటో & Lightroom', description: 'RAW బ్యాచ్ ఎక్స్‌పోర్ట్ & Photoshop ఎడిటింగ్.' },
  game_dev_ue5: { shortTitle: 'గేమ్ డెవ్ (UE5)', description: 'Unreal Engine 5 & 3D గేమ్ బిల్డ్స్.' },
};

const USE_CASES_BN: Record<string, UseCaseTranslation> = {
  competitive_fps: { shortTitle: 'কম্পিটিটিভ FPS', description: 'Valorant, CS2 গেমের জন্য ফাস্ট CPU ও স্মুথ ফ্রেম।' },
  aaa_gaming: { shortTitle: 'AAA গেমিং', description: 'আধুনিক AAA গেমের জন্য শক্তিশালী GPU ও VRAM।' },
  '4k_raytracing': { shortTitle: '4K + রে ট্রেসিং', description: 'উচ্চ বাজেটে DLSS/FSR সহ 4K গেমিং।' },
  youtube_editing: { shortTitle: 'ভিডিও এডিটিং', description: 'Premiere Pro ও DaVinci Resolve 1080p/4K এডিটিং।' },
  '3d_blender_vfx': { shortTitle: '3D ও Blender', description: 'Blender Cycles ও 3D VFX রেন্ডারিং।' },
  local_ai_llm: { shortTitle: 'লোকাল AI ও LLM', description: 'লোকাল LLM, ComfyUI এবং PyTorch CUDA।' },
  coding_docker: { shortTitle: 'কোডিং ও Docker', description: 'Android Studio, Docker এবং ফুল-স্ট্যাক ডেভেলপমেন্ট।' },
  stock_trading: { shortTitle: 'স্টক ট্রেডিং', description: 'মাল্টি-মনিটর চার্ট এবং UPS ব্যাকআপ।' },
  streaming_gaming: { shortTitle: 'স্ট্রিমিং + গেমিং', description: 'একই PC-তে OBS স্ট্রিমিং ও গেমিং।' },
  architecture_cad: { shortTitle: 'CAD ও আর্কিটেকচার', description: 'AutoCAD, Revit, SketchUp ও V-Ray।' },
  graphic_design: { shortTitle: 'ডিজাইন ও UI/UX', description: 'Figma, Photoshop এবং Illustrator।' },
  music_production: { shortTitle: 'মিউজিক ও DAW', description: 'FL Studio, Ableton ও শান্ত কুলিং।' },
  office_tally_excel: { shortTitle: 'অফিস ও Tally', description: 'TallyPrime, Excel এবং দৈনন্দিন অফিস কাজ।' },
  student_allrounder: { shortTitle: 'স্টুডেন্ট PC', description: 'অনলাইন ক্লাস, কোডিং ও অ্যাসাইনমেন্ট।' },
  home_media_nas: { shortTitle: 'হোম মিডিয়া / NAS', description: 'কম বিদ্যুতে 24x7 Plex/Jellyfin সার্ভার।' },
  family_home_pc: { shortTitle: 'ফ্যামিলি হোম PC', description: 'ব্যাংকিং, ভিডিও কল এবং টেকসই হোম ব্যবহার।' },
  photo_lightroom: { shortTitle: 'ফটো ও Lightroom', description: 'RAW এক্সপোর্ট ও AI Denoise।' },
  game_dev_ue5: { shortTitle: 'গেম ডেভ (UE5)', description: 'Unreal Engine 5 শেডার ও 3D বিল্ড।' },
};

const USE_CASES_MR: Record<string, UseCaseTranslation> = {
  competitive_fps: { shortTitle: 'कॉम्पिटिटिव्ह FPS', description: 'Valorant, CS2 साठी वेगवान CPU आणि स्मूद फ्रेम्स.' },
  aaa_gaming: { shortTitle: 'AAA गेमिंग', description: 'आधुनिक AAA गेम्ससाठी मजबूत GPU आणि VRAM.' },
  '4k_raytracing': { shortTitle: '4K + रे ट्रेसिंग', description: 'उच्च बजेटमध्ये DLSS/FSR सह 4K गेमिंग.' },
  youtube_editing: { shortTitle: 'व्हिडिओ एडिटिंग', description: 'Premiere Pro व DaVinci Resolve 1080p/4K एडिटिंग.' },
  '3d_blender_vfx': { shortTitle: '3D व Blender', description: 'Blender Cycles आणि 3D रेंडरिंग कामे.' },
  local_ai_llm: { shortTitle: 'लोकल AI व LLM', description: 'लोकल LLM, ComfyUI आणि PyTorch CUDA.' },
  coding_docker: { shortTitle: 'कोडिंग व Docker', description: 'Android Studio, Docker आणि सॉफ्टवेअर डेव्हलपमेंट.' },
  stock_trading: { shortTitle: 'स्टॉक ट्रेडिंग', description: 'मल्टी-मॉनिटर चार्टिंग आणि UPS बॅकअप.' },
  streaming_gaming: { shortTitle: 'स्ट्रीमिंग + गेमिंग', description: 'एकाच PC वर OBS स्ट्रीमिंग आणि गेमिंग.' },
  architecture_cad: { shortTitle: 'CAD व आर्किटेक्चर', description: 'AutoCAD, Revit, SketchUp व V-Ray.' },
  graphic_design: { shortTitle: 'डिझाइन व UI/UX', description: 'Figma, Photoshop आणि Illustrator.' },
  music_production: { shortTitle: 'म्युझिक व DAWs', description: 'FL Studio, Ableton साठी शांत कूलिंग.' },
  office_tally_excel: { shortTitle: 'ऑफिस व Tally', description: 'TallyPrime, Excel आणि दैनंदिन ऑफिस काम.' },
  student_allrounder: { shortTitle: 'स्टुडंट PC', description: 'ऑनलाइन क्लास, कोडिंग आणि प्रोजेक्ट्स.' },
  home_media_nas: { shortTitle: 'होम मीडिया / NAS', description: 'कमी विजेत 24x7 Plex/Jellyfin सर्व्हर.' },
  family_home_pc: { shortTitle: 'फॅमिली होम PC', description: 'बँकिंग, व्हिडिओ कॉल आणि दीर्घकाळ टिकणारा PC.' },
  photo_lightroom: { shortTitle: 'फोटो व Lightroom', description: 'RAW बॅच एक्सपोर्ट आणि AI Denoise.' },
  game_dev_ue5: { shortTitle: 'गेम डेव्ह (UE5)', description: 'Unreal Engine 5 आणि 3D गेम बिल्ड्स.' },
};

const USE_CASES_GU: Record<string, UseCaseTranslation> = {
  competitive_fps: { shortTitle: 'કોમ્પિટિટિવ FPS', description: 'Valorant, CS2 માટે ફાસ્ટ CPU અને સ્મૂધ ફ્રેમ્સ.' },
  aaa_gaming: { shortTitle: 'AAA ગેમિંગ', description: 'આધુનિક AAA ગેમ્સ માટે સારું GPU અને VRAM.' },
  '4k_raytracing': { shortTitle: '4K + રે ટ્રેસિંગ', description: 'ઊંચા બજેટમાં DLSS/FSR સાથે 4K ગેમિંગ.' },
  youtube_editing: { shortTitle: 'વિડિયો એડિટિંગ', description: 'Premiere Pro અને DaVinci Resolve 1080p/4K એડિટિંગ.' },
  '3d_blender_vfx': { shortTitle: '3D અને Blender', description: 'Blender Cycles અને 3D VFX રેન્ડરિંગ.' },
  local_ai_llm: { shortTitle: 'લોકલ AI અને LLM', description: 'લોકલ LLM, ComfyUI અને PyTorch CUDA.' },
  coding_docker: { shortTitle: 'કોડિંગ અને Docker', description: 'Android Studio, Docker અને સોફ્ટવેર ડેવલપમેન્ટ.' },
  stock_trading: { shortTitle: 'સ્ટોક ટ્રેડિંગ', description: 'મલ્ટી-મોનિટર ચાર્ટિંગ અને UPS બેકઅપ.' },
  streaming_gaming: { shortTitle: 'સ્ટ્રીમિંગ + ગેમિંગ', description: 'એક જ PC પર OBS સ્ટ્રીમિંગ અને ગેમિંગ.' },
  architecture_cad: { shortTitle: 'CAD અને આર્કિટેક્ચર', description: 'AutoCAD, Revit, SketchUp અને V-Ray.' },
  graphic_design: { shortTitle: 'ડિઝાઇન અને UI/UX', description: 'Figma, Photoshop અને Illustrator.' },
  music_production: { shortTitle: 'મ્યુઝિક અને DAWs', description: 'FL Studio, Ableton માટે શાંત કૂલિંગ.' },
  office_tally_excel: { shortTitle: 'ઓફિસ અને Tally', description: 'TallyPrime, Excel અને રોજિંદા ઓફિસ કામ.' },
  student_allrounder: { shortTitle: 'સ્ટુડન્ટ PC', description: 'ઓનલાઇન ક્લાસ, કોડિંગ અને પ્રોજેક્ટ્સ.' },
  home_media_nas: { shortTitle: 'હોમ મીડિયા / NAS', description: 'ઓછી વીજળીમાં 24x7 Plex/Jellyfin સર્વર.' },
  family_home_pc: { shortTitle: 'ફેમિલી હોમ PC', description: 'બેંકિંગ, વિડિયો કોલ અને ટકાઉ ઘરેલું ઉપયોગ.' },
  photo_lightroom: { shortTitle: 'ફોટો અને Lightroom', description: 'RAW બેચ એક્સપોર્ટ અને AI Denoise.' },
  game_dev_ue5: { shortTitle: 'ગેમ ડેવ (UE5)', description: 'Unreal Engine 5 અને 3D ગેમ બિલ્ડ્સ.' },
};

const HINGLISH: UIStrings = {
  welcomeHook: 'Hello! PC banana hai kya? Par kuch pata nahi? Koi baat nahi, main hoon na!',
  welcomeSub:
    'Apna kaam aur budget choose karo — PC Buddy honest specs, transparent reference margins, nearby shops aur shopkeeper checklist step-by-step ready karega.',
  opinionatedPrefix: 'Mere hisab se ye nahi, ye lena chahiye — iske fayde ye hain:',
  shopkeeperTitle: 'Dukaandar ko ye sab bol dena, theek hai?',
  shopkeeperSubtitle:
    'Exact model numbers, approximate 18% GST offline range, sealed-box & serial checks — bina darr ke local market ya online kharido.',
  navUseBudget: 'Use & Budget',
  navBuildPrices: 'Build & Prices',
  navNearbyShops: 'Nearby Shops',
  navNewsRadar: 'News Radar',
  navShopkeeperCare: 'Shopkeeper & Care',
  askBuddyCta: 'Ask PC Buddy',
  askCareCta: 'PC Care AI',
  signInGateTitle: 'Free account sign in karo aur apna complete PC build + shopkeeper wishlist unlock karo — 100% free forever!',
  signInGateSub:
    'Koi 1-day trial ya paywall nahi. Ek baar sign in karo aur mahino tak apna PC plan, wishlist aur alerts save rakho.',
  safetyTitle: '⚠️ Your Safety Is First — Please Double-Check Everything',
  safetyBody:
    'Ye website sirf ek informational guide hai jo aapko individual PC raw materials/components choose aur source karne mein madad karti hai. Hum parts assemble, sell, ya physically inspect nahi karte. Payment se pehle exact model compatibility, box seals, serial numbers, warranty terms aur official specifications khud double-check karein. PC ko hamesha dry, static-free surface par safely assemble karein — ya kisi qualified technician ki madad lein — taaki electrical shock ya hardware damage na ho.',
  disclaimerBody:
    'PC Buddy estimates hardware specs aur reference benchmarks par based hain — actual FPS, thermals aur shop prices game/app version, settings, room temperature aur seller par depend karte hain. Payment se pehle live prices, warranty terms aur official specs zaroor check karein.',
  proBadgeCta: 'Build Pass (₹99 One-Time)',
  saveBuildCta: 'Save Wishlist',
  onlineEstimate: 'Online Reference Estimate',
  offlineEstimate: 'Local Offline Range (Incl. 18% GST)',
  estimatedSavings: 'Approx. Offline Margin',
  compatibilityOk: 'Socket, RAM & PSU Checked',
  wattageHeadroom: 'Estimated Peak Draw',
  futureUpgradeTitle: 'Future-Proof Upgrade Comparison',
  futureUpgradeNote:
    'Ye build abhi ke liye perfect hai, magar future mein agar upgrade karna hoga toh performance ke liye extra cost na deni pade, isliye ye lena better option hoga:',
  futureUpgradeSwapCta: 'Swap Into My Build & Wishlist',
  futureUpgradeWhyLabel: 'Future mein paisa kaise bachega:',
  topStatusFromTop: 'top se dekhein',
  step1Label: 'Step 1 of 3',
  step1Heading: 'PC Kis Kaam Ke Liye Chahiye? (1 ya Multiple Select Karein)',
  step1MultiHint: 'Aap ek se zyada kaam select kar sakte ho (jaise Gaming + Video Editing + Coding).',
  clearAllLabel: 'Clear All',
  selectedCountLabel: 'Selected',
  step2Label: 'Step 2 of 3',
  step2Heading: 'Budget & Performance vs. Savings',
  targetBudgetLabel: 'Target Budget',
  maxSavingsLabel: 'Maximum Savings',
  maxPerfLabel: 'Maximum Performance',
  step3Label: 'Step 3 of 3',
  step3Heading: '16 Customization Preferences & Spare Parts',
  startFreshLabel: 'Start Fresh / Reset',
  updateRefreshBuildLabel: 'Update / Refresh Build',
  show10ComponentsCta: 'Show 10 Components → Shopkeeper Slip',
  customizeBuildCta: 'Customize 10 Parts & Prices',
  prepareShopkeeperSlipCta: 'Prepare Shopkeeper Slip / Ready for Shop',
  whyThisPickLabel: 'Ye pick kyun:',
  alreadyOwnLabel: 'Already Own',
  sortLabel: 'Sort / Filter:',
  sortDefaultOrder: 'Slot Order (1–10)',
  sortPriceHighLow: 'Price: High → Low',
  sortPriceLowHigh: 'Price: Low → High',
  sortCoreTowerOnly: 'Core Tower Only',
  whatToTellShopkeeper: 'Dukaandar ko kya bolna hai',
  mandatoryChecksTitle: 'Final Payment Se Pehle Mandatory Checks',
  partSwapTrapsTitle: 'Common Part-Swap Traps Se Bachein',
  copyWhatsAppCta: 'Copy for WhatsApp',
  copiedWhatsAppCta: 'WhatsApp ke liye copy ho gaya!',
  printPdfSheetCta: 'Print / Save PDF Sheet',
  noHumanInboxNotice: 'No human support inbox — PC Care AI sab kuch turant screen par solve karta hai.',
  pcBuddyGreeting: 'Hello! PC banana hai kya? Par kuch pata nahi? Koi baat nahi, main hoon na! Koi bhi part, budget ya shopkeeper quote puchho.',
  pcCareGreeting: 'Hello! Main hoon PC Care Support AI (100% automated self-serve helpdesk). Login, wishlist, ₹49/mo Pro alerts, price mismatch ya shop verification ke baare mein turant puchho!',
  shopkeeperBargainingScripts: (low, high) => [
    '"Bhaiya, mujhe yahi exact model numbers aur SKUs chahiye — bina meri written approval ke koi bhi alternate brand ya model mat lagana."',
    '"Har part par proper 18% GST tax invoice chahiye jisme individual serial numbers mentioned hon, taaki official brand warranty valid rahe."',
    `"Mera approximate target offline range ${low} se ${high} (GST included) hai — full tower ek saath lene par apna best final rate bata dijiye."`,
    '"Agar budget tight hone par main khud koi lower-cost alternative maangu, toh usse clearly bill par \'Buyer Requested Lower-Cost Alternative\' likh kar mention karna."',
  ],
  shopkeeperMandatoryChecks: [
    'Seal Check: Har component box (CPU, GPU, Motherboard, RAM, SSD, PSU) aapke saamne factory-sealed open hona chahiye.',
    'Serial Match: Box sticker, physical hardware sticker aur GST invoice ke serial numbers match karein.',
    'Power Cable Check: GPU mein alag-alag PCIe power cables lagein (daisy-chain avoid) aur 24-pin/8-pin connectors tightly click hon.',
    'BIOS Verification: Delivery se pehle live BIOS screen par exact CPU, total RAM capacity, XMP/EXPO aur NVMe SSD detect hote dekhein.',
    'Genuine Software Only: Kisi bhi pirated/cracked OS ya shady activator tool ko install mat hone dein — sirf official Windows installation media aur official drivers use karein.',
  ],
  shopkeeperPartSwapTraps: [
    'PSU Trap: Shopkeeper kahe "same 650W sasta local PSU le lo" — mana kar do! Sirf selected 80+ Bronze/Gold DC-to-DC model lo.',
    'Single-Stick RAM Trap: 2 sticks ki jagah single stick ya slower kit mat lo jab tak aapne khud na manga ho.',
    'SSD Trap: TLC Gen4 NVMe ki jagah sasta DRAM-less QLC ya slow SATA drive mat accept karo.',
    'Motherboard VRM Trap: High-watt CPU ke saath bare-VRM entry chipset board (jaise H610/A620) mat accept karo.',
  ],
  useCaseLabels: USE_CASES_HINGLISH,
};

const ENGLISH: UIStrings = {
  welcomeHook: 'Building a PC and not sure where to start? No worries — PC Buddy has you covered!',
  welcomeSub:
    'Pick your purpose and budget — PC Buddy prepares honest specs, transparent reference price margins, nearby shops, and a ready-to-use shopkeeper checklist.',
  opinionatedPrefix: 'In my view, skip that and pick this instead — here is why:',
  shopkeeperTitle: 'Tell the shopkeeper all of this clearly, okay? (Shopkeeper Slip)',
  shopkeeperSubtitle:
    'Exact verified model codes, approximate 18% GST negotiation range, sealed-box checks, and swap traps to avoid.',
  navUseBudget: 'Use & Budget',
  navBuildPrices: 'Build & Prices',
  navNearbyShops: 'Nearby Shops',
  navNewsRadar: 'News Radar',
  navShopkeeperCare: 'Shopkeeper & Care',
  askBuddyCta: 'Ask PC Buddy',
  askCareCta: 'PC Care AI',
  signInGateTitle: 'Sign in free to unlock your complete PC build, shopkeeper wishlist & alerts — 100% free forever!',
  signInGateSub:
    'No 1-day trial timer and no core feature paywalls. Plan your build at your own pace over weeks or months.',
  safetyTitle: '⚠️ Your Safety Is First — Please Double-Check Everything',
  safetyBody:
    'This website is strictly an informational guide to help you select and source individual PC raw materials/components. We do not assemble, sell, or physically inspect parts. Always double-check exact model compatibility, box seals, serial numbers, warranty terms, and official specifications before paying. Assemble your PC safely on a dry, static-free surface—or hire a qualified technician—to avoid electrical shock or hardware damage.',
  disclaimerBody:
    'PC Buddy estimates are based on hardware specs and reference benchmarks—actual FPS, thermals, and shop prices vary by game/app version, settings, room temperature, and seller. Always check current prices, warranty terms, and official specs before paying.',
  proBadgeCta: 'Build Pass (₹99 One-Time)',
  saveBuildCta: 'Save Wishlist',
  onlineEstimate: 'Online Reference Estimate',
  offlineEstimate: 'Local Offline Range (Incl. 18% GST)',
  estimatedSavings: 'Approx. Offline Margin',
  compatibilityOk: 'Socket, RAM & PSU Checked',
  wattageHeadroom: 'Estimated Peak Draw',
  futureUpgradeTitle: 'Future-Proof Upgrade Comparison',
  futureUpgradeNote:
    'This build fits your current budget well, but if you plan to upgrade later without paying extra to replace parts, picking this option now is smarter:',
  futureUpgradeSwapCta: 'Swap Into My Build & Wishlist',
  futureUpgradeWhyLabel: 'Why this saves money on future upgrades:',
  topStatusFromTop: 'view from the top',
  step1Label: 'Step 1 of 3',
  step1Heading: 'What Will You Use This PC For? (Select 1 or Multiple)',
  step1MultiHint: 'Toggle multiple purposes together (e.g., AAA Gaming + Video Editing + Coding).',
  clearAllLabel: 'Clear All',
  selectedCountLabel: 'Selected',
  step2Label: 'Step 2 of 3',
  step2Heading: 'Budget & Performance vs. Savings',
  targetBudgetLabel: 'Target Budget',
  maxSavingsLabel: 'Maximum Savings',
  maxPerfLabel: 'Maximum Performance',
  step3Label: 'Step 3 of 3',
  step3Heading: '16 Customization Preferences & Spare Parts',
  startFreshLabel: 'Start Fresh / Reset',
  updateRefreshBuildLabel: 'Update / Refresh Build',
  show10ComponentsCta: 'Show 10 Components → Shopkeeper Slip',
  customizeBuildCta: 'Customize 10 Parts & Prices',
  prepareShopkeeperSlipCta: 'Prepare Shopkeeper Slip / Ready for Shop',
  whyThisPickLabel: 'Why this pick:',
  alreadyOwnLabel: 'Already Own',
  sortLabel: 'Sort / Filter:',
  sortDefaultOrder: 'Slot Order (1–10)',
  sortPriceHighLow: 'Price: High → Low',
  sortPriceLowHigh: 'Price: Low → High',
  sortCoreTowerOnly: 'Core Tower Only',
  whatToTellShopkeeper: 'What to Tell the Shopkeeper',
  mandatoryChecksTitle: 'Mandatory Checks Before Final Payment',
  partSwapTrapsTitle: 'Common Part-Swap Traps to Avoid',
  copyWhatsAppCta: 'Copy for WhatsApp',
  copiedWhatsAppCta: 'Copied for WhatsApp!',
  printPdfSheetCta: 'Print / Save PDF Sheet',
  noHumanInboxNotice: 'No human support inbox — PC Care AI handles everything automatically on screen.',
  pcBuddyGreeting: 'Hi! Planning a PC build? Ask me about any component, budget balance, compatibility check, or shopkeeper quote.',
  pcCareGreeting: 'Hi! I am PC Care Support AI (100% automated self-serve helpdesk). Ask me about sign-in, wishlist sync, ₹49/mo Pro alerts, price mismatches, or buyer protection.',
  shopkeeperBargainingScripts: (low, high) => [
    '"I need these exact model numbers and SKUs—please do not substitute any alternate brand or model without my written approval."',
    '"Please provide a proper 18% GST tax invoice listing individual hardware serial numbers so official brand warranties remain valid."',
    `"My approximate offline target range is ${low} to ${high} (including 18% GST)—please share your best bundled quote for the complete tower."`,
    '"If I explicitly request a lower-cost alternative to fit my budget, please note it clearly on the bill as Buyer Requested Lower-Cost Alternative."',
  ],
  shopkeeperMandatoryChecks: [
    'Factory Seal Check: Every component box (CPU, GPU, Motherboard, RAM, SSD, PSU) must be factory-sealed and opened in front of you.',
    'Serial Number Match: Verify that box stickers, physical hardware stickers, and the 18% GST invoice serial numbers match.',
    'Power Cable Check: Use separate PCIe power cables for the GPU (avoid daisy-chaining) and confirm 24-pin/8-pin power connectors click firmly.',
    'Live BIOS Verification: Before paying the final balance, verify exact CPU, total RAM capacity, XMP/EXPO profile, and NVMe SSD live in BIOS.',
    'Genuine Software Only: Never allow pirated/cracked OS copies or shady activation tools—use only official Windows installation media and official brand drivers.',
  ],
  shopkeeperPartSwapTraps: [
    'PSU Swap Trap: Decline generic unrated PSUs offered as "same wattage for less"—stick strictly to the selected 80+ Bronze/Gold DC-to-DC unit.',
    'Single-Stick RAM Trap: Avoid accepting 1x single stick instead of a dual-channel 2-stick kit unless explicitly requested.',
    'SSD Swap Trap: Do not accept cheap DRAM-less QLC or slower SATA drives in place of a TLC Gen4 NVMe SSD.',
    'Motherboard VRM Trap: Avoid bare-VRM entry boards (like H610/A620) paired with high-power CPUs.',
  ],
  useCaseLabels: USE_CASES_EN,
};

const HINDI: UIStrings = {
  ...ENGLISH,
  welcomeHook: 'नमस्ते! PC बनवाना है क्या? पर कुछ पता नहीं? कोई बात नहीं, PC Buddy है ना!',
  welcomeSub:
    'अपना काम और बजट चुनें — सही स्पेक्स, पारदर्शी प्राइस रेंज, नजदीकी दुकानें और दुकानदार चेकलिस्ट तुरंत तैयार होगी।',
  opinionatedPrefix: 'मेरे हिसाब से ये नहीं, ये लेना चाहिए — इसके फायदे ये हैं:',
  shopkeeperTitle: 'दुकानदार को ये सब साफ-साफ बोल देना, ठीक है?',
  shopkeeperSubtitle: 'सटीक मॉडल नंबर, अनुमानित 18% GST ऑफलाइन रेंज, सील-बॉक्स और सीरियल नंबर जांच।',
  navUseBudget: 'काम व बजट',
  navBuildPrices: 'बिल्ड व दाम',
  navNearbyShops: 'नजदीकी दुकानें',
  navNewsRadar: 'न्यूज़ रडार',
  navShopkeeperCare: 'दुकानदार व हेल्प',
  askBuddyCta: 'PC Buddy से पूछें',
  askCareCta: 'PC Care AI',
  signInGateTitle: 'फ्री साइन इन करें और अपना पूरा PC बिल्ड व विशलिस्ट अनलॉक करें — हमेशा के लिए 100% फ्री!',
  signInGateSub: 'कोई 1-दिन का ट्रायल या पेवॉल नहीं। एक बार साइन इन करें और महीनों तक अपना PC प्लान सेव रखें।',
  safetyTitle: '⚠️ आपकी सुरक्षा सबसे पहले — कृपया हर चीज़ दोबारा जांचें',
  safetyBody:
    'यह वेबसाइट केवल जानकारी के लिए एक गाइड है जो आपको अलग-अलग PC पार्ट्स चुनने में मदद करती है। हम पार्ट्स बेचते, असेंबल करते या जांचते नहीं हैं। भुगतान से पहले मॉडल कम्पैटिबिलिटी, बॉक्स सील, सीरियल नंबर, वारंटी और ऑफिशियल स्पेक्स स्वयं जांचें। PC को सूखी, स्टैटिक-फ्री सतह पर असेंबल करें या योग्य तकनीशियन की मदद लें।',
  disclaimerBody:
    'PC Buddy के अनुमान हार्डवेयर स्पेक्स और रेफरेंस बेंचमार्क पर आधारित हैं — वास्तविक FPS, तापमान और दुकान के दाम अलग हो सकते हैं। भुगतान से पहले लाइव दाम, वारंटी और ऑफिशियल स्पेक्स जांचें।',
  proBadgeCta: 'विज्ञापन-मुक्त + तुरंत अलर्ट (₹49/माह)',
  saveBuildCta: 'विशलिस्ट सेव करें',
  onlineEstimate: 'ऑनलाइन रेफरेंस अनुमान',
  offlineEstimate: 'लोकल ऑफलाइन रेंज (18% GST सहित)',
  estimatedSavings: 'अनुमानित ऑफलाइन बचत',
  compatibilityOk: 'सॉकेट, RAM व PSU जांचा गया',
  wattageHeadroom: 'अनुमानित पीक बिजली खपत',
  futureUpgradeTitle: 'फ्यूचर-प्रूफ अपग्रेड तुलना',
  futureUpgradeNote:
    'यह बिल्ड अभी के लिए बढ़िया है, लेकिन भविष्य में अपग्रेड करते समय परफॉर्मेंस के लिए दोबारा अतिरिक्त खर्च न करना पड़े, इसलिए यह विकल्प चुनना बेहतर रहेगा:',
  futureUpgradeSwapCta: 'मेरे बिल्ड और विशलिस्ट में बदलें',
  futureUpgradeWhyLabel: 'भविष्य के अपग्रेड में पैसे कैसे बचेंगे:',
  topStatusFromTop: 'ऊपर से देखें',
  step1Label: 'चरण 1 / 3',
  step1Heading: 'आपको PC किस काम के लिए चाहिए? (1 या अधिक चुनें)',
  step1MultiHint: 'आप एक साथ कई उपयोग चुन सकते हैं (जैसे गेमिंग + वीडियो एडिटिंग + कोडिंग)।',
  clearAllLabel: 'सभी हटाएं',
  selectedCountLabel: 'चुने गए',
  step2Label: 'चरण 2 / 3',
  step2Heading: 'बजट और परफॉर्मेंस बनाम बचत',
  targetBudgetLabel: 'लक्ष्य बजट',
  maxSavingsLabel: 'अधिकतम बचत',
  maxPerfLabel: 'अधिकतम परफॉर्मेंस',
  step3Label: 'चरण 3 / 3',
  step3Heading: '16 कस्टमाइज़ेशन विकल्प व पुराने पार्ट्स',
  startFreshLabel: 'नए सिरे से शुरू करें / रीसेट',
  updateRefreshBuildLabel: 'बिल्ड अपडेट / रिफ्रेश करें',
  show10ComponentsCta: 'सभी 10 पार्ट्स दिखाएं → दुकानदार पर्ची',
  customizeBuildCta: '10 पार्ट्स व दाम कस्टमाइज़ करें',
  prepareShopkeeperSlipCta: 'दुकानदार पर्ची तैयार करें / शॉप के लिए रेडी',
  whyThisPickLabel: 'यह विकल्प क्यों:',
  alreadyOwnLabel: 'पहले से उपलब्ध',
  sortLabel: 'क्रम / फ़िल्टर:',
  sortDefaultOrder: 'स्लॉट क्रम (1–10)',
  sortPriceHighLow: 'दाम: अधिक → कम',
  sortPriceLowHigh: 'दाम: कम → अधिक',
  sortCoreTowerOnly: 'केवल मुख्य टावर',
  whatToTellShopkeeper: 'दुकानदार को क्या बोलें',
  mandatoryChecksTitle: 'अंतिम भुगतान से पहले ज़रूरी जांच',
  partSwapTrapsTitle: 'पार्ट बदलने के जाल से बचें',
  copyWhatsAppCta: 'WhatsApp के लिए कॉपी करें',
  copiedWhatsAppCta: 'WhatsApp के लिए कॉपी हो गया!',
  printPdfSheetCta: 'प्रिंट / PDF शीट सेव करें',
  noHumanInboxNotice: 'कोई मानव सपोर्ट इनबॉक्स नहीं — PC Care AI स्क्रीन पर ही सब कुछ तुरंत हल करता है।',
  pcBuddyGreeting: 'नमस्ते! नया PC बनवाना है? किसी भी पार्ट, बजट या दुकानदार कोट के बारे में पूछें।',
  pcCareGreeting: 'नमस्ते! मैं PC Care Support AI हूँ (100% स्वचालित हेल्पडेस्क)। लॉगिन, विशलिस्ट, अलर्ट या दाम की जांच के लिए तुरंत पूछें!',
  shopkeeperBargainingScripts: (low, high) => [
    '"मुझे यही सटीक मॉडल नंबर और SKU चाहिए — मेरी लिखित अनुमति के बिना कोई दूसरा ब्रांड या मॉडल न लगाएं।"',
    '"हर पार्ट का सही 18% GST बिल चाहिए जिसमें प्रत्येक पार्ट का सीरियल नंबर लिखा हो ताकि आधिकारिक वारंटी मान्य रहे।"',
    `"मेरा अनुमानित ऑफलाइन बजट ${low} से ${high} (18% GST सहित) है — पूरा PC एक साथ लेने पर अपना सर्वोत्तम दाम बताएं।"`,
    '"यदि मैं स्वयं कम कीमत वाला विकल्प मांगूं, तो कृपया बिल पर स्पष्ट रूप से लिख दें।"',
  ],
  shopkeeperMandatoryChecks: [
    'सील जांच: हर पार्ट का डिब्बा (CPU, GPU, Motherboard, RAM, SSD, PSU) आपके सामने फैक्ट्री-सील खुलना चाहिए।',
    'सीरियल मिलान: डिब्बे, हार्डवेयर और 18% GST बिल पर लिखे सीरियल नंबर का मिलान करें।',
    'पावर केबल जांच: GPU में अलग PCIe केबल लगवाएं और 24-pin/8-pin कनेक्टर कसकर लगे हों।',
    'BIOS जांच: भुगतान से पहले लाइव BIOS स्क्रीन पर CPU, पूरी RAM और NVMe SSD की पुष्टि करें।',
    'केवल असली सॉफ्टवेयर: पायरेटेड/क्रैक्ड OS या संदिग्ध एक्टिवेटर न डलवाएं — केवल आधिकारिक Windows मीडिया व ड्राइवर उपयोग करें।',
  ],
  shopkeeperPartSwapTraps: [
    'PSU जाल: सस्ता लोकल PSU न लें — केवल चुना गया 80+ Bronze/Gold ब्रांडेड PSU ही लें।',
    'सिंगल RAM जाल: डुअल-चैनल 2 स्टिक की जगह सिंगल स्टिक RAM न स्वीकार करें।',
    'SSD जाल: TLC Gen4 NVMe के बदले धीमी QLC या पुरानी SATA ड्राइव न लें।',
    'मदरबोर्ड VRM जाल: शक्तिशाली CPU के साथ बिना हीटसिंक वाला बेसिक बोर्ड न लें।',
  ],
  useCaseLabels: USE_CASES_HI,
};

const TAMIL: UIStrings = {
  ...ENGLISH,
  welcomeHook: 'வணக்கம்! புதிய PC கட்டணுமா? எதுவும் தெரியலையா? கவலைப்படாதீங்க, PC Buddy இருக்கேன்!',
  welcomeSub: 'உங்கள் பயன்பாடு மற்றும் பட்ஜெட்டை தேர்ந்தெடுங்கள் — நேர்மையான specs, விலை வரம்பு, அருகிலுள்ள கடைகள் மற்றும் கடைக்காரர் சரிபார்ப்பு பட்டியல் தயார்.',
  opinionatedPrefix: 'என் பரிந்துரை: இதை விட இது சிறந்தது — காரணங்கள்:',
  shopkeeperTitle: 'கடைக்காரரிடம் இதை தெளிவாக சொல்லுங்கள், சரியா?',
  shopkeeperSubtitle: 'சரியான மாடல் எண்கள், 18% GST விலை வரம்பு, சீல் மற்றும் சீரியல் எண் சரிபார்ப்பு.',
  navUseBudget: 'பயன்பாடு & பட்ஜெட்',
  navBuildPrices: 'பில்ட் & விலை',
  navNearbyShops: 'அருகிலுள்ள கடைகள்',
  navNewsRadar: 'சந்தை செய்திகள்',
  navShopkeeperCare: 'கடைக்காரர் & உதவி',
  askBuddyCta: 'PC Buddy கேளுங்கள்',
  askCareCta: 'PC Care AI',
  signInGateTitle: 'இலவசமாக உள்நுழைந்து முழு PC பில்ட் & விருப்பப்பட்டியலை பெறுங்கள் — எப்போதும் 100% இலவசம்!',
  signInGateSub: '1-நாள் சோதனை வரம்பு இல்லை. ஒருமுறை உள்நுழைந்து உங்கள் PC திட்டத்தை சேமிக்கவும்.',
  safetyTitle: '⚠️ உங்கள் பாதுகாப்பு முதன்மை — அனைத்தையும் இருமுறை சரிபார்க்கவும்',
  safetyBody:
    'இந்த இணையதளம் PC பாகங்களைத் தேர்ந்தெடுக்க உதவும் தகவல் வழிகாட்டி மட்டுமே. நாங்கள் பாகங்களை விற்பதில்லை அல்லது அசெம்பிள் செய்வதில்லை. பணம் செலுத்தும் முன் மாடல் பொருத்தம், பாக்ஸ் சீல், சீரியல் எண் மற்றும் வாரண்டியை சரிபார்க்கவும்.',
  proBadgeCta: 'விளம்பரமில்லா + உடனடி அலர்ட் (₹49/மாதம்)',
  saveBuildCta: 'விருப்பப்பட்டியலில் சேமி',
  onlineEstimate: 'ஆன்லைன் குறிப்பு மதிப்பீடு',
  offlineEstimate: 'உள்ளூர் ஆஃப்லைன் வரம்பு (18% GST)',
  futureUpgradeTitle: 'எதிர்கால அப்கிரேட் ஸ்மார்ட் ஒப்பீடு',
  futureUpgradeNote:
    'இந்த பில்ட் இப்போதைக்கு சரியானது, ஆனால் எதிர்காலத்தில் அப்கிரேட் செய்யும்போது கூடுதல் செலவு வராமல் இருக்க, இதைத் தேர்ந்தெடுப்பது சிறந்த விருப்பமாக இருக்கும்:',
  futureUpgradeSwapCta: 'என் பில்ட் & விருப்பப்பட்டியலில் மாற்றுக',
  futureUpgradeWhyLabel: 'எதிர்கால அப்கிரேடில் பணம் சேமிக்கும் விதம்:',
  topStatusFromTop: 'மேலிருந்து பாருங்கள்',
  step1Label: 'படி 1 / 3',
  step1Heading: 'இந்த PC எதற்காகப் பயன்படும்? (1 அல்லது பலவற்றைத் தேர்ந்தெடுக்கவும்)',
  step1MultiHint: 'ஒரே நேரத்தில் பல பயன்பாடுகளைத் தேர்ந்தெடுக்கலாம் (எ.கா. கேமிங் + வீடியோ எடிட்டிங்).',
  clearAllLabel: 'அனைத்தையும் அழி',
  selectedCountLabel: 'தேர்ந்தெடுக்கப்பட்டவை',
  step2Label: 'படி 2 / 3',
  step2Heading: 'பட்ஜெட் & செயல்திறன் vs சேமிப்பு',
  targetBudgetLabel: 'இலக்கு பட்ஜெட்',
  step3Label: 'படி 3 / 3',
  step3Heading: '16 தனிப்பயன் விருப்பங்கள் & பழைய பாகங்கள்',
  startFreshLabel: 'புதிதாகத் தொடங்கு / ரீசெட்',
  updateRefreshBuildLabel: 'பில்ட்டைப் புதுப்பி',
  show10ComponentsCta: '10 பாகங்களைக் காட்டு → கடைக்காரர் சீட்டு',
  customizeBuildCta: '10 பாகங்கள் & விலைகளைத் திருத்து',
  prepareShopkeeperSlipCta: 'கடைக்காரர் சீட்டு தயார் செய்',
  whyThisPickLabel: 'ஏன் இந்தத் தேர்வு:',
  alreadyOwnLabel: 'ஏற்கனவே உள்ளது',
  whatToTellShopkeeper: 'கடைக்காரரிடம் சொல்ல வேண்டியவை',
  mandatoryChecksTitle: 'இறுதி பணம் செலுத்தும் முன் கட்டாய சரிபார்ப்பு',
  partSwapTrapsTitle: 'பாகம் மாற்றும் ஏமாற்றங்களைத் தவிர்க்கவும்',
  copyWhatsAppCta: 'WhatsApp-க்கு நகலெடு',
  copiedWhatsAppCta: 'WhatsApp-க்கு நகலெடுக்கப்பட்டது!',
  printPdfSheetCta: 'பிரிண்ட் / PDF சேமி',
  noHumanInboxNotice: 'மனித ஆதரவு இன்பாக்ஸ் இல்லை — PC Care AI திரையிலேயே உடனடியாக தீர்வு தரும்.',
  pcBuddyGreeting: 'வணக்கம்! புதிய PC பில்ட் பற்றி எந்தக் கேள்வியையும் கேளுங்கள்.',
  pcCareGreeting: 'வணக்கம்! நான் PC Care Support AI. உள்நுழைவு, அலர்ட் அல்லது சரிபார்ப்பு பற்றி உடனடியாகக் கேளுங்கள்.',
  shopkeeperBargainingScripts: (low, high) => [
    '"எனக்கு இதே சரியான மாடல் எண்கள் மற்றும் SKU-கள் மட்டுமே வேண்டும் — எனது அனுமதியின்றி மாற்று பிராண்ட் வேண்டாம்."',
    '"ஒவ்வொரு பாகத்தின் சீரியல் எண்ணுடன் சரியான 18% GST பில் வேண்டும்."',
    `"எனது ஆஃப்லைன் இலக்கு விலை ${low} முதல் ${high} (18% GST உட்பட) — முழு PC-க்கான சிறந்த விலையைச் சொல்லுங்கள்."`,
  ],
  shopkeeperMandatoryChecks: [
    'சீல் சோதனை: அனைத்து பாக்ஸ்களும் உங்கள் முன்னால் திறக்கப்பட வேண்டும்.',
    'சீரியல் பொருத்தம்: பாக்ஸ், பாகம் மற்றும் 18% GST பில் சீரியல் எண்களை ஒப்பிடுங்கள்.',
    'BIOS சோதனை: பணம் செலுத்தும் முன் BIOS திரையில் CPU, RAM, NVMe SSD சரிபார்க்கவும்.',
    'அசல் மென்பொருள் மட்டும்: பைரேட்டட் OS அல்லது தவறான ஆப்களை நிறுவ விடாதீர்கள்.',
  ],
  shopkeeperPartSwapTraps: [
    'PSU எச்சரிக்கை: மலிவான உள்ளூர் PSU-வை ஏற்காதீர்கள்; தேர்ந்தெடுத்த 80+ Bronze/Gold PSU மட்டும் வாங்குங்கள்.',
    'RAM எச்சரிக்கை: 2 ஸ்டிக்குகளுக்குப் பதிலாக 1 ஸ்டிக் RAM வேண்டாம்.',
    'SSD எச்சரிக்கை: TLC Gen4 NVMe-க்கு பதிலாக மெதுவான SATA/QLC வேண்டாம்.',
  ],
  useCaseLabels: USE_CASES_TA,
};

const TELUGU: UIStrings = {
  ...ENGLISH,
  welcomeHook: 'హలో! కొత్త PC బిల్డ్ చేయాలా? ఏమీ తెలియదా? పర్లేదు, PC Buddy ఉన్నాడుగా!',
  welcomeSub: 'మీ ఉపయోగం మరియు బడ్జెట్ ఎంచుకోండి — నిజాయితీ గల specs, ధరల పరిధి, దగ్గరి షాపులు మరియు షాప్ చెక్‌లిస్ట్ సిద్ధం.',
  opinionatedPrefix: 'నా సలహా: దీనికంటే ఇది మంచిది — కారణాలు ఇవే:',
  shopkeeperTitle: 'షాప్‌కీపర్‌కి ఇవన్నీ స్పష్టంగా చెప్పండి, సరేనా?',
  shopkeeperSubtitle: 'ఖచ్చితమైన మోడల్ నంబర్లు, 18% GST అంచనా ధర, సీల్ & సీరియల్ నంబర్ తనిఖీ.',
  navUseBudget: 'అవసరం & బడ్జెట్',
  navBuildPrices: 'బిల్డ్ & ధరలు',
  navNearbyShops: 'దగ్గరి షాపులు',
  navNewsRadar: 'మార్కెట్ న్యూస్',
  navShopkeeperCare: 'షాప్ & సపోర్ట్',
  askBuddyCta: 'PC Buddyని అడగండి',
  askCareCta: 'PC Care AI',
  signInGateTitle: 'ఉచితంగా సైన్ ఇన్ చేసి పూర్తి PC బిల్డ్ & విష్‌లిస్ట్ అన్‌లాక్ చేయండి — ఎప్పటికీ 100% ఫ్రీ!',
  signInGateSub: '1-రోజు ట్రయల్ పరిమితి లేదు. ఒకసారి సైన్ ఇన్ చేసి మీ PC ప్లాన్‌ను సేవ్ చేసుకోండి.',
  safetyTitle: '⚠️ మీ భద్రత మొదటి ప్రాధాన్యత — ప్రతిదీ మళ్ళీ తనిఖీ చేయండి',
  safetyBody:
    'ఈ వెబ్‌సైట్ PC భాగాలను ఎంచుకోవడానికి సమాచార గైడ్ మాత్రమే. మేము పార్ట్స్ విక్రయించము లేదా అసెంబుల్ చేయము. చెల్లింపు ముందు మోడల్ సరిపోలిక, సీల్, సీరియల్ నంబర్లు మరియు వారంటీని తనిఖీ చేయండి.',
  proBadgeCta: 'యాడ్-ఫ్రీ + తక్షణ అలర్ట్స్ (₹49/నెల)',
  saveBuildCta: 'విష్‌లిస్ట్ సేవ్ చేయండి',
  onlineEstimate: 'ఆన్‌లైన్ రిఫరెన్స్ అంచనా',
  offlineEstimate: 'లోకల్ ఆఫ్‌లైన్ రేంజ్ (18% GST)',
  futureUpgradeTitle: 'ఫ్యూచర్-ప్రూఫ్ అప్‌గ్రేడ్ పోలిక',
  futureUpgradeNote:
    'ఈ బిల్డ్ ప్రస్తుతానికి సరిపోతుంది, కానీ భవిష్యత్తులో అప్‌గ్రేడ్ చేసేటప్పుడు మళ్ళీ అదనపు ఖర్చు రాకుండా ఉండటానికి ఇది తీసుకోవడం బెటర్ ఆప్షన్ అవుతుంది:',
  futureUpgradeSwapCta: 'నా బిల్డ్ & విష్‌లిస్ట్‌లో మార్చండి',
  futureUpgradeWhyLabel: 'భవిష్యత్ అప్‌గ్రేడ్‌లో డబ్బు ఎలా ఆదా అవుతుంది:',
  topStatusFromTop: 'పైనుండి చూడండి',
  step1Label: 'దశ 1 / 3',
  step1Heading: 'ఈ PC దేనికోసం వాడతారు? (1 లేదా అంతకంటే ఎక్కువ ఎంచుకోండి)',
  step1MultiHint: 'ఒకేసారి ఒకటి కంటే ఎక్కువ అవసరాలను ఎంచుకోవచ్చు (ఉదా: గేమింగ్ + వీడియో ఎడిటింగ్).',
  clearAllLabel: 'అన్నీ తొలగించు',
  selectedCountLabel: 'ఎంచుకున్నవి',
  step2Label: 'దశ 2 / 3',
  step2Heading: 'బడ్జెట్ & పర్ఫార్మెన్స్ vs సేవింగ్స్',
  targetBudgetLabel: 'లక్ష్య బడ్జెట్',
  step3Label: 'దశ 3 / 3',
  step3Heading: '16 కస్టమైజేషన్ ఎంపికలు & ఉన్న పార్ట్స్',
  startFreshLabel: 'కొత్తగా ప్రారంభించు / రీసెట్',
  updateRefreshBuildLabel: 'బిల్డ్ అప్‌డేట్ చేయండి',
  show10ComponentsCta: '10 పార్ట్స్ చూపించు → షాప్ స్లిప్',
  customizeBuildCta: '10 పార్ట్స్ & ధరలు మార్చండి',
  prepareShopkeeperSlipCta: 'షాప్‌కీపర్ స్లిప్ సిద్ధం చేయండి',
  whyThisPickLabel: 'ఈ ఎంపిక ఎందుకు:',
  alreadyOwnLabel: 'ఇప్పటికే ఉంది',
  whatToTellShopkeeper: 'షాప్‌కీపర్‌కి ఏమి చెప్పాలి',
  mandatoryChecksTitle: 'చెల్లింపు ముందు తప్పనిసరి తనిఖీలు',
  partSwapTrapsTitle: 'పార్ట్ మార్పు మోసాల నుండి జాగ్రత్త',
  copyWhatsAppCta: 'WhatsApp కోసం కాపీ చేయండి',
  copiedWhatsAppCta: 'WhatsApp కోసం కాపీ అయింది!',
  printPdfSheetCta: 'ప్రింట్ / PDF సేవ్ చేయండి',
  noHumanInboxNotice: 'మానవ సపోర్ట్ ఇన్‌బాక్స్ లేదు — PC Care AI స్క్రీన్‌పైనే తక్షణ పరిష్కారం ఇస్తుంది.',
  pcBuddyGreeting: 'హలో! కొత్త PC బిల్డ్ గురించి ఏదైనా సందేహం ఉంటే అడగండి.',
  pcCareGreeting: 'హలో! నేను PC Care Support AI. లాగిన్, అలర్ట్స్ లేదా షాప్ తనిఖీ గురించి అడగండి.',
  shopkeeperBargainingScripts: (low, high) => [
    '"నాకు ఇవే ఖచ్చితమైన మోడల్ నంబర్లు మరియు SKUలు కావాలి — నా అనుమతి లేకుండా వేరే బ్రాండ్ వేయకండి."',
    '"ప్రతి పార్ట్ సీరియల్ నంబర్ ఉన్న 18% GST బిల్లు తప్పనిసరిగా కావాలి."',
    `"నా అంచనా ఆఫ్‌లైన్ రేంజ్ ${low} నుండి ${high} (18% GST తో) — మొత్తం PC కి ఉత్తమ ధర చెప్పండి."`,
  ],
  shopkeeperMandatoryChecks: [
    'సీల్ తనిఖీ: ప్రతి బాక్స్ మీ ముందే ఫ్యాక్టరీ-సీల్ తీయాలి.',
    'సీరియల్ సరిపోలిక: బాక్స్, పార్ట్ & 18% GST బిల్ సీరియల్ నంబర్లు సరిపోల్చండి.',
    'BIOS తనిఖీ: చెల్లింపు ముందు BIOS లో CPU, RAM, NVMe SSD సరిగ్గా కనిపిస్తున్నాయో చూడండి.',
    'అసలు సాఫ్ట్‌వేర్ మాత్రమే: పైరేటెడ్ OS లేదా అనధికార యాప్స్ వేయనివ్వకండి.',
  ],
  shopkeeperPartSwapTraps: [
    'PSU జాగ్రత్త: చౌక లోకల్ PSU తీసుకోకండి; ఎంచుకున్న 80+ Bronze/Gold బ్రాండెడ్ PSU మాత్రమే తీసుకోండి.',
    'RAM జాగ్రత్త: 2 స్టిక్స్ బదులు 1 స్టిక్ RAM తీసుకోకండి.',
    'SSD జాగ్రత్త: TLC Gen4 NVMe బదులు స్లో SATA/QLC డ్రైవ్ తీసుకోకండి.',
  ],
  useCaseLabels: USE_CASES_TE,
};

const BENGALI: UIStrings = {
  ...ENGLISH,
  welcomeHook: 'হ্যালো! নতুন PC বানাতে চান? কিছুই জানেন না? কোনো চিন্তা নেই, PC Buddy আছে তো!',
  welcomeSub: 'আপনার কাজ এবং বাজেট বেছে নিন — সৎ specs, প্রাইস রেঞ্জ, কাছের দোকান এবং দোকানদারের চেকলিস্ট তৈরি।',
  opinionatedPrefix: 'আমার মতে এটা নয়, ওটা নেওয়া উচিত — কারণগুলো হলো:',
  shopkeeperTitle: 'দোকানদারকে এগুলো স্পষ্ট বলে দেবেন, ঠিক আছে?',
  shopkeeperSubtitle: 'সঠিক মডেল নম্বর, আনুমানিক 18% GST অফলাইন রেঞ্জ, সিল-বক্স ও সিরিয়াল চেক।',
  navUseBudget: 'কাজ ও বাজেট',
  navBuildPrices: 'বিল্ড ও দাম',
  navNearbyShops: 'কাছের দোকান',
  navNewsRadar: 'মার্কেট নিউজ',
  navShopkeeperCare: 'দোকানদার ও সাপোর্ট',
  askBuddyCta: 'PC Buddy-কে জিজ্ঞাসা করুন',
  askCareCta: 'PC Care AI',
  signInGateTitle: 'ফ্রি সাইন ইন করে সম্পূর্ণ PC বিল্ড ও উইশলিস্ট আনলক করুন — চিরকাল ১০০% ফ্রি!',
  signInGateSub: 'কোনো ১-দিনের ট্রায়াল সীমা নেই। একবার সাইন ইন করে আপনার PC প্ল্যান সেভ রাখুন।',
  safetyTitle: '⚠️ আপনার নিরাপত্তাই প্রথম — অনুগ্রহ করে সবকিছু দুবার যাচাই করুন',
  safetyBody:
    'এই ওয়েবসাইটটি কেবল PC পার্টস বেছে নেওয়ার তথ্যমূলক গাইড। আমরা পার্টস বিক্রি বা অ্যাসেম্বল করি না। পেমেন্টের আগে মডেল সামঞ্জস্য, বক্স সিল, সিরিয়াল নম্বর এবং ওয়ারেন্টি নিজে যাচাই করুন।',
  proBadgeCta: 'বিজ্ঞাপন-মুক্ত + তাৎক্ষণিক অ্যালার্ট (₹49/মাস)',
  saveBuildCta: 'উইশলিস্ট সেভ করুন',
  onlineEstimate: 'অনলাইন রেফারেন্স আনুমানিক',
  offlineEstimate: 'লোকাল অফলাইন রেঞ্জ (18% GST সহ)',
  futureUpgradeTitle: 'ফিউচার-প্রুফ আপগ্রেড তুলনা',
  futureUpgradeNote:
    'এই বিল্ডটি এখনকার জন্য দারুণ, তবে ভবিষ্যতে আপগ্রেড করতে গেলে যেন বাড়তি খরচ না করতে হয়, তাই এখন এই অপশনটি নেওয়া আরও ভালো হবে:',
  futureUpgradeSwapCta: 'আমার বিল্ড ও উইশলিস্টে বদলান',
  futureUpgradeWhyLabel: 'ভবিষ্যতে আপগ্রেডে টাকা কীভাবে বাঁচবে:',
  topStatusFromTop: 'উপর থেকে দেখুন',
  step1Label: 'ধাপ ১ / ৩',
  step1Heading: 'আপনি কী কাজের জন্য PC বানাবেন? (১ বা একাধিক বেছে নিন)',
  step1MultiHint: 'একসাথে একাধিক কাজ নির্বাচন করতে পারেন (যেমন গেমিং + ভিডিও এডিটিং)।',
  clearAllLabel: 'সব মুছুন',
  selectedCountLabel: 'নির্বাচিত',
  step2Label: 'ধাপ ২ / ৩',
  step2Heading: 'বাজেট এবং পারফরম্যান্স বনাম সাশ্রয়',
  targetBudgetLabel: 'লক্ষ্য বাজেট',
  step3Label: 'ধাপ ৩ / ৩',
  step3Heading: '১৬টি কাস্টমাইজেশন পছন্দ ও পুরানো পার্টস',
  startFreshLabel: 'নতুন করে শুরু করুন / রিসেট',
  updateRefreshBuildLabel: 'বিল্ড আপডেট / রিফ্রেশ করুন',
  show10ComponentsCta: '১০টি পার্টস দেখুন → দোকানদার স্লিপ',
  customizeBuildCta: '১০টি পার্টস ও দাম কাস্টমাইজ করুন',
  prepareShopkeeperSlipCta: 'দোকানদার স্লিপ প্রস্তুত করুন',
  whyThisPickLabel: 'কেন এই বাছাই:',
  alreadyOwnLabel: 'আগে থেকেই আছে',
  whatToTellShopkeeper: 'দোকানদারকে কী বলবেন',
  mandatoryChecksTitle: 'চূড়ান্ত পেমেন্টের আগে আবশ্যিক যাচাই',
  partSwapTrapsTitle: 'পার্ট বদলের ফাঁদ এড়িয়ে চলুন',
  copyWhatsAppCta: 'WhatsApp-এর জন্য কপি করুন',
  copiedWhatsAppCta: 'WhatsApp-এর জন্য কপি হয়েছে!',
  printPdfSheetCta: 'প্রিন্ট / PDF সেভ করুন',
  noHumanInboxNotice: 'কোনো হিউম্যান সাপোর্ট ইনবক্স নেই — PC Care AI স্ক্রিনেই সাথে সাথে সমাধান দেয়।',
  pcBuddyGreeting: 'হ্যালো! নতুন PC বিল্ড নিয়ে যেকোনো প্রশ্ন জিজ্ঞাসা করুন।',
  pcCareGreeting: 'হ্যালো! আমি PC Care Support AI। লগইন, অ্যালার্ট বা দাম যাচাই নিয়ে সাথে সাথে জানুন।',
  shopkeeperBargainingScripts: (low, high) => [
    '"আমার ঠিক এই মডেল নম্বর এবং SKU-ই চাই — আমার লিখিত অনুমতি ছাড়া অন্য ব্র্যান্ড দেবেন না।"',
    '"প্রতিটি পার্টের সিরিয়াল নম্বর সহ 18% GST বিল দিতে হবে যাতে অফিসিয়াল ওয়ারেন্টি বজায় থাকে।"',
    `"আমার আনুমানিক অফলাইন বাজেট ${low} থেকে ${high} (18% GST সহ) — পুরো PC-র সেরা দাম বলুন।"`,
  ],
  shopkeeperMandatoryChecks: [
    'সিল চেক: প্রতিটি পার্টের বক্স আপনার সামনেই ফ্যাক্টরি-সিল খোলা হতে হবে।',
    'সিরিয়াল ম্যাচ: বক্স, হার্ডওয়্যার ও 18% GST বিলের সিরিয়াল নম্বর মিলিয়ে নিন।',
    'BIOS যাচাই: পেমেন্টের আগে লাইভ BIOS স্ক্রিনে CPU, RAM ও NVMe SSD দেখে নিন।',
    'আসল সফটওয়্যার: পাইরেটেড OS বা সন্দেহজনক অ্যাক্টিভেটর ইনস্টল করতে দেবেন না।',
  ],
  shopkeeperPartSwapTraps: [
    'PSU সতর্কতা: সস্তা লোকাল PSU নেবেন না; নির্বাচিত 80+ Bronze/Gold ব্র্যান্ডেড PSU নিন।',
    'RAM সতর্কতা: ২টি স্টিকের বদলে ১টি স্টিক RAM নেবেন না।',
    'SSD সতর্কতা: TLC Gen4 NVMe-এর বদলে ধীর SATA/QLC ড্রাইভ নেবেন না।',
  ],
  useCaseLabels: USE_CASES_BN,
};

const MARATHI: UIStrings = {
  ...ENGLISH,
  welcomeHook: 'नमस्कार! नवीन PC बनवायचा आहे का? काहीच माहिती नाही? काळजी करू नका, PC Buddy आहे ना!',
  welcomeSub: 'तुमचा वापर आणि बजेट निवडा — प्रामाणिक specs, किंमत रेंज, जवळची दुकाने आणि दुकानदार चेकलिस्ट तयार.',
  opinionatedPrefix: 'माझ्या मते हे नको, ते घ्या — त्याचे फायदे असे आहेत:',
  shopkeeperTitle: 'दुकानदाराला हे सगळे स्पष्ट सांगा, ठीक आहे?',
  shopkeeperSubtitle: 'अचूक मॉडेल नंबर, अंदाजे 18% GST ऑफलाइन रेंज, सील-बॉक्स व सीरियल नंबर तपासणी.',
  navUseBudget: 'वापर व बजेट',
  navBuildPrices: 'बिल्ड व किमती',
  navNearbyShops: 'जवळची दुकाने',
  navNewsRadar: 'मार्केट न्यूज',
  navShopkeeperCare: 'दुकानदार व मदत',
  askBuddyCta: 'PC Buddy ला विचारा',
  askCareCta: 'PC Care AI',
  signInGateTitle: 'मोफत साइन इन करा आणि पूर्ण PC बिल्ड व विशलिस्ट अनलॉक करा — कायमचे 100% मोफत!',
  signInGateSub: '1-दिवसाची मर्यादा नाही. एकदा साइन इन करून तुमचा PC प्लॅन सेव्ह ठेवा.',
  safetyTitle: '⚠️ तुमची सुरक्षितता प्रथम — कृपया सर्व काही पुन्हा तपासा',
  safetyBody:
    'ही वेबसाइट केवळ PC पार्ट्स निवडण्यासाठी माहितीपूर्ण मार्गदर्शक आहे. आम्ही पार्ट्स विकत किंवा असेंबल करत नाही. पैसे देण्यापूर्वी मॉडेल सुसंगतता, बॉक्स सील, सीरियल नंबर आणि वॉरंटी स्वतः तपासा.',
  proBadgeCta: 'जाहिरात-मुक्त + झटपट अलर्ट (₹49/महिना)',
  saveBuildCta: 'विशलिस्ट सेव्ह करा',
  onlineEstimate: 'ऑनलाइन संदर्भ अंदाज',
  offlineEstimate: 'स्थानिक ऑफलाइन रेंज (18% GST सह)',
  futureUpgradeTitle: 'फ्युचर-प्रूफ अपग्रेड तुलना',
  futureUpgradeNote:
    'हा बिल्ड सध्यासाठी योग्य आहे, पण भविष्यात अपग्रेड करताना परफॉर्मन्ससाठी पुन्हा अतिरिक्त खर्च येऊ नये, म्हणून हा पर्याय घेणे अधिक चांगले ठरेल:',
  futureUpgradeSwapCta: 'माझ्या बिल्ड आणि विशलिस्टमध्ये बदला',
  futureUpgradeWhyLabel: 'भविष्यातील अपग्रेडमध्ये पैसे कसे वाचतील:',
  topStatusFromTop: 'वरपासून पहा',
  step1Label: 'पायरी १ / ३',
  step1Heading: 'हा PC कोणत्या कामासाठी हवा? (१ किंवा अधिक निवडा)',
  step1MultiHint: 'तुम्ही एकाच वेळी अनेक कामे निवडू शकता (उदा. गेमिंग + व्हिडिओ एडिटिंग).',
  clearAllLabel: 'सर्व काढा',
  selectedCountLabel: 'निवडलेले',
  step2Label: 'पायरी २ / ३',
  step2Heading: 'बजेट आणि परफॉर्मन्स विरुद्ध बचत',
  targetBudgetLabel: 'लक्ष्य बजेट',
  step3Label: 'पायरी ३ / ३',
  step3Heading: '१६ कस्टमायझेशन पर्याय व जुने पार्ट्स',
  startFreshLabel: 'नव्याने सुरू करा / रीसेट',
  updateRefreshBuildLabel: 'बिल्ड अपडेट / रिफ्रेश करा',
  show10ComponentsCta: 'सर्व १० पार्ट्स पहा → दुकानदार स्लिप',
  customizeBuildCta: '१० पार्ट्स व किमती बदला',
  prepareShopkeeperSlipCta: 'दुकानदार स्लिप तयार करा',
  whyThisPickLabel: 'ही निवड का:',
  alreadyOwnLabel: 'आधीपासून आहे',
  whatToTellShopkeeper: 'दुकानदाराला काय सांगायचे',
  mandatoryChecksTitle: 'अंतिम पेमेंटपूर्वी आवश्यक तपासण्या',
  partSwapTrapsTitle: 'पार्ट बदलण्याच्या फसवणुकीपासून सावध रहा',
  copyWhatsAppCta: 'WhatsApp साठी कॉपी करा',
  copiedWhatsAppCta: 'WhatsApp साठी कॉपी झाले!',
  printPdfSheetCta: 'प्रिंट / PDF सेव्ह करा',
  noHumanInboxNotice: 'कोणताही मानवी सपोर्ट इनबॉक्स नाही — PC Care AI स्क्रीनवरच तात्काळ मदत करते.',
  pcBuddyGreeting: 'नमस्कार! नवीन PC बिल्डबद्दल कोणताही प्रश्न विचारा.',
  pcCareGreeting: 'नमस्कार! मी PC Care Support AI आहे. लॉगिन, अलर्ट किंवा तपासासाठी लगेच विचारा.',
  shopkeeperBargainingScripts: (low, high) => [
    '"मला हेच अचूक मॉडेल नंबर आणि SKU हवे आहेत — माझ्या लेखी परवानगीशिवाय दुसरा ब्रँड लावू नका."',
    '"प्रत्येक पार्टच्या सीरियल नंबरसह 18% GST बिल हवे जेणेकरून अधिकृत वॉरंटी राहील."',
    `"माझे अंदाजे ऑफलाइन बजेट ${low} ते ${high} (18% GST सह) आहे — संपूर्ण PC चा सर्वोत्तम दर सांगा."`,
  ],
  shopkeeperMandatoryChecks: [
    'सील तपासणी: प्रत्येक पार्टचा बॉक्स तुमच्यासमोरच सील उघडला गेला पाहिजे.',
    'सीरियल जुळणी: बॉक्स, हार्डवेअर आणि 18% GST बिलावरील सीरियल नंबर तपासा.',
    'BIOS तपासणी: पेमेंटपूर्वी लाइव्ह BIOS स्क्रीनवर CPU, RAM आणि NVMe SSD तपासा.',
    'अस्सल सॉफ्टवेअर: पायरेटेड OS किंवा संशयास्पद टूल्स इन्स्टॉल करू देऊ नका.',
  ],
  shopkeeperPartSwapTraps: [
    'PSU सावधानता: स्वस्त लोकल PSU घेऊ नका; निवडलेला 80+ Bronze/Gold ब्रँडेड PSU घ्या.',
    'RAM सावधानता: २ स्टिक्सऐवजी १ स्टिक RAM स्वीकारू नका.',
    'SSD सावधानता: TLC Gen4 NVMe ऐवजी स्लो SATA/QLC ड्राइव्ह घेऊ नका.',
  ],
  useCaseLabels: USE_CASES_MR,
};

const GUJARATI: UIStrings = {
  ...ENGLISH,
  welcomeHook: 'નમસ્તે! નવું PC બનાવવું છે? કંઈ ખબર નથી? ચિંતા ન કરો, PC Buddy છે ને!',
  welcomeSub: 'તમારો ઉપયોગ અને બજેટ પસંદ કરો — સાચા specs, કિંમત રેન્જ, નજીકની દુકાનો અને દુકાનદાર ચેકલિસ્ટ તૈયાર.',
  opinionatedPrefix: 'મારા મતે આ નહીં, પેલું લો — તેના ફાયદા આ રહ્યા:',
  shopkeeperTitle: 'દુકાનદારને આ બધું સ્પષ્ટ કહી દેજો, બરાબર?',
  shopkeeperSubtitle: 'ચોક્કસ મોડલ નંબર, અંદાજિત 18% GST ઓફલાઇન રેન્જ, સીલ-બોક્સ અને સીરિયલ ચેક.',
  navUseBudget: 'ઉપયોગ અને બજેટ',
  navBuildPrices: 'બિલ્ડ અને ભાવ',
  navNearbyShops: 'નજીકની દુકાનો',
  navNewsRadar: 'માર્કેટ ન્યૂઝ',
  navShopkeeperCare: 'દુકાનદાર અને મદદ',
  askBuddyCta: 'PC Buddy ને પૂછો',
  askCareCta: 'PC Care AI',
  signInGateTitle: 'ફ્રી સાઇન ઇન કરો અને સંપૂર્ણ PC બિલ્ડ અને વિશલિસ્ટ અનલોક કરો — હંમેશા 100% ફ્રી!',
  signInGateSub: 'કોઈ 1-દિવસની ટ્રાયલ મર્યાદા નથી. એકવાર સાઇન ઇન કરી તમારો PC પ્લાન સેવ રાખો.',
  safetyTitle: '⚠️ તમારી સુરક્ષા સૌથી પહેલા — કૃપા કરીને બધું ફરીથી ચકાસો',
  safetyBody:
    'આ વેબસાઇટ માત્ર PC પાર્ટ્સ પસંદ કરવા માટેની માહિતી માર્ગદર્શિકા છે. અમે પાર્ટ્સ વેચતા કે એસેમ્બલ કરતા નથી. ચુકવણી પહેલાં મોડલ સુસંગતતા, બોક્સ સીલ, સીરિયલ નંબર અને વોરંટી પોતે ચકાસો.',
  proBadgeCta: 'જાહેરાત-મુક્ત + ત્વરિત અલર્ટ (₹49/મહિનો)',
  saveBuildCta: 'વિશલિસ્ટ સેવ કરો',
  onlineEstimate: 'ઓનલાઇન સંદર્ભ અંદાજ',
  offlineEstimate: 'સ્થાનિક ઓફલાઇન રેન્જ (18% GST સહિત)',
  futureUpgradeTitle: 'ફ્યુચર-પ્રૂફ અપગ્રેડ સરખામણી',
  futureUpgradeNote:
    'આ બિલ્ડ અત્યાર માટે યોગ્ય છે, પરંતુ ભવિષ્યમાં અપગ્રેડ કરતી વખતે પર્ફોર્મન્સ માટે વધારાનો ખર્ચ ન કરવો પડે, તે માટે આ વિકલ્પ લેવો વધુ સારો રહેશે:',
  futureUpgradeSwapCta: 'મારા બિલ્ડ અને વિશલિસ્ટમાં બદલો',
  futureUpgradeWhyLabel: 'ભવિષ્યના અપગ્રેડમાં પૈસા કેવી રીતે બચશે:',
  topStatusFromTop: 'ઉપરથી જુઓ',
  step1Label: 'પગલું ૧ / ૩',
  step1Heading: 'તમારે PC કયા કામ માટે જોઈએ છે? (૧ અથવા વધુ પસંદ કરો)',
  step1MultiHint: 'તમે એકસાથે ઘણા કામ પસંદ કરી શકો છો (જેમ કે ગેમિંગ + વિડિયો એડિટિંગ).',
  clearAllLabel: 'બધું કાઢો',
  selectedCountLabel: 'પસંદ કરેલ',
  step2Label: 'પગલું ૨ / ૩',
  step2Heading: 'બજેટ અને પર્ફોર્મન્સ વિ. બચત',
  targetBudgetLabel: 'લક્ષ્ય બજેટ',
  step3Label: 'પગલું ૩ / ૩',
  step3Heading: '૧૬ કસ્ટમાઇઝેશન વિકલ્પો અને જૂના પાર્ટ્સ',
  startFreshLabel: 'નવેસરથી શરૂ કરો / રીસેટ',
  updateRefreshBuildLabel: 'બિલ્ડ અપડેટ / રિફ્રેશ કરો',
  show10ComponentsCta: 'બધા ૧૦ પાર્ટ્સ જુઓ → દુકાનદાર સ્લિપ',
  customizeBuildCta: '૧૦ પાર્ટ્સ અને ભાવ બદલો',
  prepareShopkeeperSlipCta: 'દુકાનદાર સ્લિપ તૈયાર કરો',
  whyThisPickLabel: 'આ પસંદગી કેમ:',
  alreadyOwnLabel: 'પહેલેથી છે',
  whatToTellShopkeeper: 'દુકાનદારને શું કહેવું',
  mandatoryChecksTitle: 'અંતિમ ચુકવણી પહેલાં ફરજિયાત તપાસ',
  partSwapTrapsTitle: 'પાર્ટ બદલવાના ફાંદાથી સાવચેત રહો',
  copyWhatsAppCta: 'WhatsApp માટે કોપી કરો',
  copiedWhatsAppCta: 'WhatsApp માટે કોપી થઈ ગયું!',
  printPdfSheetCta: 'પ્રિન્ટ / PDF સેવ કરો',
  noHumanInboxNotice: 'કોઈ માનવ સપોર્ટ ઇનબોક્સ નથી — PC Care AI સ્ક્રીન પર જ તરત ઉકેલ આપે છે.',
  pcBuddyGreeting: 'નમસ્તે! નવા PC બિલ્ડ વિશે કોઈ પણ પ્રશ્ન પૂછો.',
  pcCareGreeting: 'નમસ્તે! હું PC Care Support AI છું. લોગિન, અલર્ટ કે દુકાન ચકાસણી વિશે તરત પૂછો.',
  shopkeeperBargainingScripts: (low, high) => [
    '"મને આ જ ચોક્કસ મોડલ નંબર અને SKU જોઈએ છે — મારી લેખિત મંજૂરી વગર બીજી બ્રાન્ડ ન મૂકતા."',
    '"દરેક પાર્ટના સીરિયલ નંબર સાથે 18% GST બિલ જોઈએ જેથી સત્તાવાર વોરંટી માન્ય રહે."',
    `"મારી અંદાજિત ઓફલાઇન રેન્જ ${low} થી ${high} (18% GST સહિત) છે — આખા PC નો શ્રેષ્ઠ ભાવ જણાવો."`,
  ],
  shopkeeperMandatoryChecks: [
    'સીલ તપાસ: દરેક પાર્ટનું બોક્સ તમારી સામે જ ફેક્ટરી-સીલ ખુલવું જોઈએ.',
    'સીરિયલ મેચ: બોક્સ, હાર્ડવેર અને 18% GST બિલના સીરિયલ નંબર મેળવો.',
    'BIOS તપાસ: ચુકવણી પહેલાં લાઇવ BIOS સ્ક્રીન પર CPU, RAM અને NVMe SSD ચકાસો.',
    'અસલ સોફ્ટવેર જ: પાયરેટેડ OS કે શંકાસ્પદ એક્ટિવેટર ઇન્સ્ટોલ ન થવા દો.',
  ],
  shopkeeperPartSwapTraps: [
    'PSU ચેતવણી: સસ્તું લોકલ PSU ન લો; પસંદ કરેલ 80+ Bronze/Gold બ્રાન્ડેડ PSU જ લો.',
    'RAM ચેતવણી: ૨ સ્ટિક્સને બદલે ૧ સ્ટિક RAM ન સ્વીકારો.',
    'SSD ચેતવણી: TLC Gen4 NVMe ને બદલે ધીમી SATA/QLC ડ્રાઇવ ન લો.',
  ],
  useCaseLabels: USE_CASES_GU,
};

const USE_CASES_KN: Record<string, UseCaseTranslation> = {
  competitive_fps: { shortTitle: 'ಕಾಂಪಿಟಿಟಿವ್ FPS', description: 'Valorant, CS2 ಗೇಮ್‌ಗಳಿಗೆ ವೇಗದ CPU ಮತ್ತು ಸ್ಮೂತ್ ಫ್ರೇಮ್‌ಗಳು.' },
  aaa_gaming: { shortTitle: 'AAA ಗೇಮಿಂಗ್', description: 'ಆಧುನಿಕ AAA ಗೇಮ್‌ಗಳಿಗೆ ಬಲವಾದ GPU ಮತ್ತು VRAM.' },
  '4k_raytracing': { shortTitle: '4K + ರೇ ಟ್ರೇಸಿಂಗ್', description: 'ಹೆಚ್ಚಿನ ಬಜೆಟ್‌ನಲ್ಲಿ DLSS/FSR ಜೊತೆ 4K ಗೇಮಿಂಗ್.' },
  youtube_editing: { shortTitle: 'ವಿಡಿಯೋ ಎಡಿಟಿಂಗ್', description: 'Premiere Pro & DaVinci Resolve 1080p/4K ಎಡಿಟಿಂಗ್.' },
  '3d_blender_vfx': { shortTitle: '3D & Blender', description: 'Blender Cycles ಮತ್ತು 3D VFX ರೆಂಡರಿಂಗ್.' },
  local_ai_llm: { shortTitle: 'ಲೋಕಲ್ AI & LLMs', description: 'ಲೋಕಲ್ LLM, ComfyUI ಮತ್ತು PyTorch CUDA.' },
  coding_docker: { shortTitle: 'ಕೋಡಿಂಗ್ & Docker', description: 'Android Studio, Docker ಮತ್ತು ಫುಲ್-ಸ್ಟ್ಯಾಕ್ ಡೆವಲಪ್‌ಮೆಂಟ್.' },
  stock_trading: { shortTitle: 'ಸ್ಟಾಕ್ ಟ್ರೇಡಿಂಗ್', description: 'ಮಲ್ಟಿ-ಮಾನಿಟರ್ ಚಾರ್ಟಿಂಗ್ ಮತ್ತು UPS ಪವರ್ ಬ್ಯಾಕಪ್.' },
  streaming_gaming: { shortTitle: 'ಸ್ಟ್ರೀಮಿಂಗ್ + ಗೇಮಿಂಗ್', description: 'ಒಂದೇ PC ಯಲ್ಲಿ OBS ಸ್ಟ್ರೀಮಿಂಗ್ ಮತ್ತು ಗೇಮಿಂಗ್.' },
  architecture_cad: { shortTitle: 'CAD & ಆರ್ಕಿಟೆಕ್ಚರ್', description: 'AutoCAD, Revit, SketchUp ಮತ್ತು V-Ray.' },
  graphic_design: { shortTitle: 'ಡಿಸೈನ್ & UI/UX', description: 'Figma, Photoshop ಮತ್ತು Illustrator ವರ್ಕ್‌ಫ್ಲೋ.' },
  music_production: { shortTitle: 'ಮ್ಯೂಸಿಕ್ & DAWs', description: 'FL Studio, Ableton ಗೆ ಶಾಂತ ಕೂಲಿಂಗ್ ಮತ್ತು ಮಲ್ಟಿ-ಕೋರ್ CPU.' },
  office_tally_excel: { shortTitle: 'ಆಫೀಸ್ & Tally', description: 'TallyPrime, Excel ಮತ್ತು ದೈನಂದಿನ ಆಫೀಸ್ ಕೆಲಸ.' },
  student_allrounder: { shortTitle: 'ಸ್ಟೂಡೆಂಟ್ PC', description: 'ಆನ್‌ಲೈನ್ ಕ್ಲಾಸ್, ಕೋಡಿಂಗ್ ಮತ್ತು ಪ್ರಾಜೆಕ್ಟ್‌ಗಳು.' },
  home_media_nas: { shortTitle: 'ಹೋಮ್ ಮೀಡಿಯಾ / NAS', description: 'ಕಡಿಮೆ ವಿದ್ಯುತ್‌ನಲ್ಲಿ 24x7 Plex/Jellyfin ಸರ್ವರ್.' },
  family_home_pc: { shortTitle: 'ಫ್ಯಾಮಿಲಿ ಹೋಮ್ PC', description: 'ಬ್ಯಾಂಕಿಂಗ್, ವಿಡಿಯೋ ಕಾಲ್ ಮತ್ತು ದೀರ್ಘ ಬಾಳಿಕೆ.' },
  photo_lightroom: { shortTitle: 'ಫೋಟೋ & Lightroom', description: 'RAW ಬ್ಯಾಚ್ ಎಕ್ಸ್‌ಪೋರ್ಟ್ ಮತ್ತು AI Denoise.' },
  game_dev_ue5: { shortTitle: 'ಗೇಮ್ ಡೆವ್ (UE5)', description: 'Unreal Engine 5 ಮತ್ತು 3D ಗೇಮ್ ಬಿಲ್ಡ್ಸ್.' },
};

const KANNADA: UIStrings = {
  ...ENGLISH,
  welcomeHook: 'ನಮಸ್ಕಾರ! ಹೊಸ PC ಕಟ್ಟಬೇಕಾ? ಚಿಂತೆ ಬೇಡ — RigMitra & PC Buddy ಜೊತೆಗಿದ್ದಾರೆ!',
  welcomeSub:
    'ನಿಮ್ಮ ಬಳಕೆ ಮತ್ತು ಬಜೆಟ್ ಆಯ್ಕೆ ಮಾಡಿ — ಪ್ರಾಮಾಣಿಕ ಸ್ಪೆಕ್ಸ್, ಪಾರದರ್ಶಕ ಬೆಲೆಗಳು, ಮತ್ತು ಶಾಪ್‌ಕೀಪರ್ ಚೆಕ್‌ಲಿಸ್ಟ್ ತಕ್ಷಣ ಸಿದ್ಧವಾಗುತ್ತದೆ.',
  opinionatedPrefix: 'ನನ್ನ ಪ್ರಕಾರ ಇದಲ್ಲ, ಇದನ್ನು ತೆಗೆದುಕೊಳ್ಳುವುದು ಉತ್ತಮ — ಕಾರಣ ಇಲ್ಲಿದೆ:',
  shopkeeperTitle: 'ಅಂಗಡಿಯವರಿಗೆ ಇದನ್ನೆಲ್ಲಾ ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ, ಸರಿನಾ? (ಶಾಪ್‌ಕೀಪರ್ ಸ್ಲಿಪ್)',
  shopkeeperSubtitle: 'ನಿಖರ ಮಾಡೆಲ್ ನಂಬರ್, ಅಂದಾಜು 18% GST ಆಫ್‌ಲೈನ್ ರೇಂಜ್, ಸೀಲ್-ಬಾಕ್ಸ್ ಮತ್ತು ಸೀರಿಯಲ್ ಚೆಕ್.',
  navUseBudget: 'ಬಳಕೆ & ಬಜೆಟ್',
  navBuildPrices: 'ಬಿಲ್ಡ್ & ಬೆಲೆ',
  navNearbyShops: 'ಲೋಕಲ್ ಶಾಪ್ಸ್',
  navNewsRadar: 'ನ್ಯೂಸ್ ರೇಡಾರ್',
  navShopkeeperCare: 'ಶಾಪ್‌ಕೀಪರ್ & ಕೇರ್',
  askBuddyCta: 'PC Buddy ಕೇಳಿ',
  askCareCta: 'PC Care AI',
  proBadgeCta: 'Build Pass (₹99 ಒಮ್ಮೆ ಮಾತ್ರ)',
  saveBuildCta: 'ವಿಶ್‌ಲಿಸ್ಟ್ ಸೇವ್ ಮಾಡಿ',
  onlineEstimate: 'ಆನ್‌ಲೈನ್ ರೆಫರೆನ್ಸ್ ಅಂದಾಜು',
  offlineEstimate: 'ಆಫ್‌ಲೈನ್ ರೇಂಜ್ (18% GST ಸೇರಿ)',
  estimatedSavings: 'ಅಂದಾಜು ಆಫ್‌ಲೈನ್ ಉಳಿತಾಯ',
  compatibilityOk: 'ಸಾಕೆಟ್, RAM & PSU ಪರಿಶೀಲಿಸಲಾಗಿದೆ',
  wattageHeadroom: 'ಅಂದಾಜು ಪೀಕ್ ವಿದ್ಯುತ್',
  futureUpgradeTitle: 'ಫ್ಯೂಚರ್-ಪ್ರೂಫ್ ಅಪ್‌ಗ್ರೇಡ್ ಹೋಲಿಕೆ',
  futureUpgradeNote:
    'ಈ ಬಿಲ್ಡ್ ಈಗಿನ ಬಜೆಟ್‌ಗೆ ಸರಿಯಾಗಿದೆ, ಆದರೆ ಭವಿಷ್ಯದಲ್ಲಿ ಅಪ್‌ಗ್ರೇಡ್ ಮಾಡುವಾಗ ಹೆಚ್ಚುವರಿ ವೆಚ್ಚ ತಪ್ಪಿಸಲು ಈ ಆಯ್ಕೆ ಉತ್ತಮ:',
  futureUpgradeSwapCta: 'ನನ್ನ ಬಿಲ್ಡ್ ಮತ್ತು ವಿಶ್‌ಲಿಸ್ಟ್‌ಗೆ ಬದಲಿಸಿ',
  futureUpgradeWhyLabel: 'ಭವಿಷ್ಯದಲ್ಲಿ ಹಣ ಹೇಗೆ ಉಳಿಯುತ್ತದೆ:',
  step1Label: 'ಹಂತ 1 / 3',
  step1Heading: 'PC ಯಾವ ಕೆಲಸಕ್ಕೆ ಬೇಕು? (1 ಅಥವಾ ಹಲವು ಆಯ್ಕೆ ಮಾಡಿ)',
  step1MultiHint: 'ನೀವು ಒಂದೇ ಬಾರಿಗೆ ಹಲವು ಬಳಕೆಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಬಹುದು (ಉದಾ: ಗೇಮಿಂಗ್ + ವಿಡಿಯೋ ಎಡಿಟಿಂಗ್ + ಕೋಡಿಂಗ್).',
  clearAllLabel: 'ಎಲ್ಲಾ ತೆರವುಗೊಳಿಸಿ',
  selectedCountLabel: 'ಆಯ್ಕೆಯಾಗಿದೆ',
  step2Label: 'ಹಂತ 2 / 3',
  step2Heading: 'ಬಜೆಟ್ ಮತ್ತು ಪರ್ಫಾರ್ಮೆನ್ಸ್ vs ಉಳಿತಾಯ',
  targetBudgetLabel: 'ಗುರಿ ಬಜೆಟ್',
  show10ComponentsCta: '10 ಪಾರ್ಟ್ಸ್ ತೋರಿಸಿ → ಶಾಪ್‌ಕೀಪರ್ ಸ್ಲಿಪ್',
  customizeBuildCta: '10 ಪಾರ್ಟ್ಸ್ & ಬೆಲೆ ಕಸ್ಟಮೈಸ್ ಮಾಡಿ',
  prepareShopkeeperSlipCta: 'ಶಾಪ್‌ಕೀಪರ್ ಸ್ಲಿಪ್ ಸಿದ್ಧಪಡಿಸಿ',
  whatToTellShopkeeper: 'ಅಂಗಡಿಯವರಿಗೆ ಏನು ಹೇಳಬೇಕು',
  mandatoryChecksTitle: 'ಅಂತಿಮ ಪಾವತಿಗೆ ಮುನ್ನ ಕಡ್ಡಾಯ ಪರಿಶೀಲನೆಗಳು',
  partSwapTrapsTitle: 'ಸಾಮಾನ್ಯ ಪಾರ್ಟ್-ಸ್ವಾಪ್ ಮೋಸಗಳಿಂದ ದೂರವಿರಿ',
  copyWhatsAppCta: 'WhatsApp ಗೆ ಕಾಪಿ ಮಾಡಿ',
  copiedWhatsAppCta: 'WhatsApp ಗೆ ಕಾಪಿ ಆಯಿತು!',
  printPdfSheetCta: 'ಪ್ರಿಂಟ್ / PDF ಸೇವ್ ಮಾಡಿ',
  noHumanInboxNotice: 'ಮಾನವ ಸಪೋರ್ಟ್ ಇನ್‌ಬಾಕ್ಸ್ ಇಲ್ಲ — PC Care AI ತಕ್ಷಣ ಸ್ಕ್ರೀನ್ ಮೇಲೆಯೇ ಪರಿಹರಿಸುತ್ತದೆ.',
  pcBuddyGreeting: 'ನಮಸ್ಕಾರ! PC ಬಿಲ್ಡ್ ಪ್ಲಾನ್ ಮಾಡ್ತಿದ್ದೀರಾ? ಯಾವುದೇ ಪಾರ್ಟ್, ಗೇಮಿಂಗ್ FPS, ಬಜೆಟ್ ಅಥವಾ ಶಾಪ್ ಕೋಟ್ ಬಗ್ಗೆ ಕೇಳಿ!',
  pcCareGreeting: 'ನಮಸ್ಕಾರ! ನಾನು PC Care AI (100% ಸ್ವಯಂಚಾಲಿತ ಸಹಾಯ). ಲಾಗಿನ್, ವಿಶ್‌ಲಿಸ್ಟ್, ₹99 Build Pass ಅಥವಾ ಬೆಲೆ ವ್ಯತ್ಯಾಸದ ಬಗ್ಗೆ ಕೇಳಿ.',
  useCaseLabels: USE_CASES_KN,
};

export const translations: Record<LanguageCode, UIStrings> = {
  hinglish: HINGLISH,
  en: ENGLISH,
  hi: HINDI,
  ta: TAMIL,
  te: TELUGU,
  bn: BENGALI,
  mr: MARATHI,
  gu: GUJARATI,
  kn: KANNADA,
};

export const UI_TRANSLATIONS = translations;

export function formatINR(amount: number): string {
  const safe = Math.round(Number.isFinite(amount) ? amount : 0);
  return '₹' + safe.toLocaleString('en-IN');
}

/**
 * Ensures zero leftover Hinglish leaks when user switches to English or any regional language.
 * Uses Hinglish ONLY when active language === 'hinglish'; otherwise uses clean English (or explicit localized string).
 */
export function pickBilingualText(
  lang: LanguageCode,
  hinglishText: string,
  englishText: string
): string {
  return lang === 'hinglish' ? hinglishText : englishText;
}

export function formatOverBudgetWarning(
  lang: LanguageCode,
  budgetInr: number,
  overageInr: number
): string {
  const b = formatINR(budgetInr);
  const o = formatINR(overageInr);
  switch (lang) {
    case 'en':
      return `Sorry! This item goes over your ${b} budget (+${o} extra). To add it, either increase your budget or trim/adjust another component — sorry!`;
    case 'hi':
      return `माफ़ कीजिए! यह आइटम आपके ${b} के बजट से बाहर जा रहा है (+${o} अतिरिक्त)। इसे जोड़ने के लिए या तो अपना बजट बढ़ाना होगा, या किसी और पार्ट को कम/छोड़ना होगा — माफ़ कीजिए!`;
    case 'ta':
      return `மன்னிக்கவும்! இந்த பகுதி உங்கள் ${b} பட்ஜெட்டை தாண்டுகிறது (+${o} கூடுதல்). இதைச் சேர்க்க பட்ஜெட்டை உயர்த்த வேண்டும் அல்லது மற்றொரு பகுதியை குறைக்க வேண்டும் — மன்னிக்கவும்!`;
    case 'te':
      return `క్షమించండి! ఈ పార్ట్ మీ ${b} బడ్జెట్ దాటిపోతోంది (+${o} అదనం). దీనిని చేర్చడానికి మీ బడ్జెట్ పెంచాలి లేదా మరొక పార్ట్‌ను తగ్గించాలి — క్షమించండి!`;
    case 'bn':
      return `দুঃখিত! এই আইটেমটি আপনার ${b} বাজেটের বাইরে চলে যাচ্ছে (+${o} অতিরিক্ত)। এটি যোগ করতে হলে বাজেট বাড়াতে হবে অথবা অন্য কোনো পার্ট কমাতে হবে — দুঃখিত!`;
    case 'mr':
      return `माफ करा! हा आयटम तुमच्या ${b} बजेटच्या बाहेर जात आहे (+${o} अतिरिक्त). हे जोडण्यासाठी एकतर बजेट वाढवावे लागेल किंवा इतर एखादा पार्ट कमी करावा लागेल — माफ करा!`;
    case 'gu':
      return `માફ કરજો! આ આઇટમ તમારા ${b} બજેટની બહાર જઈ રહી છે (+${o} વધારાના). આ ઉમેરવા માટે કાં તો બજેટ વધારવું પડશે અથવા બીજો કોઈ પાર્ટ ઓછો કરવો પડશે — માફ કરજો!`;
    case 'kn':
      return `ಕ್ಷಮಿಸಿ! ಈ ಪಾರ್ಟ್ ನಿಮ್ಮ ${b} ಬಜೆಟ್ ಮೀರುತ್ತಿದೆ (+${o} ಹೆಚ್ಚುವರಿ). ಇದನ್ನು ಸೇರಿಸಲು ಬಜೆಟ್ ಹೆಚ್ಚಿಸಬೇಕು ಅಥವಾ ಬೇರೆ ಪಾರ್ಟ್ ಕಡಿಮೆ ಮಾಡಬೇಕು — ಕ್ಷಮಿಸಿ!`;
    case 'hinglish':
    default:
      return `Sorry! Ye item aapke ${b} ke budget ke bahar jaa raha hai (+${o} extra). Isse add karne ke liye ya toh apna Budget increase karna hoga, ya kisi aur part ko kam/chhodna hoga — sorry!`;
  }
}

export function getBudgetGuardButtons(lang: LanguageCode, suggestedBudgetInr: number) {
  const target = formatINR(suggestedBudgetInr);
  switch (lang) {
    case 'en':
      return {
        increaseBudget: `Set Budget to ${target}`,
        autoAdjust: 'Auto-Adjust Other Parts',
      };
    case 'hi':
      return {
        increaseBudget: `बजट ${target} कर दें`,
        autoAdjust: 'अन्य पार्ट्स ऑटो-एडजस्ट करें',
      };
    case 'ta':
      return {
        increaseBudget: `பட்ஜெட்டை ${target} ஆக்கு`,
        autoAdjust: 'மற்ற பகுதிகளை தானாக சரிசெய்',
      };
    case 'te':
      return {
        increaseBudget: `బడ్జెట్ ${target} చేయండి`,
        autoAdjust: 'ఇతర పార్ట్స్ ఆటో-అడ్జస్ట్ చేయండి',
      };
    case 'bn':
      return {
        increaseBudget: `বাজেট ${target} করুন`,
        autoAdjust: 'অন্যান্য পার্টস অটো-অ্যাডজাস্ট করুন',
      };
    case 'mr':
      return {
        increaseBudget: `बजेट ${target} करा`,
        autoAdjust: 'इतर पार्ट्स ऑटो-अॅडजस्ट करा',
      };
    case 'gu':
      return {
        increaseBudget: `બજેટ ${target} કરો`,
        autoAdjust: 'અન્ય પાર્ટ્સ ઓટો-એડજસ્ટ કરો',
      };
    case 'kn':
      return {
        increaseBudget: `ಬಜೆಟ್ ${target} ಮಾಡಿ`,
        autoAdjust: 'ಇತರ ಪಾರ್ಟ್ಸ್ ಆಟೋ-ಅಡ್ಜಸ್ಟ್ ಮಾಡಿ',
      };
    case 'hinglish':
    default:
      return {
        increaseBudget: `Budget ${target} Kar Do`,
        autoAdjust: 'Auto-Adjust Other Parts',
      };
  }
}
