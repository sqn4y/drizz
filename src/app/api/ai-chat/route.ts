import { NextResponse } from "next/server";

// Define structured chat response generator based on language and situation
const RESPONSES: Record<string, Record<string, Array<{ userKeywordMatches: string[]; reply: string; translation: string; phonetics: string }>>> = {
  tatar: {
    cafe: [
      {
        userKeywordMatches: ["эчпочмак", "пирожки", "ашарга", "кушать", "еда", "меню"],
        reply: "Бик яхшы! Безнең эчпочмаклар кайнар, итле һәм бик тәмле. Чәй дә куйыйммы?",
        translation: "Очень хорошо! Наши эчпочмаки горячие, мясные и очень вкусные. Чай тоже налить?",
        phonetics: "Bik yakhshy! Biznen echpochmaklar kaynar, itle hem bik temle. Chey de kuyiymmy?"
      },
      {
        userKeywordMatches: ["чәй", "чай", "эчәргә", "пить"],
        reply: "Татар чәе — сөт һәм мәтрүшкә (душица) белән аеруча тәмле була. Бәлеш белән ашагыз!",
        translation: "Татарский чай особенно вкусен с молоком и душицей. Ешьте вместе с пирогом бэлиш!",
        phonetics: "Tatar cheye — sot hem metrushke bilen ayerucha temle bula. Belesh bilen ashagyz!"
      },
      {
        userKeywordMatches: ["рахмат", "рәхмәт", "спасибо"],
        reply: "Ашларыгыз тәмле булсын! Күңелле ял итегез безнең кафеда.",
        translation: "Приятного аппетита! Хорошего отдыха в нашем кафе.",
        phonetics: "Ashlarygyz temle bulsyn! Kungelle yal itegez biznen kafeda."
      },
      {
        userKeywordMatches: ["исәнмесез", "привет", "здравствуйте", "салам"],
        reply: "Исәнмесез! Сезне күрүгә бик шатбыз. Меню белән танышыгыз.",
        translation: "Здравствуйте! Мы очень рады вас видеть. Познакомьтесь с меню.",
        phonetics: "Isenmesez! Sezne kuruge bik shatbyz. Menyu bilen tanyshygyz."
      }
    ],
    greeting: [
      {
        userKeywordMatches: ["айрат", "марат", "исем", "исемем", "зовут"],
        reply: "Танышуыбызга бик шатмын! Татар телен өйрәнүегез сокландыргыч.",
        translation: "Очень рад знакомству! Ваше изучение татарского языка восхитительно.",
        phonetics: "Tanyshuwybyzga bik shatmyn! Tatar telen oyrenuegez soklandyrgych."
      },
      {
        userKeywordMatches: ["яхшы", "әйбәт", "хорошо"],
        reply: "Шәп! Хәлләр яхшы булса, тел өйрәнү тагын да күңеллерәк барачак!",
        translation: "Отлично! Если дела хороши, то изучение языка пойдет еще веселее!",
        phonetics: "Shep! Khallyar yakhshy bulsa, tel oyrenu tagyn da kungellerak barachak!"
      }
    ]
  },
  yakut: {
    yhyakh: [
      {
        userKeywordMatches: ["кымыс", "кумыс", "иһиэххэ", "пить"],
        reply: "Кымыс — айыы аһылыга! Чоронтон улаханны сыпсыйан иһиҥ, күүс-уох киириэ!",
        translation: "Кумыс — пища богов! Сделай большой глоток из чорона, прибавится сила и мощь!",
        phonetics: "Kymys — ayyy ahalyga! Choronton ulahanny sypsiyan ishin, kuus-uokh kiirie!"
      },
      {
        userKeywordMatches: ["махтал", "спасибо"],
        reply: "Үөрүүбүт өссө улаатта! Ысыах алгыһа эйигин өрүү арчылаатын!",
        translation: "Наша радость стала еще больше! Пусть благословение Ысыаха всегда оберегает тебя!",
        phonetics: "Uoruubut osso ulaatta! Yhyakh algyha eiygin oruu archylaatyn!"
      },
      {
        userKeywordMatches: ["эҕэрдә", "привет", "здравствуйте"],
        reply: "Нөрүөн-нөргүй! Алгыс сиэрин тутустуҥ дуо? Осуохай оонньуохха!",
        translation: "Почтительное приветствие! Принял ли ты участие в обряде благословения? Давай танцевать осуохай!",
        phonetics: "Noruen-norguy! Algys sieran tutustun duo? Osuokhay oonnyuokhka!"
      }
    ]
  },
  buryat: {
    baikal: [
      {
        userKeywordMatches: ["буузы", "позы", "ашаха", "кушать", "еда"],
        reply: "Ммм, бууза халуун байхадаа хамагай амтатай! Нэгэ бууза соо найн найман табиса байдаг гэлсэдэг.",
        translation: "Ммм, буузы особенно вкусны горячими! Говорят, в каждой буузе должно быть 33 защипа.",
        phonetics: "Mmm, buuza khaluun baikhadaa khamagay amtatay! Nege buuza soo nayn nayman tabisa baydag gelsedeg."
      },
      {
        userKeywordMatches: ["баярлалаа", "спасибо"],
        reply: "Амар мэндэ ябаарай! Манай Байгалда дахин заабол ерээрэй!",
        translation: "Иди с миром! Обязательно приезжай на наш Байкал снова!",
        phonetics: "Amar mende yabaaray! Manay Baygalda dakhin zaabol yereerey!"
      },
      {
        userKeywordMatches: ["сайн", "мэндэ", "привет", "здравствуйте"],
        reply: "Сайн байна! Амар сайн уу? Эндэ һайхан байгаа гу?",
        translation: "Здравствуйте! Все ли мирно у вас? Красиво ли здесь у нас?",
        phonetics: "Sain baina! Amar sain uu? Ende haikhan baigaa gu?"
      }
    ]
  },
  chechen: {
    greeting: [
      {
        userKeywordMatches: ["баркалла", "спасибо"],
        reply: "Хьуна а баркалла! Хьо санна хьаша тӀеэцар — доккха сий ду!",
        translation: "И тебе спасибо! Принимать такого гостя, как ты — большая честь!",
        phonetics: "Khuna a barkalla! Kho sanna khasha tIeetsar — dokkha siy du!"
      },
      {
        userKeywordMatches: ["дика", "хорошо", "муха"],
        reply: "Дика хиларна хазахета суна. Вай цхьаьна нохчийн мотт Ӏамор бу!",
        translation: "Рад, что у тебя всё хорошо. Мы вместе выучим чеченский язык!",
        phonetics: "Dika khilarna khazakheta suna. Vay tskh`ena nokhchiyn mott Iamor bu!"
      },
      {
        userKeywordMatches: ["марша", "де дика", "привет", "здравствуйте"],
        reply: "Де дика хуьлда хьан! Сан хӀусамехь вовшахкхетарна хазахета суна.",
        translation: "Добрый день тебе! Я очень рад нашей встрече в моем доме.",
        phonetics: "De dika khuylda khan! San khIusamekh vovshakhkhetarna khazakheta suna."
      }
    ]
  }
};

const DEFAULT_RESPONSES: Record<string, { reply: string; translation: string; phonetics: string }> = {
  tatar: {
    reply: "Бик кызыклы! Татар телендә сөйләшү бик рәхәт. Дәвам итик!",
    translation: "Очень интересно! Общаться на татарском языке очень приятно. Давайте продолжим!",
    phonetics: "Bik kyzykly! Tatar telende soyleshu bik rekhet. Devam itik!"
  },
  yakut: {
    reply: "Үчүгэй дии! Сахалыы саҥарарыҥ миигин олус үөрдэр.",
    translation: "Как хорошо! Твоя якутская речь очень меня радует.",
    phonetics: "Uchugei dii! Sahalyy sangararyn miigin olus uorder."
  },
  buryat: {
    reply: "Һайхан даа! Бидэ Буряад хэлэеэ сугтаа сахихабди!",
    translation: "Прекрасно! Мы будем вместе оберегать наш бурятский язык!",
    phonetics: "Haikhan daa! Bide Buryaad kheleye sugtaa sakhikhabdi!"
  },
  chechen: {
    reply: "Хаза ду! Нохчийн мотт хаза а, деза а бу. Кхин а къамел дийр ду вай?",
    translation: "Прекрасно! Чеченский язык красив и дорог. Поговорим еще?",
    phonetics: "Khaza du! Nokhchiyn mott khaza a, deza a bu. Khin a qamel diyr du vay?"
  }
};

export async function POST(req: Request) {
  try {
    const { languageId, situationKey, message, history } = await req.json();

    if (!languageId || !situationKey || !message) {
      return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
    }

    const lowerMessage = message.toLowerCase();
    const langDict = RESPONSES[languageId] || {};
    const sitResponses = langDict[situationKey] || [];

    // Search for a keyword match
    let match = sitResponses.find((r) =>
      r.userKeywordMatches.some((keyword) => lowerMessage.includes(keyword))
    );

    // If no specific match, look at general language greetings/responses
    if (!match && languageId in RESPONSES) {
      const keys = Object.keys(langDict);
      for (const k of keys) {
        const found = langDict[k].find((r) =>
          r.userKeywordMatches.some((keyword) => lowerMessage.includes(keyword))
        );
        if (found) {
          match = found;
          break;
        }
      }
    }

    const replyObj = match || DEFAULT_RESPONSES[languageId] || {
      reply: "Афарин! Күркәм сүзләр!",
      translation: "Отлично! Прекрасные слова!",
      phonetics: "Afarin! Kurkem suzler!"
    };

    return NextResponse.json({
      success: true,
      reply: replyObj.reply,
      translation: replyObj.translation,
      phonetics: replyObj.phonetics,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error("Chat error:", error);
    return NextResponse.json({ error: error.message || "Failed to process message" }, { status: 500 });
  }
}
