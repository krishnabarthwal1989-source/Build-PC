import type { LanguageCode } from '../types/pc.ts';

export interface AgreementClause {
  id: string;
  title: string;
  text: string;
}

export interface PartnerAgreementCopy {
  formTitle: string;
  formSubtitle: string;
  agreeLabel: string;
  submitLabel: string;
  feeNote: string;
  clauses: AgreementClause[];
}

export const PARTNER_AGREEMENT_COPY: Record<LanguageCode, PartnerAgreementCopy> = {
  hinglish: {
    formTitle: 'Store Partner Honesty Agreement (Mandatory)',
    formSubtitle: '₹99/month listing submit karne se pehle har shart dhyan se padhein aur tick karein.',
    agreeLabel: 'Main Sehmat Hoon / I Agree',
    submitLabel: 'Agreement Accept Karein & ₹99/mo Listing Submit Karein',
    feeNote: 'Sabhi 5 shartein tick karne aur shop details bharne ke baad hi ₹99/month listing button enable hoga. PC Buddy koi buyer payment hold nahi karta.',
    clauses: [
      {
        id: 'exact_parts',
        title: '1. Exact Parts Commitment (Unless Buyer Explicitly Requested Otherwise)',
        text: 'Main wahi exact brand aur model lagaunga jo customer ne finalize kiya hai. Bina customer ki written/recorded permission ke koi sasta ya doosra part nahi badlunga. (Agar customer ne khud kam budget bolkar sasta part maanga hai, toh wo bill aur chat mein clearly likha hoga.)',
      },
      {
        id: 'genuine_software',
        title: '2. Genuine Software Only & Zero Pirated/Wrong Apps',
        text: 'Main customer ke PC mein koi bhi cracked, pirated, ya galat/shady software install nahi karunga. Sirf genuine/official trial OS aur official drivers hi use karunga.',
      },
      {
        id: 'seven_photo_proof',
        title: '3. 7-Photo Proof Before Final Payment',
        text: 'Customer se final payment lene se pehle main 7 clear photos (sealed boxes, serial numbers, internal wiring, GPU power cable, rear ports, aur live BIOS screen) share karunga.',
      },
      {
        id: 'silent_delist_no_refund',
        title: '4. Silent Delisting & Zero-Refund Policy on Repeated Violations',
        text: 'Agar main ghatiya quality ka saaman deta hoon, bina bataye part badalta hoon, ya galat/pirated apps daalta hoon, toh PC Buddy multi-pass 3-strike verification ke baad mera store silently website se delist/hide kar dega. Mera ₹99/month listing fee refund nahi hoga.',
      },
      {
        id: 'independent_seller',
        title: '5. Independent Seller Responsibility (Zero-Escrow)',
        text: 'PC Buddy sirf ek informational listing aur discovery platform hai aur koi PC purchase payment collect ya hold nahi karta. Product warranty, 18% GST billing, aur customer service ki poori zimmedari meri shop ki hogi.',
      },
    ],
  },
  en: {
    formTitle: 'Store Partner Honesty Agreement (Mandatory)',
    formSubtitle: 'Read and check all 5 plain-language commitments before submitting your ₹99/month store listing.',
    agreeLabel: 'I Agree',
    submitLabel: 'Accept Agreement & Submit ₹99/mo Listing',
    feeNote: 'All 5 checkboxes and complete shop details are required to create a timestamped record. PC Buddy never collects or holds buyer PC payments.',
    clauses: [
      {
        id: 'exact_parts',
        title: '1. Exact Parts Commitment (Unless Buyer Explicitly Requested Otherwise)',
        text: 'I will install the exact brand and model finalized by the customer. I will never swap in a cheaper or different part without the customer’s written/recorded consent. (If the customer explicitly requests a lower-cost part for budget reasons, it will be clearly noted on the invoice and chat.)',
      },
      {
        id: 'genuine_software',
        title: '2. Genuine Software Only & Zero Pirated/Unauthorized Apps',
        text: 'I will never install cracked, pirated, or unauthorized software on a customer’s PC. I will only install official/trial OS and official manufacturer drivers.',
      },
      {
        id: 'seven_photo_proof',
        title: '3. 7-Photo Proof Before Final Payment',
        text: 'Before taking final payment directly from the customer, I will share 7 clear proof photos covering sealed boxes, serial numbers, internal wiring, GPU power connector, rear ports, and the live BIOS screen.',
      },
      {
        id: 'silent_delist_no_refund',
        title: '4. Silent Delisting & Zero-Refund Policy on Repeated Violations',
        text: 'If I supply poor-quality goods, swap parts without consent, or install pirated/unauthorized apps, PC Buddy may silently delist/hide my store from recommendations after verified multi-pass 3-strike review, with no refund of the ₹99/month listing fee.',
      },
      {
        id: 'independent_seller',
        title: '5. Independent Seller Responsibility (Zero-Escrow)',
        text: 'PC Buddy is strictly an informational listing and discovery platform and never holds buyer purchase funds. Product warranty, 18% GST billing, and customer service remain solely my store’s responsibility.',
      },
    ],
  },
  hi: {
    formTitle: 'दुकान पार्टनर ईमानदारी समझौता (अनिवार्य)',
    formSubtitle: '₹99/माह लिस्टिंग सबमिट करने से पहले सभी 5 सरल शर्तें ध्यान से पढ़ें और सहमति दें।',
    agreeLabel: 'मैं सहमत हूँ / I Agree',
    submitLabel: 'समझौता स्वीकार करें और ₹99/माह लिस्टिंग सबमिट करें',
    feeNote: 'सभी 5 बॉक्स टिक करने और दुकान का विवरण भरने के बाद ही लिस्टिंग बटन सक्रिय होगा।',
    clauses: [
      {
        id: 'exact_parts',
        title: '1. सटीक पार्ट्स की प्रतिबद्धता',
        text: 'मैं वही सटीक ब्रांड और मॉडल लगाऊंगा जो ग्राहक ने तय किया है। ग्राहक की लिखित/रिकॉर्ड की गई अनुमति के बिना कोई सस्ता या दूसरा पार्ट नहीं बदलूंगा।',
      },
      {
        id: 'genuine_software',
        title: '2. केवल असली सॉफ्टवेयर (कोई पायरेटेड ऐप नहीं)',
        text: 'मैं ग्राहक के PC में कोई भी क्रैक्ड, पायरेटेड या अनधिकृत सॉफ्टवेयर इंस्टॉल नहीं करूंगा। केवल ऑफिशियल/ट्रायल OS और ऑफिशियल ड्राइवर ही उपयोग करूंगा।',
      },
      {
        id: 'seven_photo_proof',
        title: '3. अंतिम भुगतान से पहले 7 साफ फोटो प्रमाण',
        text: 'अंतिम भुगतान लेने से पहले मैं 7 स्पष्ट फोटो (सीलबंद बॉक्स, सीरियल नंबर, अंदर की वायरिंग, GPU पावर केबल, पीछे के पोर्ट्स और लाइव BIOS स्क्रीन) साझा करूंगा।',
      },
      {
        id: 'silent_delist_no_refund',
        title: '4. बार-बार उल्लंघन पर साइलेंट डिलिस्टिंग और कोई रिफंड नहीं',
        text: 'नियम उल्लंघन की मल्टी-पास 3-स्ट्राइक जांच के बाद PC Buddy मेरी दुकान को चुपचाप लिस्टिंग से हटा देगा और ₹99/माह लिस्टिंग फीस वापस नहीं होगी।',
      },
      {
        id: 'independent_seller',
        title: '5. स्वतंत्र विक्रेता की जिम्मेदारी',
        text: 'PC Buddy केवल एक जानकारी और लिस्टिंग प्लेटफॉर्म है और खरीदार का पैसा नहीं रखता। प्रोडक्ट वारंटी, GST बिल और सेवा की पूरी जिम्मेदारी मेरी दुकान की होगी।',
      },
    ],
  },
  ta: {
    formTitle: 'கடை கூட்டாளர் நேர்மை ஒப்பந்தம் (கட்டாயம்)',
    formSubtitle: '₹99/மாதம் பட்டியலைச் சமர்ப்பிக்கும் முன் கீழே உள்ள 5 எளிய விதிகளை ஏற்றுக்கொள்ளவும்.',
    agreeLabel: 'நான் ஒப்புக்கொள்கிறேன் / I Agree',
    submitLabel: 'ஒப்பந்தத்தை ஏற்று ₹99/மாதம் பட்டியலைச் சமர்ப்பிக்கவும்',
    feeNote: 'அனைத்து 5 பெட்டிகளையும் தேர்வு செய்து கடை விவரங்களை நிரப்பிய பிறகே பட்டன் செயல்படும்.',
    clauses: [
      { id: 'exact_parts', title: '1. துல்லியமான பாகங்கள் உறுதிமொழி', text: 'வாடிக்கையாளர் இறுதி செய்த அதே பிராண்ட் மற்றும் மாடலை மட்டுமே பொருத்துவேன். எழுத்துப்பூர்வ அனுமதியின்றி எந்த மலிவான மாற்றமும் செய்ய மாட்டேன்.' },
      { id: 'genuine_software', title: '2. உண்மையான மென்பொருள் மட்டும்', text: 'கிராக் செய்யப்பட்ட அல்லது பைரேட்டட் மென்பொருளை ஒருபோதும் நிறுவ மாட்டேன். அதிகாரப்பூர்வ OS/டிரையல் மற்றும் அதிகாரப்பூர்வ டிரைவர்கள் மட்டுமே பயன்படுத்துவேன்.' },
      { id: 'seven_photo_proof', title: '3. இறுதி கட்டணத்திற்கு முன் 7 புகைப்பட ஆதாரம்', text: 'இறுதி தொகையைப் பெறுவதற்கு முன் சீல் செய்யப்பட்ட பெட்டிகள், சீரியல் எண், வயரிங், GPU கேபிள், போர்ட்கள், BIOS திரையின் 7 புகைப்படங்களைப் பகிர்வேன்.' },
      { id: 'silent_delist_no_refund', title: '4. விதிமீறலில் அமைதியான நீக்கம் & பணம் திரும்ப இல்லை', text: '3-ஸ்ட்ரைக் சரிபார்ப்புக்குப் பிறகு என் கடை அமைதியாக நீக்கப்படும்; ₹99/மாதக் கட்டணம் திரும்பப் பெறப்படாது.' },
      { id: 'independent_seller', title: '5. சுயாதீன விற்பனையாளர் பொறுப்பு', text: 'PC Buddy ஒரு வழிகாட்டி தளம் மட்டுமே. தயாரிப்பு வாரண்டி, GST பில் மற்றும் சேவைக்கான முழுப் பொறுப்பும் என் கடையினுடையது.' },
    ],
  },
  te: {
    formTitle: 'స్టోర్ పార్ట్‌నర్ నిజాయితీ ఒప్పందం (తప్పనిసరి)',
    formSubtitle: '₹99/నెల లిస్టింగ్ సమర్పించే ముందు ఈ 5 స్పష్టమైన నిబంధనలను అంగీకరించండి.',
    agreeLabel: 'నేను అంగీకరిస్తున్నాను / I Agree',
    submitLabel: 'ఒప్పందాన్ని ఆమోదించి ₹99/నెల లిస్టింగ్ సమర్పించండి',
    feeNote: 'అన్ని 5 బాక్సులను టిక్ చేసి షాప్ వివరాలు నమోదు చేసిన తర్వాతే బటన్ ఎనేబుల్ అవుతుంది.',
    clauses: [
      { id: 'exact_parts', title: '1. ఖచ్చితమైన పార్ట్స్ నిబద్ధత', text: 'కస్టమర్ ఫైనల్ చేసిన అదే బ్రాండ్ మరియు మోడల్ మాత్రమే బిగిస్తాను. రాతపూర్వక అనుమతి లేకుండా తక్కువ ధర పార్ట్ మార్చను.' },
      { id: 'genuine_software', title: '2. జెన్యూన్ సాఫ్ట్‌వేర్ మాత్రమే', text: 'పైరేటెడ్ లేదా క్రాక్డ్ సాఫ్ట్‌వేర్ ఎప్పుడూ ఇన్‌స్టాల్ చేయను. కేవలం అఫీషియల్ OS/ట్రయల్ మరియు డ్రైవర్లు మాత్రమే వాడతాను.' },
      { id: 'seven_photo_proof', title: '3. ఫైనల్ పేమెంట్ ముందు 7 ఫోటోల ప్రూఫ్', text: 'సీల్డ్ బాక్సులు, సీరియల్ నంబర్లు, వైరింగ్, GPU కేబుల్, పోర్ట్స్ మరియు లైవ్ BIOS స్క్రీన్ యొక్క 7 స్పష్టమైన ఫోటోలు షేర్ చేస్తాను.' },
      { id: 'silent_delist_no_refund', title: '4. ఉల్లంఘనపై సైలెంట్ డీలిస్టింగ్ & జీరో రిఫండ్', text: '3-స్ట్రైక్ వెరిఫికేషన్ తర్వాత నా షాప్ సైలెంట్‌గా తొలగించబడుతుంది మరియు ₹99/నెల ఫీజు రిఫండ్ ఉండదు.' },
      { id: 'independent_seller', title: '5. స్వతంత్ర విక్రేత బాధ్యత', text: 'PC Buddy కేవలం గైడ్ ప్లాట్‌ఫారమ్ మాత్రమే. వారంటీ, GST బిల్ మరియు కస్టమర్ సర్వీస్ పూర్తి బాధ్యత నా షాప్‌దే.' },
    ],
  },
  bn: {
    formTitle: 'স্টোর পার্টনার সততা চুক্তি (বাধ্যতামূলক)',
    formSubtitle: '₹৯৯/মাস লিস্টিং জমা দেওয়ার আগে নিচের ৫টি সহজ শর্ত পড়ে সম্মতি দিন।',
    agreeLabel: 'আমি সম্মত / I Agree',
    submitLabel: 'চুক্তি গ্রহণ করুন ও ₹৯৯/মাস লিস্টিং জমা দিন',
    feeNote: 'সব ৫টি বক্সে টিক দিয়ে দোকানের তথ্য পূরণ করলেই বোতাম চালু হবে।',
    clauses: [
      { id: 'exact_parts', title: '১. সঠিক পার্টসের অঙ্গীকার', text: 'কাস্টমার যে ব্র্যান্ড ও মডেল চূড়ান্ত করেছেন আমি ঠিক সেটাই লাগাব। লিখিত অনুমতি ছাড়া কোনো সস্তা পার্ট বদলাব না।' },
      { id: 'genuine_software', title: '২. আসল সফটওয়্যার মাত্র', text: 'কোনো ক্র্যাকড বা পাইরেটেড সফটওয়্যার ইনস্টল করব না। শুধু অফিশিয়াল/ট্রায়াল OS ও ড্রাইভার ব্যবহার করব।' },
      { id: 'seven_photo_proof', title: '৩. চূড়ান্ত পেমেন্টের আগে ৭টি পরিষ্কার ছবি', text: 'সিল্ড বক্স, সিরিয়াল নম্বর, ওয়্যারিং, GPU পাওয়ার কেবল, পোর্টস এবং লাইভ BIOS স্ক্রিনের ৭টি ছবি শেয়ার করব।' },
      { id: 'silent_delist_no_refund', title: '৪. নিয়ম ভাঙলে নীরব অপসারণ ও নো-রিফান্ড', text: 'যাচাইকৃত ৩-স্ট্রাইকের পর আমার দোকান নীরবে তালিকা থেকে সরানো হবে এবং ₹৯৯/মাস ফি ফেরত পাওয়া যাবে না।' },
      { id: 'independent_seller', title: '৫. স্বতন্ত্র বিক্রেতার দায়িত্ব', text: 'PC Buddy শুধু একটি গাইড প্ল্যাটফর্ম। ওয়ারেন্টি, GST বিল ও সার্ভিসের সম্পূর্ণ দায়িত্ব আমার দোকানের।' },
    ],
  },
  mr: {
    formTitle: 'दुकान पार्टनर प्रामाणिकपणा करार (अनिवार्य)',
    formSubtitle: '₹99/महिना लिस्टिंग सबमिट करण्यापूर्वी खालील सर्व 5 सोप्या अटी वाचून संमती द्या.',
    agreeLabel: 'मी सहमत आहे / I Agree',
    submitLabel: 'करार स्वीकारा आणि ₹99/महिना लिस्टिंग सबमिट करा',
    feeNote: 'सर्व 5 बॉक्स टिक करून दुकानाची माहिती भरल्यावरच बटण सुरू होईल.',
    clauses: [
      { id: 'exact_parts', title: '1. अचूक पार्ट्सची बांधिलकी', text: 'ग्राहकाने ठरवलेलाच ब्रँड आणि मॉडेल मी बसवेन. लेखी परवानगीशिवाय कोणताही स्वस्त पार्ट बदलणार नाही.' },
      { id: 'genuine_software', title: '2. केवळ अस्सल सॉफ्टवेअर', text: 'क्रॅक्ड किंवा पायरेटेड सॉफ्टवेअर कधीही इन्स्टॉल करणार नाही. फक्त अधिकृत/ट्रायल OS आणि ड्रायव्हर्स वापरणार.' },
      { id: 'seven_photo_proof', title: '3. अंतिम पेमेंटपूर्वी 7 स्पष्ट फोटो पुरावे', text: 'सीलबंद बॉक्स, सिरियल नंबर, वायरिंग, GPU पॉवर केबल, पोर्ट्स आणि लाईव्ह BIOS स्क्रीनचे 7 फोटो शेअर करेन.' },
      { id: 'silent_delist_no_refund', title: '4. नियमभंगावर सायलेंट डिलिस्टिंग व रिफंड नाही', text: '3-स्ट्राइक तपासणीनंतर माझे दुकान शांतपणे लिस्टिंगमधून काढले जाईल आणि ₹99/महिना फी परत मिळणार नाही.' },
      { id: 'independent_seller', title: '5. स्वतंत्र विक्रेत्याची जबाबदारी', text: 'PC Buddy फक्त एक माहिती प्लॅटफॉर्म आहे. वॉरंटी, GST बिल आणि ग्राहक सेवेची संपूर्ण जबाबदारी माझ्या दुकानाची असेल.' },
    ],
  },
  gu: {
    formTitle: 'સ્ટોર પાર્ટનર પ્રામાણિકતા કરાર (ફરજિયાત)',
    formSubtitle: '₹99/મહિના લિસ્ટિંગ સબમિટ કરતા પહેલાં નીચેની 5 સરળ શરતો વાંચીને સંમતિ આપો.',
    agreeLabel: 'હું સંમત છું / I Agree',
    submitLabel: 'કરાર સ્વીકારો અને ₹99/મહિના લિસ્ટિંગ સબમિટ કરો',
    feeNote: 'બધા 5 બોક્સ ટિક કરીને દુકાનની વિગતો ભર્યા પછી જ બટન ચાલુ થશે.',
    clauses: [
      { id: 'exact_parts', title: '1. ચોક્કસ પાર્ટ્સની પ્રતિબદ્ધતા', text: 'ગ્રાહકે નક્કી કરેલી જ બ્રાન્ડ અને મોડેલ લગાવીશ. લેખિત પરવાનગી વિના કોઈ સસ્તો પાર્ટ બદલીશ નહીં.' },
      { id: 'genuine_software', title: '2. ફક્ત અસલ સોફ્ટવેર', text: 'ક્રેક્ડ અથવા પાયરેટેડ સોફ્ટવેર ક્યારેય ઇન્સ્ટોલ નહીં કરું. ફક્ત ઓફિશિયલ/ટ્રાયલ OS અને ડ્રાઇવર્સ વાપરીશ.' },
      { id: 'seven_photo_proof', title: '3. અંતિમ પેમેન્ટ પહેલાં 7 સ્પષ્ટ ફોટો પુરાવા', text: 'સીલબંધ બોક્સ, સિરિયલ નંબર, વાયરિંગ, GPU પાવર કેબલ, પોર્ટ્સ અને લાઇવ BIOS સ્ક્રીનના 7 ફોટા શેર કરીશ.' },
      { id: 'silent_delist_no_refund', title: '4. નિયમ ભંગ પર સાયલન્ટ ડિલિસ્ટિંગ અને કોઈ રિફંડ નહીં', text: '3-સ્ટ્રાઇક ચકાસણી બાદ મારી દુકાન શાંતિથી લિસ્ટિંગમાંથી દૂર કરવામાં આવશે અને ₹99/મહિના ફી પરત નહીં મળે.' },
      { id: 'independent_seller', title: '5. સ્વતંત્ર વિક્રેતાની જવાબદારી', text: 'PC Buddy માત્ર એક ગાઇડ પ્લેટફોર્મ છે. વોરંટી, GST બિલ અને સર્વિસની સંપૂર્ણ જવાબદારી મારી દુકાનની રહેશે.' },
    ],
  },
  kn: {
    formTitle: 'ಸ್ಟೋರ್ ಪಾರ್ಟ್ನರ್ ಪ್ರಾಮಾಣಿಕತೆ ಒಪ್ಪಂದ (ಕಡ್ಡಾಯ)',
    formSubtitle: 'ಲಿಸ್ಟಿಂಗ್ ಸಲ್ಲಿಸುವ ಮೊದಲು ಎಲ್ಲಾ 5 ನಿಯಮಗಳನ್ನು ಓದಿ ಒಪ್ಪಿಗೆ ನೀಡಿ.',
    agreeLabel: 'ನಾನು ಒಪ್ಪುತ್ತೇನೆ / I Agree',
    submitLabel: 'ಒಪ್ಪಂದ ಸ್ವೀಕರಿಸಿ & ಸಲ್ಲಿಸಿ',
    feeNote: 'ಎಲ್ಲಾ 5 ಬಾಕ್ಸ್‌ಗಳನ್ನು ಟಿಕ್ ಮಾಡಿ ಅಂಗಡಿ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿದ ನಂತರವೇ ಸಲ್ಲಿಕೆ ಸಕ್ರಿಯವಾಗುತ್ತದೆ.',
    clauses: [
      { id: 'exact_parts', title: '1. ನಿಖರ ಪಾರ್ಟ್ಸ್ ಬದ್ಧತೆ', text: 'ಗ್ರಾಹಕರು ಆಯ್ಕೆ ಮಾಡಿದ ಅದೇ ಬ್ರಾಂಡ್ ಮತ್ತು ಮಾಡೆಲ್ ಅನ್ನು ಮಾತ್ರ ಅಳವಡಿಸುತ್ತೇನೆ. ಲಿಖಿತ ಅನುಮತಿ ಇಲ್ಲದೆ ಬದಲಾಯಿಸುವುದಿಲ್ಲ.' },
      { id: 'genuine_software', title: '2. ಅಧಿಕೃತ ಸಾಫ್ಟ್‌ವೇರ್ ಮಾತ್ರ', text: 'ಪೈರೇಟೆಡ್ ಅಥವಾ ಕ್ರ್ಯಾಕ್ಡ್ ಸಾಫ್ಟ್‌ವೇರ್ ಅನ್ನು ಎಂದಿಗೂ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡುವುದಿಲ್ಲ.' },
      { id: 'seven_photo_proof', title: '3. ಅಂತಿಮ ಪಾವತಿಗೆ ಮುನ್ನ 7 ಫೋಟೋ ಪುರಾವೆ', text: 'ಸೀಲ್ಡ್ ಬಾಕ್ಸ್, ಸೀರಿಯಲ್ ನಂಬರ್, ವೈರಿಂಗ್, GPU ಕೇಬಲ್ ಮತ್ತು ಲೈವ್ BIOS ಸ್ಕ್ರೀನ್ ಫೋಟೋಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳುತ್ತೇನೆ.' },
      { id: 'silent_delist_no_refund', title: '4. ನಿಯಮ ಉಲ್ಲಂಘನೆಯಲ್ಲಿ ಸೈಲೆಂಟ್ ಡಿಲಿಸ್ಟಿಂಗ್', text: '3-ಸ್ಟ್ರೈಕ್ ಪರಿಶೀಲನೆಯ ನಂತರ ನನ್ನ ಅಂಗಡಿಯನ್ನು ಪಟ್ಟಿಯಿಂದ ತೆಗೆದುಹಾಕಲಾಗುತ್ತದೆ.' },
      { id: 'independent_seller', title: '5. ಸ್ವತಂತ್ರ ಮಾರಾಟಗಾರರ ಜವಾಬ್ದಾರಿ', text: 'RigMitra ಮಾಹಿತಿ ವೇದಿಕೆ ಮಾತ್ರ. ವಾರಂಟಿ, 18% GST ಬಿಲ್ ಮತ್ತು ಸೇವೆ ನನ್ನ ಅಂಗಡಿಯ ಜವಾಬ್ದಾರಿಯಾಗಿದೆ.' },
    ],
  },
};
