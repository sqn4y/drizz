import { db } from "./index";
import { languages, lessons, vocabulary, quizzes, folkloreTexts, dictionaryWords } from "./schema";
import { eq } from "drizzle-orm";

export async function seedDatabase() {
  console.log("Starting database seeding process...");

  // 1. Seed Languages
  const existingLanguages = await db.select().from(languages);
  if (existingLanguages.length > 0) {
    console.log("Database already seeded with languages. Skipping insertion of languages, but updating lessons/folklore to ensure fresh contents...");
  } else {
    console.log("Seeding languages...");
    await db.insert(languages).values([
      {
        id: "tatar",
        name: "Татарский язык",
        englishName: "Tatar",
        region: "Республика Татарстан",
        speakersCount: "4 280 000",
        family: "Тюркская семья, кыпчакская группа",
        unescoStatus: "Уязвимый (Vulnerable)",
        description: "Один из наиболее развитых и распространенных языков народов России. Обладает богатейшей литературой, прессой, театральной и музыкальной культурой. Татарский язык имеет статус государственного в Татарстане и активно функционирует в повседневной и культурной жизни миллионов людей.",
        alphabet: "Кириллица с 6 дополнительными буквами: Әә (широкий э), Җҗ (мягкий ж), Ңң (задненёбный н), Өө (огубленный э), Үү (огубленный у), Һһ (придыхательный х). Ударение почти всегда падает на последний слог.",
        cultureInfo: "Главным праздником является Сабантуй — торжество в честь окончания весенних полевых работ с конными скачками, борьбой Корэш и песнями. Традиционная кухня славится выпечкой: эчпочмак (треугольники), чак-чак (тесто в меду), бэлиш (мясной пирог), кыстыбый.",
        heroImage: "https://images.unsplash.com/photo-1590073844006-33379778ae09?auto=format&fit=crop&w=1200&q=80",
      },
      {
        id: "yakut",
        name: "Якутский язык (Саха тыла)",
        englishName: "Yakut (Sakha)",
        region: "Республика Саха (Якутия)",
        speakersCount: "450 000",
        family: "Тюркская семья, сибирская ветвь",
        unescoStatus: "Уязвимый (Vulnerable)",
        description: "Уникальный тюркский язык, сформировавшийся в условиях изоляции на севере в контакте с монгольскими и тунгусо-маньчжурскими наречиями. Имеет развитую систему долготы гласных (короткие и долгие гласные меняют смысл слова) и богат образной экспрессивной лексикой.",
        alphabet: "Использует кириллицу со специфическими буквами: Ҕҕ (звонкий х), Дь дь (мягкий дж), Ҥҥ (носовой н), Нь нь (мягкий н), Өө, Үү. Также характерны дифтонги: уо, үө, ыа, иэ.",
        cultureInfo: "Культура Саха неразрывно связана с эпосом Олонхо (шедевр ЮНЕСКО) и летним праздником возрождения природы Ысыах. Во время Ысыаха пьют кумыс из резных деревянных сосудов — чоронов, танцуют круговой танец осуохай и играют на хомусе (варгане).",
        heroImage: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80",
      },
      {
        id: "buryat",
        name: "Бурятский язык (Буряад хэлэн)",
        englishName: "Buryat",
        region: "Республика Бурятия, Иркутская область, Забайкальский край",
        speakersCount: "218 500",
        family: "Монгольская семья, северная подгруппа",
        unescoStatus: "На грани исчезновения (Endangered)",
        description: "Красивый монгольский язык кочевников Прибайкалья и забайкальских степей. Язык тесно связан с тибетско-буддийской философией, традиционной экологической культурой номадов и грандиозным эпосом «Гэсэр».",
        alphabet: "Современный алфавит основан на кириллице с добавлением трех букв: Өө (огубленный о), Үү (огубленный у), Һһ (гортанный h, как английский h). Особенность произношения — закон гармонии гласных (сингармонизм).",
        cultureInfo: "Ключевой праздник — Сагаалган (Новый год по лунному календарю). Традиционный круговой танец ёхор объединяет сотни людей. Любимое блюдо — буузы (позы), сочные паровые мясные кармашки, которые едят руками, выпивая ароматный бульон внутри.",
        heroImage: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
      },
      {
        id: "chechen",
        name: "Чеченский язык (Нохчийн мотт)",
        englishName: "Chechen",
        region: "Чеченская Республика",
        speakersCount: "1 355 000",
        family: "Нахско-дагестанская семья, нахская группа",
        unescoStatus: "Уязвимый (Vulnerable)",
        description: "Один из крупнейших автохтонных языков Кавказа. Обладает исключительно богатой и самобытной фонетикой (десятки согласных и гласных звуков), а также сложнейшей грамматикой с эргативным строем предложения и системой грамматических классов (родов).",
        alphabet: "Основан на кириллице с активным использованием знака «I» (палочка) для передачи гортанных, абруптивных и глубоко-задненёбных звуков (например, кх, кI, тI, гI, хь, аь, оь).",
        cultureInfo: "В основе чеченской культуры лежит кодекс чести «Нохчалла» — свод правил благородного поведения, уважения к старшим и гостю. Национальное блюдо — жижиг-галнаш (варёное мясо с галушками из пшеничной или кукурузной муки и чесночным бульоном), а также чуду/чепалгаш.",
        heroImage: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
      }
    ]);
  }

  // Helper to safely seed lessons and keep track of IDs
  // Since we might run seed multiple times or want to rebuild cleanly:
  // Let's clear previous lessons/vocab/quizzes if needed, or check if we can insert fresh ones
  const lessonCount = await db.select().from(lessons);
  if (lessonCount.length > 0) {
    console.log("Lessons already seeded. Skipping lessons seeding to prevent duplicates.");
    return;
  }

  console.log("Seeding lessons, vocabulary, and quizzes...");

  // --- TATAR LESSON 1 ---
  const [tatarLesson1] = await db.insert(lessons).values({
    languageId: "tatar",
    title: "Урок 1: Приветствие и знакомство (Танышу)",
    order: 1,
    description: "Научитесь здороваться, вежливо обращаться к собеседнику, называть свое имя и спрашивать, как дела.",
    grammarRules: "В татарском языке нет грамматического рода (нет деления на он/она/оно). Личные местоимения: Мин (Я), Син (Ты), Ул (Он/Она/Оно). Чтобы сказать 'мое имя', к слову 'исем' (имя) добавляется притяжательное окончание '-ем' -> 'минем исемем'."
  }).returning();

  await db.insert(vocabulary).values([
    {
      lessonId: tatarLesson1.id,
      word: "Исәнмесез!",
      transliteration: "Isenmesez",
      translation: "Здравствуйте! (Уважительно или во множественном числе)",
      exampleSentence: "Исәнмесез, хөрмәтле укытучы!",
      exampleTranslation: "Здравствуйте, уважаемый учитель!"
    },
    {
      lessonId: tatarLesson1.id,
      word: "Сәлам!",
      transliteration: "Selam",
      translation: "Привет! (Дружеское)",
      exampleSentence: "Сәлам, Марат! Ничек хәлләр?",
      exampleTranslation: "Привет, Марат! Как дела?"
    },
    {
      lessonId: tatarLesson1.id,
      word: "Хәерле иртә!",
      transliteration: "Khayerle irte",
      translation: "Доброе утро!",
      exampleSentence: "Хәерле иртә, әнием!",
      exampleTranslation: "Доброе утро, мама!"
    },
    {
      lessonId: tatarLesson1.id,
      word: "Рәхмәт",
      transliteration: "Rakhmet",
      translation: "Спасибо",
      exampleSentence: "Ярдәмегез өчен зур рәхмәт!",
      exampleTranslation: "Большое спасибо за вашу помощь!"
    },
    {
      lessonId: tatarLesson1.id,
      word: "Синең исемең ничек?",
      transliteration: "Sinen isemen nichek",
      translation: "Как тебя зовут?",
      exampleSentence: "Сәлам! Синең исемең ничек?",
      exampleTranslation: "Привет! Как тебя зовут?"
    },
    {
      lessonId: tatarLesson1.id,
      word: "Минем исемем...",
      transliteration: "Minem isemem...",
      translation: "Меня зовут...",
      exampleSentence: "Минем исемем Айрат, ә синең?",
      exampleTranslation: "Меня зовут Айрат, а тебя?"
    },
    {
      lessonId: tatarLesson1.id,
      word: "Сау булыгыз!",
      transliteration: "Sau bulygyz",
      translation: "До свидания! (Уважительно)",
      exampleSentence: "Көнгә кадәр, сау булыгыз!",
      exampleTranslation: "До встречи, до свидания!"
    }
  ]);

  await db.insert(quizzes).values([
    {
      lessonId: tatarLesson1.id,
      question: "Как переводится на татарский язык вежливое приветствие «Здравствуйте!»?",
      type: "multiple-choice",
      options: JSON.stringify(["Сәлам", "Исәнмесез", "Сау булыгыз", "Рәхмәт"]),
      correctAnswer: "Исәнмесез",
      explanation: "«Исәнмесез» переводится как «Здравствуйте», а «Сәлам» — это неформальное «Привет»."
    },
    {
      lessonId: tatarLesson1.id,
      question: "Выберите верный перевод фразы «Синең исемең ничек?»",
      type: "multiple-choice",
      options: JSON.stringify(["Как дела?", "Где ты живешь?", "Как тебя зовут?", "Какая погода?"]),
      correctAnswer: "Как тебя зовут?",
      explanation: "«Исем» означает «имя», «ничек» — «как», «синең» — «твое». Дословно: «Твое имя как?»"
    },
    {
      lessonId: tatarLesson1.id,
      question: "Какое слово используется для выражения благодарности («Спасибо»)?",
      type: "multiple-choice",
      options: JSON.stringify(["Сәлам", "Рәхмәт", "Яхшы", "Хәерле иртә"]),
      correctAnswer: "Рәхмәт",
      explanation: "«Рәхмәт» — это универсальное татарское слово, означающее «Спасибо»."
    }
  ]);


  // --- TATAR LESSON 2 ---
  const [tatarLesson2] = await db.insert(lessons).values({
    languageId: "tatar",
    title: "Урок 2: Моя семья (Минем гаиләм)",
    order: 2,
    description: "Познакомьтесь с названиями членов семьи и научитесь рассказывать о своих родственниках.",
    grammarRules: "Притяжательные окончания очень важны: Әти (папа) -> Әтием (мой папа). Әни (мама) -> Әнием (моя мама). Көн (день) -> Көнем (мой день). Окончания меняются в зависимости от мягкости или твердости гласных в слове (закон сингармонизма)."
  }).returning();

  await db.insert(vocabulary).values([
    {
      lessonId: tatarLesson2.id,
      word: "Гаилә",
      transliteration: "Gailya",
      translation: "Семья",
      exampleSentence: "Минем гаиләм зур.",
      exampleTranslation: "Моя семья большая."
    },
    {
      lessonId: tatarLesson2.id,
      word: "Әни",
      transliteration: "Eni",
      translation: "Мама",
      exampleSentence: "Әнием тәмле ашлар пешерә.",
      exampleTranslation: "Моя мама готовит вкусную еду."
    },
    {
      lessonId: tatarLesson2.id,
      word: "Әти",
      transliteration: "Eti",
      translation: "Папа",
      exampleSentence: "Әтием инженер булып эшли.",
      exampleTranslation: "Мой папа работает инженером."
    },
    {
      lessonId: tatarLesson2.id,
      word: "Ул",
      transliteration: "Ul",
      translation: "Сын (также означает 'он')",
      exampleSentence: "Минем ике улым бар.",
      exampleTranslation: "У меня есть два сына."
    },
    {
      lessonId: tatarLesson2.id,
      word: "Кыз",
      transliteration: "Kyz",
      translation: "Дочь (также означает 'девочка')",
      exampleSentence: "Сезнең кызыгыз бик акыллы.",
      exampleTranslation: "Ваша дочь очень умная."
    }
  ]);

  await db.insert(quizzes).values([
    {
      lessonId: tatarLesson2.id,
      question: "Какое татарское слово переводится как «Мама»?",
      type: "multiple-choice",
      options: JSON.stringify(["Әти", "Әни", "Ул", "Кыз"]),
      correctAnswer: "Әни",
      explanation: "«Әни» — мама, а «Әти» — папа."
    },
    {
      lessonId: tatarLesson2.id,
      question: "Что означает слово «Ул» в контексте семейных отношений?",
      type: "multiple-choice",
      options: JSON.stringify(["Отец", "Сын", "Дочь", "Брат"]),
      correctAnswer: "Сын",
      explanation: "Слово «Ул» переводится как «сын» (а также выступает в роли местоимения «он»)."
    }
  ]);


  // --- YAKUT LESSON 1 ---
  const [yakutLesson1] = await db.insert(lessons).values({
    languageId: "yakut",
    title: "Урок 1: Первые слова и приветствия (Бастакы кэпсэтии)",
    order: 1,
    description: "Основные фразы вежливости, знакомства и приветствий в Якутии.",
    grammarRules: "В языке Саха долгие гласные пишутся двойными буквами (аа, оо, уу, ии, ыы, ээ, өө, үү). Они произносятся в два раза дольше и полностью меняют смысл. Например: 'ат' (лошадь) и 'аат' (имя). Будьте внимательны к долготе гласных!"
  }).returning();

  await db.insert(vocabulary).values([
    {
      lessonId: yakutLesson1.id,
      word: "Эҕэрдэ!",
      transliteration: "Egerde!",
      translation: "Привет! / Поздравляю!",
      exampleSentence: "Үтүө күнүнэн, эҕэрдэ!",
      exampleTranslation: "Добрый день, привет!"
    },
    {
      lessonId: yakutLesson1.id,
      word: "Махтал!",
      transliteration: "Makhtal!",
      translation: "Спасибо!",
      exampleSentence: "Бириэмэҥ иһин улахан махтал!",
      exampleTranslation: "Большое спасибо за твое время!"
    },
    {
      lessonId: yakutLesson1.id,
      word: "Баһаалыста",
      transliteration: "Bahaalysta",
      translation: "Пожалуйста / Будьте добры",
      exampleSentence: "Ыстакаан ууну кут, баһаалыста.",
      exampleTranslation: "Налей стакан воды, пожалуйста."
    },
    {
      lessonId: yakutLesson1.id,
      word: "Эн аатыҥ ким диэний?",
      transliteration: "En aatyn kim diieniy?",
      translation: "Как тебя зовут?",
      exampleSentence: "Нөрүөн-нөргүй! Эн аатыҥ ким диэний?",
      exampleTranslation: "Почтение вам! Как тебя зовут?"
    },
    {
      lessonId: yakutLesson1.id,
      word: "Мин аатым...",
      transliteration: "Min aatym...",
      translation: "Меня зовут...",
      exampleSentence: "Мин аатым Ньургун.",
      exampleTranslation: "Меня зовут Ньургун."
    },
    {
      lessonId: yakutLesson1.id,
      word: "Үтүө сарсыарданан!",
      transliteration: "Utyuo sarsyardanan",
      translation: "Доброе утро!",
      exampleSentence: "Эбээ, үтүө сарсыарданан!",
      exampleTranslation: "Бабушка, доброе утро!"
    },
    {
      lessonId: yakutLesson1.id,
      word: "Көрсүөххэ диэри!",
      transliteration: "Korsyuokhke dieri",
      translation: "До свидания! (До встречи)",
      exampleSentence: "Эргиллэн кэлиэм, күндү доҕор, көрсүөххэ диэри!",
      exampleTranslation: "Я вернусь, дорогой друг, до свидания!"
    }
  ]);

  await db.insert(quizzes).values([
    {
      lessonId: yakutLesson1.id,
      question: "Какое слово выражает благодарность («Спасибо») в якутском языке?",
      type: "multiple-choice",
      options: JSON.stringify(["Эҕэрдэ", "Махтал", "Баһаалыста", "Эн аатыҥ"]),
      correctAnswer: "Махтал",
      explanation: "«Махтал» переводится как «Спасибо / благодарность». Отсюда же глагол «махтан» — благодарить."
    },
    {
      lessonId: yakutLesson1.id,
      question: "Как переводится фраза «Көрсүөххэ диэри!»?",
      type: "multiple-choice",
      options: JSON.stringify(["Доброе утро", "Как дела?", "До свидания (До встречи)", "Добро пожаловать"]),
      correctAnswer: "До свидания (До встречи)",
      explanation: "«Көрсүөххэ диэри» буквально переводится как «До момента, пока не увидимся вновь»."
    }
  ]);


  // --- BURYAT LESSON 1 ---
  const [buryatLesson1] = await db.insert(lessons).values({
    languageId: "buryat",
    title: "Урок 1: Приветствие и пожелания благополучия",
    order: 1,
    description: "Познакомьтесь с культурой благожеланий бурят и выучите первые фразы.",
    grammarRules: "В бурятском языке ключевая гласная согласуется по закону гармонии гласных (мужские: а, о, у; женские: э, ө, ү; нейтральный: и). Особое гортанное «h» заменяет историческое обшемонгольское «с». Например: монгольское 'сайн' в бурятском звучит близко к традиционному 'сайн байна', но часто пишется и читается мягче."
  }).returning();

  await db.insert(vocabulary).values([
    {
      lessonId: buryatLesson1.id,
      word: "Сайн байна!",
      transliteration: "Sain baina!",
      translation: "Здравствуйте! (Буквально: 'Хорошо ли поживаете?')",
      exampleSentence: "Сайн байна, хүндэтэ нүхэд!",
      exampleTranslation: "Здравствуйте, уважаемые друзья!"
    },
    {
      lessonId: buryatLesson1.id,
      word: "Мэндэ!",
      transliteration: "Mende!",
      translation: "Привет! / Здравия!",
      exampleSentence: "Орон нутгийн зондо мэндэ!",
      exampleTranslation: "Привет жителям родного края!"
    },
    {
      lessonId: buryatLesson1.id,
      word: "Баярлалаа",
      transliteration: "Bayarlalaa",
      translation: "Спасибо (Буквально: 'Я порадовался')",
      exampleSentence: "Бикэшэ баярлалаа туһаламжадашни!",
      exampleTranslation: "Огромное спасибо за твою помощь!"
    },
    {
      lessonId: buryatLesson1.id,
      word: "Баяртай!",
      transliteration: "Bayartai!",
      translation: "До свидания / Счастливо! (Буквально: 'С радостью!')",
      exampleSentence: "Үдэшэ болобо, баяртай!",
      exampleTranslation: "Наступил вечер, до свидания!"
    },
    {
      lessonId: buryatLesson1.id,
      word: "Шинии нэрэ хэн бэ?",
      transliteration: "Shinii nere khen be?",
      translation: "Как тебя зовут?",
      exampleSentence: "Мэндэ! Шинии нэрэ хэн бэ?",
      exampleTranslation: "Привет! Как тебя зовут?"
    }
  ]);

  await db.insert(quizzes).values([
    {
      lessonId: buryatLesson1.id,
      question: "Какое выражение является универсальным и благожелательным приветствием в бурятском?",
      type: "multiple-choice",
      options: JSON.stringify(["Баяртай", "Баярлалаа", "Сайн байна!", "Хэн бэ"]),
      correctAnswer: "Сайн байна!",
      explanation: "«Сайн байна!» — традиционная форма приветствия, означающая буквально «Вы хороши / всё хорошо»."
    }
  ]);


  // --- CHECHEN LESSON 1 ---
  const [chechenLesson1] = await db.insert(lessons).values({
    languageId: "chechen",
    title: "Урок 1: Традиционное приветствие (Маршалла хаттар)",
    order: 1,
    description: "Изучите основы чеченского приветствия, формулы гостеприимства и благодарности.",
    grammarRules: "Чеченские приветствия различаются по полу адресата! Мужчине говорят 'Марша вогӀийла' (во-гийла, где 'в' — показатель мужского класса). Женщине говорят 'Марша йогӀийла' ('й' — показатель женского класса). Группе людей — 'Марша догӀийла' ('д' — класс множественного числа). Ответ на приветствие: 'Делера маршалла хьуна' (Божьего мира тебе)."
  }).returning();

  await db.insert(vocabulary).values([
    {
      lessonId: chechenLesson1.id,
      word: "Марша вогӀийла!",
      transliteration: "Marsha voghiyla!",
      translation: "Добро пожаловать! (Обращение к мужчине)",
      exampleSentence: "Хьаша, хьо марша вогӀийла сан хӀусаме!",
      exampleTranslation: "Гость, добро пожаловать в мой дом!"
    },
    {
      lessonId: chechenLesson1.id,
      word: "Марша йогӀийла!",
      transliteration: "Marsha yoghiyla!",
      translation: "Добро пожаловать! (Обращение к женщине)",
      exampleSentence: "Йиша, хьо марша йогӀийла!",
      exampleTranslation: "Сестра, добро пожаловать!"
    },
    {
      lessonId: chechenLesson1.id,
      word: "Де дика хуьлда хьан!",
      transliteration: "De dika khuylda khan!",
      translation: "Добрый день тебе!",
      exampleSentence: "Сан доттагӀ, де дика хуьлда хьан!",
      exampleTranslation: "Мой друг, добрый день тебе!"
    },
    {
      lessonId: chechenLesson1.id,
      word: "Баркалла!",
      transliteration: "Barkalla!",
      translation: "Спасибо! (Благодарность)",
      exampleSentence: "ГӀодарна баркалла хьуна!",
      exampleTranslation: "Спасибо тебе за поддержку!"
    },
    {
      lessonId: chechenLesson1.id,
      word: "Муха ду гӀуллакхаш?",
      transliteration: "Mukha du ghullakhash?",
      translation: "Как идут дела?",
      exampleSentence: "Дика ду, баркалла, хьан муха ду?",
      exampleTranslation: "Хорошо, спасибо, а у тебя как?"
    },
    {
      lessonId: chechenLesson1.id,
      word: "Iодика йойла!",
      transliteration: "Iodika yoyla!",
      translation: "До свидания! (Буквально: 'Пусть ночь/оставшееся время будет добрым')",
      exampleSentence: "Сарахь вогӀур ву со, Iодика йойла!",
      exampleTranslation: "Я приду вечером, до свидания!"
    }
  ]);

  await db.insert(quizzes).values([
    {
      lessonId: chechenLesson1.id,
      question: "Какое приветствие вы выберете при встрече с другом-мужчиной, приглашая его войти?",
      type: "multiple-choice",
      options: JSON.stringify(["Марша йогӀийла", "Марша вогӀийла", "Iодика йойла", "Баркалла"]),
      correctAnswer: "Марша вогӀийла",
      explanation: "Буква «в» в «вогӀийла» — это показатель класса мужчин (класс «В»). Для женщин используется «й» — «йогӀийла»."
    },
    {
      lessonId: chechenLesson1.id,
      question: "Как по-чеченски звучит искренняя благодарность («Спасибо»)?",
      type: "multiple-choice",
      options: JSON.stringify(["Де дика хуьлда", "Баркалла", "Муха ду", "Iодика йойла"]),
      correctAnswer: "Баркалла",
      explanation: "Слово «Баркалла» заимствовано из арабского («Баракаллах» — да благословит тебя Бог), но прочно укоренилось как стандартное «Спасибо»."
    }
  ]);


  // 4. Seed folklore texts
  console.log("Seeding folklore texts...");
  await db.insert(folkloreTexts).values([
    {
      languageId: "tatar",
      title: "Габдулла Тукай — «Шурале» (Отрывок из поэмы)",
      genre: "Сказка / Поэма",
      contentNative: `Нәкъ Казан артында бардыр бер авыл — «Кырлай» диләр;
Җырлаганда кошларга да шунда зур җайлар тия.
Бу авылның таулары бар, чатнаган салкын суы,
Урманы бар — ай-һай урманы, чиге юк, бик зур соры.
Нәкъ ошбу урманда йөри бер куркыныч урман җене —
Шурале диләр аны, бик яратыр кети-кети итүне.`,
      contentRussian: `Есть аула Кырлай окрестность, за Казанью, неподалеку,
Там пернатые запевки льются радостно по рощам.
Там холмы, овраги, кручи, ледяной родник струится,
Лес раскинулся дремучий — зверь лесной в глуши таится.
В том лесу живет чудовище, властелин лесных ветвей —
Шурале его прозвали, любит щекотать людей.`,
      culturalNote: "«Шурале» — самое известное произведение великого татарского поэта Габдуллы Тукая, написанное по мотивам татарских народных сказок о хитром дровосеке и глуповатом лесном духе Шурале, который заманивал людей щекоткой.",
      audioUrl: ""
    },
    {
      languageId: "yakut",
      title: "Олонхо — Ньургун Боотур Стремительный (Песнь зачина)",
      genre: "Героический эпос",
      contentNative: `Үс өксөкөннөөх үрдүк халлаан үөһүгэр,
Айыы аймахтара анаммыт
Аан ийә ийэ дойдубут айыллыбыта эбитэ үһү...
Ол дойду ортотугар, уоттаах куйаас ортотугар,
Аарыма улахан Аал Луук Мас үүнэн турара үһү!`,
      contentRussian: `Над тремя небесами высокими небесных высей,
Для племени Айыы предназначенная,
Священная матушка-земля сотворена была...
Посреди той земли, посреди пышущего жара,
Исполинское великое древо Аал Луук Мас высилось вечно!`,
      culturalNote: "Якутский эпос Олонхо признан ЮНЕСКО шедевром устного и нематериального наследия человечества. Каждая песнь Олонхо может исполняться сказителем-олонхосутом часами или даже сутками, сочетая пение, речитатив и актерское мастерство.",
      audioUrl: ""
    },
    {
      languageId: "buryat",
      title: "Бурятская народная песня — «Тоонто нютаг» (Родной край)",
      genre: "Песня",
      contentNative: `Хүхэ мүнгэн дуулим Сэлэнгэм
Хүлэг морин шэнги тэгүүлнэ.
Үлгы болоһон тоонто нютаг соом
Үелжэ сугларан нааданабди.
Ая-ганга амисхалтай хээр угалзам,
Арюун нангин Буряад оромни!`,
      contentRussian: `Синяя серебряная привольная Селенга
Словно скакун богатырский стремится вдаль.
На родине моей, ставшей колыбелью,
Собрались мы вместе, играя и танцуя.
Степь узорчатая с дыханием чабреца (ая-ганга),
Чистая, священная Бурятия моя!`,
      culturalNote: "Ая-ганга (богородская трава, чабрец) — священное растение бурят, символ степного тепла, чистоты и тоски по родине. Буряты верят, что дым ая-ганги очищает пространство от злых духов.",
      audioUrl: ""
    },
    {
      languageId: "chechen",
      title: "Илли о строительстве жилой башни (Нохчийн илли)",
      genre: "Героико-историческая песня",
      contentNative: `Кавказан лакхарчу буьрсачу суртехь,
ТIулган бIаьвнаш мел хаза юьттуш яра!
Турпала кIентий, курачу лечарчий санна,
БIов юьттуш, мохк ларбарехь ира яра.
ТIулган тIулг тIебилларца, сий делла соьга,
Къонахчун декхар и мохк ларбар ду!`,
      contentRussian: `На фоне величественных суровых картин Кавказа,
Как красиво возводились каменные башни!
Богатырские юноши, подобные гордым соколам,
Строя башни, стояли на страже родины.
Кладя камень на камень, честно отдавали долг,
Ведь долг мужчины — этот край сберечь!`,
      culturalNote: "Каменные жилые и боевые башни (бIов) — визитная карточка горной Чечни и Ингушетии. Их возводили за один год: если башня не была закончена в срок, род считался ослабленным. Камни скреплялись особым раствором с добавлением яичного белка и молока.",
      audioUrl: ""
    }
  ]);

  // 5. Seed some dictionary words
  console.log("Seeding dictionary words...");
  await db.insert(dictionaryWords).values([
    { languageId: "tatar", word: "Кыстыбый", translation: "Традиционная татарская пресная лепешка, начиненная картофельным пюре или пшенной кашей, обильно смазанная топленым маслом.", dialect: "Казанский диалект", contributorName: "Лейсан", audioVotes: 12 },
    { languageId: "tatar", word: "Бакча", translation: "Сад, огород.", dialect: "Общий", contributorName: "Айрат", audioVotes: 5 },
    { languageId: "yakut", word: "Чорон", translation: "Традиционный якутский кубок на одной или трех ножках, украшенный резным геометрическим орнаментом, используемый для питья кумыса.", dialect: "Якутский", contributorName: "Сардаана", audioVotes: 24 },
    { languageId: "yakut", word: "Хомус", translation: "Якутский язычковый музыкальный инструмент (варган), изготавливаемый из железа с характерным глубоким космическим звучанием.", dialect: "Вилюйский диалект", contributorName: "Петр", audioVotes: 19 },
    { languageId: "buryat", word: "Бууза", translation: "Традиционное бурятское и монгольское блюдо, приготовленное на пару, состоящее из рубленого мяса и теста, сверху имеется круглое отверстие.", dialect: "Селенгинский диалект", contributorName: "Баяр", audioVotes: 33 },
    { languageId: "chechen", word: "Нохчалла", translation: "Свод неписаных законов и кодекс чести чеченца, включающий уважение, гостеприимство, вежливость, скромность и верность слову.", dialect: "Общий", contributorName: "Аслан", audioVotes: 42 }
  ]);

  console.log("Database successfully seeded!");
}
