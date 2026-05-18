(function () {
  const now = "2026-05-18T00:00:00.000Z";

  const defaultTests = [
    {
      id: "default-matematika",
      topicName: "Matematika",
      sourceType: "default",
      createdAt: now,
      questions: [
        {
          id: "math-1",
          question: "15 va 27 sonlarining yig‘indisi nechaga teng?",
          options: { A: "32", B: "42", C: "52", D: "62" },
          correctAnswer: "B",
          explanation: "15 ga 27 qo‘shilsa, 42 hosil bo‘ladi."
        },
        {
          id: "math-2",
          question: "9 sonining kvadrati nechaga teng?",
          options: { A: "18", B: "27", C: "81", D: "99" },
          correctAnswer: "C",
          explanation: "9 ning kvadrati 9 × 9 = 81."
        },
        {
          id: "math-3",
          question: "To‘g‘ri to‘rtburchak yuzi qanday topiladi?",
          options: {
            A: "Uzunlik va en ko‘paytiriladi",
            B: "Barcha tomonlar qo‘shiladi",
            C: "Uzunlik ikkiga bo‘linadi",
            D: "En uchga ko‘paytiriladi"
          },
          correctAnswer: "A",
          explanation: "To‘g‘ri to‘rtburchak yuzi uzunlik va en ko‘paytmasi bilan topiladi."
        },
        {
          id: "math-4",
          question: "1/2 kasri o‘nli kasrda qanday yoziladi?",
          options: { A: "0.25", B: "0.5", C: "1.2", D: "2.0" },
          correctAnswer: "B",
          explanation: "1 ni 2 ga bo‘lganda 0.5 chiqadi."
        }
      ]
    },
    {
      id: "default-ingliz-tili",
      topicName: "Ingliz tili",
      sourceType: "default",
      createdAt: now,
      questions: [
        {
          id: "eng-1",
          question: "“Book” so‘zining o‘zbekcha ma’nosi qaysi?",
          options: { A: "Daftar", B: "Kitob", C: "Qalam", D: "Sumka" },
          correctAnswer: "B",
          explanation: "“Book” so‘zi o‘zbek tilida “kitob” degan ma’noni bildiradi."
        },
        {
          id: "eng-2",
          question: "“I am a student” gapining ma’nosi qaysi?",
          options: {
            A: "Men o‘qituvchiman",
            B: "Men talabaman",
            C: "Men shifokorman",
            D: "Men sportchiman"
          },
          correctAnswer: "B",
          explanation: "“Student” so‘zi talaba yoki o‘quvchi ma’nosida ishlatiladi."
        },
        {
          id: "eng-3",
          question: "“Good morning” iborasi qachon aytiladi?",
          options: { A: "Ertalab", B: "Kechasi", C: "Tushdan keyin", D: "Yarim tunda" },
          correctAnswer: "A",
          explanation: "“Good morning” ertalab salomlashish uchun ishlatiladi."
        },
        {
          id: "eng-4",
          question: "“They” olmoshi qaysi ma’noni bildiradi?",
          options: { A: "Men", B: "Sen", C: "Ular", D: "Biz" },
          correctAnswer: "C",
          explanation: "“They” olmoshi “ular” ma’nosini beradi."
        }
      ]
    },
    {
      id: "default-tarix",
      topicName: "Tarix",
      sourceType: "default",
      createdAt: now,
      questions: [
        {
          id: "history-1",
          question: "Amir Temur davlatining poytaxti qaysi shahar bo‘lgan?",
          options: { A: "Buxoro", B: "Samarqand", C: "Xiva", D: "Termiz" },
          correctAnswer: "B",
          explanation: "Amir Temur davrida Samarqand yirik siyosiy va madaniy markaz bo‘lgan."
        },
        {
          id: "history-2",
          question: "Tarix fanining asosiy vazifasi nima?",
          options: {
            A: "O‘tmish voqealarini o‘rganish",
            B: "Kimyoviy tajribalar o‘tkazish",
            C: "Matematik misollar yechish",
            D: "Rasmlar chizish"
          },
          correctAnswer: "A",
          explanation: "Tarix fani insoniyat o‘tmishini manbalar asosida o‘rganadi."
        },
        {
          id: "history-3",
          question: "Arxeologlar asosan nimani o‘rganadi?",
          options: {
            A: "Yulduzlarni",
            B: "Qadimgi moddiy topilmalarni",
            C: "Faqat zamonaviy texnikani",
            D: "Musiqa asarlarini"
          },
          correctAnswer: "B",
          explanation: "Arxeologiya qadimgi buyumlar, inshootlar va topilmalar orqali tarixni o‘rganadi."
        },
        {
          id: "history-4",
          question: "Yozma manbalar tarix uchun nima beradi?",
          options: {
            A: "Ob-havo bashorati",
            B: "O‘tmish haqida ma’lumot",
            C: "Faqat rasm chizish usuli",
            D: "Sport natijalari"
          },
          correctAnswer: "B",
          explanation: "Yozma manbalar tarixiy voqealar va jamiyat hayoti haqida ma’lumot beradi."
        }
      ]
    },
    {
      id: "default-biologiya",
      topicName: "Biologiya",
      sourceType: "default",
      createdAt: now,
      questions: [
        {
          id: "bio-1",
          question: "Fotosintez jarayonida o‘simliklar nimani hosil qiladi?",
          options: { A: "Kislorod", B: "Temir", C: "Tuz", D: "Qum" },
          correctAnswer: "A",
          explanation: "Fotosintez jarayonida o‘simliklar kislorod ajratadi."
        },
        {
          id: "bio-2",
          question: "Inson tanasidagi eng katta organ qaysi?",
          options: { A: "Yurak", B: "Teri", C: "O‘pka", D: "Buyrak" },
          correctAnswer: "B",
          explanation: "Teri inson tanasidagi eng katta organ hisoblanadi."
        },
        {
          id: "bio-3",
          question: "Qon aylanishida yurakning vazifasi nima?",
          options: {
            A: "Qonni haydash",
            B: "Ovqatni hazm qilish",
            C: "Suyak hosil qilish",
            D: "Ko‘rishni ta’minlash"
          },
          correctAnswer: "A",
          explanation: "Yurak qon tomirlari bo‘ylab qonni haydaydi."
        },
        {
          id: "bio-4",
          question: "Hujayra nimaning asosiy tuzilish birligi hisoblanadi?",
          options: { A: "Tirik organizmning", B: "Tog‘ jinsining", C: "Kompyuterning", D: "Daryoning" },
          correctAnswer: "A",
          explanation: "Hujayra tirik organizmlarning asosiy tuzilish va faoliyat birligidir."
        }
      ]
    },
    {
      id: "default-informatika",
      topicName: "Informatika",
      sourceType: "default",
      createdAt: now,
      questions: [
        {
          id: "info-1",
          question: "Kompyuterning asosiy hisoblash qurilmasi qaysi?",
          options: { A: "Monitor", B: "Protsessor", C: "Printer", D: "Sichqoncha" },
          correctAnswer: "B",
          explanation: "Protsessor kompyuterda asosiy hisoblash amallarini bajaradi."
        },
        {
          id: "info-2",
          question: "HTML asosan nima uchun ishlatiladi?",
          options: {
            A: "Veb sahifa tuzilmasini yaratish uchun",
            B: "Kompyuterni o‘chirish uchun",
            C: "Viruslarni ko‘paytirish uchun",
            D: "Elektr simini ulash uchun"
          },
          correctAnswer: "A",
          explanation: "HTML veb sahifaning tuzilmasini belgilashda ishlatiladi."
        },
        {
          id: "info-3",
          question: "Fayl nomidagi kengaytma nimani bildiradi?",
          options: {
            A: "Fayl turi yoki formatini",
            B: "Kompyuter rangini",
            C: "Ekran o‘lchamini",
            D: "Klaviatura narxini"
          },
          correctAnswer: "A",
          explanation: "Kengaytma faylning qaysi formatda ekanini ko‘rsatadi."
        },
        {
          id: "info-4",
          question: "Algoritm nima?",
          options: {
            A: "Aniq ketma-ket bajariladigan amallar tartibi",
            B: "Faqat rasm fayli",
            C: "Kompyuter korpusi",
            D: "Internet tezligi"
          },
          correctAnswer: "A",
          explanation: "Algoritm masalani yechish uchun aniq amallar ketma-ketligidir."
        }
      ]
    }
  ];

  window.QuizPlatform = window.QuizPlatform || {};
  window.QuizPlatform.defaultTests = defaultTests;
})();
