// Offline agro-library content, AI summary fixtures, and quiz fixtures.

export type GuideCategory = 'Agronomiya' | 'Zoologiya va Hasharotlar' | 'Tuproqshunoslik';

export interface QuizQuestion {
  q: string;
  options: string[];
  correct: number; // index of the correct option
}

export interface Guide {
  id: string;
  title: string;
  category: GuideCategory;
  type: string; // "Qo'llanma" | "Atlas" | "Ma'lumotnoma"
  pages: number;
  content: string; // one paragraph
  aiSummary: string[]; // 3 key bullets
  quiz: QuizQuestion[]; // exactly 3 questions
}

export const LIBRARY_CATEGORIES: GuideCategory[] = [
  'Agronomiya',
  'Zoologiya va Hasharotlar',
  'Tuproqshunoslik',
];

export const GUIDES: Guide[] = [
  {
    id: 'atlas-hasharotlar',
    title: 'Foydali va zararli hasharotlar atlasi',
    category: 'Zoologiya va Hasharotlar',
    type: 'Atlas',
    pages: 42,
    content:
      "Dehqonchilikda barcha hasharotlar zararli emas: kaksinella qo'ng'izlari, laborlar va asalarilar zararkivandlarni o'zi yo'q qilib, hosilni oshiradi. Kolorado qo'ng'izi, shiralar va oq chivinlar esa barg, poya va mevalarni nobud qiladi. Atlasda O'zbekistonda eng ko'p uchraydigan 60 turning qisqacha tavsifi, rasmi va kurash usullari berilgan.",
    aiSummary: [
      "Kolorado qo'ng'izi lichinkalari eng ko'p zarar keltiradi — 1-2 yoshli lichinkalar davri kurash uchun eng qulay.",
      "Bitta kaksinella qo'ng'izi kuniga 40-50 tagacha shira yeydi — bu foydali hasharotni saqlash shart.",
      "Preparat purqishda foydali hasharotlar ham nobud bo'ladi — shu sababli biologik usullar ustuvor.",
    ],
    quiz: [
      {
        q: "Kolorado qo'ng'iziga qarshi kurash uchun eng qulay davr qaysi?",
        options: ['Lichinkalar 1-2 yoshli bosqichda', "Qo'ng'iz qishlagandan so'ng", 'Faqat tunda faol paytda'],
        correct: 0,
      },
      {
        q: "Kaksinella (qizil qo'ng'iz) qo'ng'izlari nimasi bilan foydali?",
        options: ['Tuproqni yumshatib haydaydi', 'Shira va boshqa zararkivandlarni yeydi', 'Faqat gullarni changlaydi'],
        correct: 1,
      },
      {
        q: 'Biologik kurash usuli qaysi?',
        options: ["Ko'proq azotli o'g'it berish", 'Tuproqni chuqur haydash', 'Trichogramma va laborlardan foydalanish'],
        correct: 2,
      },
    ],
  },
  {
    id: 'tomchilatib-sugorish',
    title: "Tomchilatib sug'orish qo'llanmasi",
    category: 'Agronomiya',
    type: "Qo'llanma",
    pages: 28,
    content:
      "Tomchilatib sug'orish suvni to'g'ridan-to'g'ri ildiz zonasiga tomchilar orqali yetkazadi: u yo'l bilan sug'orishga nisbatan suvni 40-60 foizga tejaydi, hosildorlikni 20-30 foizga oshiradi va begona o'tlar kam o'sadi. Qo'llanmada lenta va tomchi tuzatgich tanlash, filtr tozalash jadvali hamda Navoiy sharoitiga mos sug'orish normasi hisobi keltirilgan.",
    aiSummary: [
      "Sug'orishni erta tongda yoki kechqurun o'tkazing — peshin jaziramida suvning katta qismi bug'lanib ketadi.",
      "Tomchilatib lentani 5-10 santimetr chuqurlikda yotqizish va filtrni har 2 haftada yuvish xizhat muddatini uzaytiradi.",
      "Har 100 metr lenta uchun bosim 1 bar atrofida bo'lishi kerak — bu bir tekis sug'orishni ta'minlaydi.",
    ],
    quiz: [
      {
        q: "Tomchilatib sug'orish suvni qancha tejaydi?",
        options: ['5-10 foiz', '40-60 foiz', 'Umuman tejamaydi'],
        correct: 1,
      },
      {
        q: 'Qachon sug\'orish eng maqbul?',
        options: ['Peshin jaziramada', "Yomg'irdan so'ng darhol", 'Erta tongda yoki kechqurun'],
        correct: 2,
      },
      {
        q: "Tomchilatib lentani qancha chuqurlikda yotqizish tavsiya etiladi?",
        options: ['5-10 santimetr', '40-50 santimetr', 'Tuproq yuzasiga'],
        correct: 0,
      },
    ],
  },
  {
    id: 'tuprok-shorlanish',
    title: "Tuproq sho'rlanishiga qarshi kurash",
    category: 'Tuproqshunoslik',
    type: "Qo'llanma",
    pages: 36,
    content:
      "Sho'rlangan tuproqda tuzlar yig'iladi va o'simlik ildizi suvni o'ziga torta olmaydi: barglar sarg'ayadi, hosil 30-40 foizga pasayadi. Navoiy va Buxoro viloyatlarida bu muammo, asosan, sug'orish suvi tarkibi bilan bog'liq. Qo'llanmada sho'rlanish darajasini aniqlash, yuvish sug'orishini hisoblash, gips va organik o'g'itlar dozasi hamda sho'rga chidamli ekinlar ro'yxati bayon etilgan.",
    aiSummary: [
      "Yuvish sug'orishini faqat drenaj mavjud bo'lganda o'tkazing — aks holda tuzlar yana yig'iladi.",
      "Gips va chirigan go'ng birgalikda qo'llanilsa, tuproqning tuz rejimi 1-2 mavsumda tiklanadi.",
      "Beda va jo'xori kabi chuqur ildizli ekinlar sho'rlanishni sekinlashtirib, tuzlarni pastga suradi.",
    ],
    quiz: [
      {
        q: 'Yuvish sug\'orishidan oldin nima shart?',
        options: ['Drenaj tizimi bo\'lishi', "Tuproqni o'g'itlash", 'Ekin ekib bo\'lishi'],
        correct: 0,
      },
      {
        q: "Sho'rlangan tuproqqa eng foydali organik chora?",
        options: ['Faqat haydash', 'Chirigan go\'ng va kompost', "Ko'proq mineral o'g'it"],
        correct: 1,
      },
      {
        q: "Sho'rga chidamli ekinlar qaysilar?",
        options: ['Qovun va qovoq', 'Sarimsoq va reyhan', 'Beda va jo\'xori'],
        correct: 2,
      },
    ],
  },
  {
    id: 'goza-navlari',
    title: "G'o'za navlari va ekish muddatlari",
    category: 'Agronomiya',
    type: "Qo'llanma",
    pages: 51,
    content:
      "Navoiy viloyatida g'o'za urug'i tuproq 12-14 daraja issiqqa yetganda — odatda 25 martdan 10 aprelgacha — ekiladi. To'g'ri tanlangan nav chidamlilik, hosildorlik va tola sifatini birga hal qiladi. Qo'llanmada mahalliy navlar taqqoslanadi, urug'ni davolash va ekish jadvali, birinchi sug'orish muddatlari keltirilgan.",
    aiSummary: [
      "Tuproq 3-5 santimetr chuqurlikda 12-14 darajaga qiziguncha kutish tavsiya etiladi — erta ekish unib chiqishni 20-30 foizga tushiradi.",
      "Urug'ni 3-4 santimetr chuqurlikda ekish va birinchi sug'orishni 3-4 yaproqcha bosqichida o'tkazing.",
      "Bir maydonda g'o'zani 3 yildan ko'p ketma-ket ekish tuproq kasalliklarini (vilt) ko'paytiradi.",
    ],
    quiz: [
      {
        q: "G'o'za ekish uchun tuproq harorati kamida qancha bo'lishi kerak?",
        options: ['5-7 daraja', '12-14 daraja', '25-28 daraja'],
        correct: 1,
      },
      {
        q: 'Birinchi sug\'orish qachon o\'tkaziladi?',
        options: ['Ekishdan darhol keyin', 'Gullash tugagandan so\'ng', '3-4 yaproqcha bosqichida'],
        correct: 2,
      },
      {
        q: 'Almashlab ekish nimani kamaytiradi?',
        options: ['Tuproq kasalliklarini', "Urug' unib chiqishini", 'Maydon haroratini'],
        correct: 0,
      },
    ],
  },
  {
    id: 'pomidor-kasalliklar',
    title: 'Pomidor kasalliklari: oldini olish',
    category: 'Agronomiya',
    type: "Qo'llanma",
    pages: 33,
    content:
      "Pomidorning eng xavfli kasalliklari — fitoftorozi, bakterial vilt va un-shudring. Ular harorat 20-28 daraja va namlik yuqori bo'lganda tez tarqaladi. Profilaktika oddiy: urug'ni ekishdan oldin davolash, o'simlik orasini havodor qoldirish va barglarni ho' qilmasdan ildiz ostidan sug'orish. Qo'llanmada kasallik belgilari jadvali va preparatlar taqvimi berilgan.",
    aiSummary: [
      "Kechqurun sug'orish barglarni ho' qilib, fitoftorozi xavfini bir necha barobar oshiradi — faqat ertalab sug'oring.",
      "Pomidor va kartoshkani ketma-ket ekish fitoftorozi kuchaytiradi — orasiga boshqa ekin qo'shing.",
      "Birinchi jigarrang dog' ko'rinishida o'simlikni darhol olib tashlash tarqalishni to'xtatadi.",
    ],
    quiz: [
      {
        q: 'Fitoftorozi qachon tez tarqaladi?',
        options: ['Quruq issiq havoda', 'Harorat 20-28 daraja va namlik yuqorida', 'Sovuq tunda'],
        correct: 1,
      },
      {
        q: "Sug'orishni qanday o'tkazish kerak?",
        options: ['Ertalab, ildiz ostidan', 'Kechqurun, barg ustidan', 'Peshinda, yomg\'ir kabi'],
        correct: 0,
      },
      {
        q: 'Fitoftorozi belgisi qanday?',
        options: ["Bargda oq un qublamalari", 'Bargda sariq chiziqlar', 'Bargda jigarrang dog\'lar'],
        correct: 2,
      },
    ],
  },
  {
    id: 'organik-ogitlar',
    title: "Organik o'g'itlar: go'ng va kompost",
    category: 'Tuproqshunoslik',
    type: "Ma'lumotnoma",
    pages: 24,
    content:
      "Organik o'g'itlar tuproq tuzilishini yaxshilaydi, namlikni ushlab turadi va mikroorganizmlarni jonlandiradi. To'liq chirigan go'ng tuproqni azot bilan boyitib, 3 yilgacha ta'sir qiladi; kompostni o'zingiz tayyorlash uchun o'simlik qoldiqlari, go'ng va tuproqni qatlamlab teriladi va uyum har 2 haftada ho'kib ag'dartiladi. Ma'lumotnomada dozalar, qo'llash muddatlari va ekinlarga mos turlari tushuntirilgan.",
    aiSummary: [
      "Yangi (chirimagan) go'ng ildizni kuydiradi — uni berishdan oldin kamida 6 oy saqlash kerak.",
      "Kompost uyumiga har qatlamga tuproq va bir muqova ohak qo'shsangiz, hidi yo'qoladi va pishish tezlashadi.",
      "Beda va jo'xori kabi ekinlarni gullashdan oldin haylash tuproqqa tabiiy azot qo'shadi.",
    ],
    quiz: [
      {
        q: "Yangi go'ng bilan chirigan go'ngning farqi nimada?",
        options: ["Yangi go'ng foydaliroq hisoblanadi", "Ular orasida farq yo'q", "Chirigan go'ng ildizni kuydirmaydi va ozuqaga tayyor"],
        correct: 2,
      },
      {
        q: "Kompost uyumini qanchada ag'dartish kerak?",
        options: ['Har 2 haftada', 'Har kuni', 'Yiliga bir marta'],
        correct: 0,
      },
      {
        q: "Yashil o'g'it (siderat) nima?",
        options: ['Ekinni haylab tuproqqa singdirish', "Mineral o'g'itni suvda eritish", "O'tloqni o'rimlab quritish"],
        correct: 0,
      },
    ],
  },
  {
    id: 'bugdoy-urugligi',
    title: 'Bug\'doy urug\'ligini tanlash',
    category: 'Agronomiya',
    type: "Qo'llanma",
    pages: 19,
    content:
      "Kuzgi bug'doy viloyatimizda sentabr oxiri — oktabr o'rtasida ekiladi: ildizlar qishga qadar yaxshi o'rnashib ulguradi. Urug' tanlashda asosiy mezonlar — navning qishga chidamliligi, kasalliklarga bardoshliligi va don unib chiqish sifati. Qo'llanmada urug'likni tozalash, davolash va saqlash qoidalari hamda gektarga sarf normasi keltirilgan.",
    aiSummary: [
      "Sertifikatlangan urug'ning unib chiqishi kamida 90 foiz bo'lishi shart — arzon urug'lik hosilni o'nlab foizga tushiradi.",
      "1 gektarga o'rtacha 140-180 kilogramm urug' sarflanadi — qalin ekishdan don siifiyati pasayadi.",
      "Kech ekish (15 oktabrdan so'ng) hosilni odatda 20 foizgacha kamaytiradi — muddatni ushlang.",
    ],
    quiz: [
      {
        q: 'Kuzgi bug\'doy qachon ekiladi?',
        options: ['Sentabr oxiri — oktabr o\'rtasi', 'Mart oyida', 'Iyun oyida'],
        correct: 0,
      },
      {
        q: "Sifatli urug'ning unib chiqishi kamida qancha?",
        options: ['50 foiz', '90 foiz', "Hech qanday talab yo'q"],
        correct: 1,
      },
      {
        q: 'Kech ekish oqibati nima?',
        options: ['Hosil 20 foizgacha kamayadi', 'Hosil ortadi', "Hech qanday o'zgarish bo'lmaydi"],
        correct: 0,
      },
    ],
  },
];
