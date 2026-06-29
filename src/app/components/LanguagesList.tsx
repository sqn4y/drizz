"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Globe, 
  MapPin, 
  Users, 
  Award, 
  Sparkles, 
  User, 
  CheckCircle, 
  ChevronRight, 
  Volume2, 
  Music, 
  RefreshCw, 
  Info,
  Layers,
  Check
} from "lucide-react";

interface Language {
  id: string;
  name: string;
  englishName: string;
  region: string;
  speakersCount: string;
  family: string;
  unescoStatus: string;
  description: string;
  alphabet: string;
  cultureInfo: string;
  heroImage: string | null;
}

interface Lesson {
  id: number;
  languageId: string;
  title: string;
  order: number;
  description: string;
}

interface LanguagesListProps {
  initialLanguages: Language[];
  initialLessons: Lesson[];
}

// Map language to a short musical chime using Web Audio API to represent traditional instruments
const playInstrumentChime = (langId: string) => {
  if (typeof window === "undefined") return;
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    
    if (langId === "yakut") {
      // Simulate Khomus (jew's harp) - vibrato metal sound
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(65, ctx.currentTime); // Low fundamental
      osc.frequency.exponentialRampToValueAtTime(130, ctx.currentTime + 0.15);
      osc.frequency.exponentialRampToValueAtTime(65, ctx.currentTime + 0.4);
      
      filter.type = "peaking";
      filter.Q.value = 15;
      filter.frequency.setValueAtTime(400, ctx.currentTime);
      filter.frequency.linearRampToValueAtTime(1500, ctx.currentTime + 0.1);
      filter.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.5);

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } else if (langId === "tatar" || langId === "bashkir") {
      // Simulate Kurai (wooden flute) - soft breathing sine wave
      const osc = ctx.createOscillator();
      const noise = ctx.createOscillator(); // we use triangle for flute vibe
      const gain = ctx.createGain();
      
      osc.type = "triangle";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.linearRampToValueAtTime(659.25, ctx.currentTime + 0.2); // E5
      osc.frequency.linearRampToValueAtTime(783.99, ctx.currentTime + 0.4); // G5
      
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.7);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.7);
    } else if (langId === "buryat") {
      // Simulate Morin Khuur (string instrument) - bowed warm sound
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc1.type = "sawtooth";
      osc1.frequency.setValueAtTime(220, ctx.currentTime); // A3
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(222, ctx.currentTime); // Detune
      
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      
      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 0.8);
      osc2.stop(ctx.currentTime + 0.8);
    } else {
      // Chechen / Caucasian drums / Chime - crisp tap
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(329.63, ctx.currentTime); // E4
      osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.3);
      
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    }
  } catch (e) {
    console.warn("Web Audio API not supported or blocked", e);
  }
};

const NATIVE_GREETINGS: Record<string, { phrase: string; translation: string; pronunciation: string }> = {
  tatar: { phrase: "Исәнмесез!", translation: "Здравствуйте!", pronunciation: "[Исэнь-мэ-сэзь]" },
  yakut: { phrase: "Эҕэрдә! Көрсүөххэ диэри!", translation: "Привет! До встречи!", pronunciation: "[Эгэр-дэ! Кёр-сюёх-хэ диэ-ри]" },
  buryat: { phrase: "Сайн байна! Баяртай!", translation: "Здравствуйте! До свидания!", pronunciation: "[Сайн бай-на! Баяр-тай]" },
  chechen: { phrase: "Де дика хуьлда! Баркалла!", translation: "Добрый день! Спасибо!", pronunciation: "[Де ди-ка хуль-да! Бар-кал-ла]" },
};

export default function LanguagesList({ initialLanguages, initialLessons }: LanguagesListProps) {
  const [nickname, setNickname] = useState<string>("Гость");
  const [isEditingNickname, setIsEditingNickname] = useState<boolean>(false);
  const [tempNickname, setTempNickname] = useState<string>("");
  const [progressMap, setProgressMap] = useState<Record<number, { score: number; completed: boolean }>>({});
  const [isLoadingProgress, setIsLoadingProgress] = useState<boolean>(false);
  const [selectedFamily, setSelectedFamily] = useState<string>("Все");
  const [playingId, setPlayingId] = useState<string | null>(null);

  // Load nickname from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("rodnye_yazyki_nickname");
    if (saved) {
      setNickname(saved);
      setTempNickname(saved);
    } else {
      localStorage.setItem("rodnye_yazyki_nickname", "Гость");
      setTempNickname("Гость");
    }
  }, []);

  // Fetch progress whenever nickname changes
  useEffect(() => {
    if (!nickname) return;
    
    async function loadProgress() {
      setIsLoadingProgress(true);
      try {
        const res = await fetch(`/api/progress?nickname=${encodeURIComponent(nickname)}`);
        const data = await res.json();
        if (data.success && data.progress) {
          const map: Record<number, { score: number; completed: boolean }> = {};
          data.progress.forEach((p: any) => {
            map[p.lessonId] = { score: p.score, completed: p.completed };
          });
          setProgressMap(map);
        }
      } catch (err) {
        console.error("Error loading progress:", err);
      } finally {
        setIsLoadingProgress(false);
      }
    }
    loadProgress();
  }, [nickname]);

  const saveNickname = () => {
    const trimmed = tempNickname.trim();
    if (trimmed) {
      setNickname(trimmed);
      localStorage.setItem("rodnye_yazyki_nickname", trimmed);
      setIsEditingNickname(false);
    }
  };

  // Extract unique families for filtering
  const families = ["Все", "Тюркская", "Монгольская", "Кавказская"];

  const filteredLanguages = initialLanguages.filter(lang => {
    if (selectedFamily === "Все") return true;
    if (selectedFamily === "Тюркская") return lang.family.toLowerCase().includes("тюрк");
    if (selectedFamily === "Монгольская") return lang.family.toLowerCase().includes("монгол");
    if (selectedFamily === "Кавказская") return lang.family.toLowerCase().includes("нах") || lang.family.toLowerCase().includes("кавказ");
    return true;
  });

  // Calculate stats
  const totalLessons = initialLessons.length;
  const completedLessonsCount = initialLessons.filter(l => progressMap[l.id]?.completed).length;
  const averageScore = completedLessonsCount > 0 
    ? Math.round(initialLessons.reduce((acc, l) => acc + (progressMap[l.id]?.score || 0), 0) / completedLessonsCount) 
    : 0;

  const handlePlayGreeting = (langId: string) => {
    playInstrumentChime(langId);
    setPlayingId(langId);
    setTimeout(() => {
      setPlayingId(null);
    }, 1200);
  };

  return (
    <div className="space-y-8">
      {/* User Stats / Profile Area */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl">
            <User className="h-8 w-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Ваш личный кабинет</span>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">Ученик</span>
            </div>
            {isEditingNickname ? (
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="text"
                  value={tempNickname}
                  onChange={(e) => setTempNickname(e.target.value)}
                  maxLength={25}
                  className="px-3 py-1 text-base font-bold bg-slate-50 border border-emerald-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                  placeholder="Ваш никнейм"
                />
                <button
                  onClick={saveNickname}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-3 py-1.5 rounded-lg font-medium transition"
                >
                  ОК
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 mt-0.5">
                <h3 className="text-xl font-extrabold text-slate-800">{nickname}</h3>
                <button
                  onClick={() => setIsEditingNickname(true)}
                  className="text-xs text-emerald-600 hover:text-emerald-700 font-medium underline"
                >
                  Изменить ник
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Real-time stats indicators */}
        <div className="grid grid-cols-3 gap-4 md:gap-8 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-8">
          <div className="text-center md:text-left">
            <span className="text-xs text-slate-400 block mb-0.5">Пройдено уроков</span>
            <span className="text-2xl font-black text-slate-800">
              {completedLessonsCount} <span className="text-slate-300 font-normal text-lg">/ {totalLessons}</span>
            </span>
          </div>
          <div className="text-center md:text-left">
            <span className="text-xs text-slate-400 block mb-0.5">Средний балл</span>
            <span className="text-2xl font-black text-emerald-600">{averageScore}%</span>
          </div>
          <div className="text-center md:text-left">
            <span className="text-xs text-slate-400 block mb-0.5">Ранг</span>
            <span className="text-sm font-extrabold text-indigo-600 uppercase tracking-wide block mt-1">
              {completedLessonsCount === 0 ? "Новичок" : completedLessonsCount < 3 ? "Хранитель слов" : "Лингвист"}
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Tab Options */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Языковые сокровища</h2>
          <p className="text-sm text-slate-500">Выберите язык для погружения в обучение, легенды и диалоги</p>
        </div>
        
        <div className="flex flex-wrap gap-1 bg-slate-100 p-1.5 rounded-xl self-start">
          {families.map((family) => (
            <button
              key={family}
              onClick={() => setSelectedFamily(family)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                selectedFamily === family
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {family}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Languages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {filteredLanguages.map((lang) => {
          // Calculate lessons and progress specifically for this language
          const langLessons = initialLessons.filter(l => l.languageId === lang.id);
          const langLessonsCount = langLessons.length;
          const langCompletedCount = langLessons.filter(l => progressMap[l.id]?.completed).length;
          const progressPercent = langLessonsCount > 0 ? Math.round((langCompletedCount / langLessonsCount) * 100) : 0;
          
          const greeting = NATIVE_GREETINGS[lang.id] || { phrase: "Привет!", translation: "Привет!", pronunciation: "" };
          const isPlaying = playingId === lang.id;

          return (
            <div 
              key={lang.id} 
              className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-md border border-slate-100 transition duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Hero section inside card with gradient overlay */}
                <div className="relative h-48 bg-slate-800 text-white flex flex-col justify-end p-6">
                  {lang.heroImage && (
                    <img 
                      src={lang.heroImage} 
                      alt={lang.name}
                      className="absolute inset-0 w-full h-full object-cover opacity-45 mix-blend-overlay"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-90" />
                  
                  <div className="relative z-10 space-y-1.5">
                    <div className="flex justify-between items-start">
                      <span className="bg-white/20 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                        {lang.family.split(",")[0]}
                      </span>
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full text-white ${
                        lang.unescoStatus.includes("исчез") ? "bg-rose-500" : "bg-amber-500"
                      }`}>
                        UNESCO: {lang.unescoStatus.split(" ")[0]}
                      </span>
                    </div>
                    <h3 className="text-2xl font-black tracking-tight">{lang.name}</h3>
                    <p className="text-slate-300 text-xs flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-emerald-400 shrink-0" />
                      {lang.region}
                    </p>
                  </div>
                </div>

                {/* Body details */}
                <div className="p-6 space-y-4">
                  <p className="text-slate-600 text-sm leading-relaxed line-clamp-3">
                    {lang.description}
                  </p>

                  {/* Core indicators */}
                  <div className="grid grid-cols-2 gap-3 py-3 px-4 bg-slate-50 rounded-2xl text-xs">
                    <div className="flex items-center gap-2 text-slate-500">
                      <Users className="h-4 w-4 text-slate-400 shrink-0" />
                      <div>
                        <span className="block text-[10px] uppercase text-slate-400 font-bold tracking-wider">Носителей в РФ</span>
                        <span className="font-extrabold text-slate-700">{lang.speakersCount}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500">
                      <Globe className="h-4 w-4 text-slate-400 shrink-0" />
                      <div>
                        <span className="block text-[10px] uppercase text-slate-400 font-bold tracking-wider">Письменность</span>
                        <span className="font-extrabold text-slate-700 truncate block max-w-[150px]">{lang.alphabet.split(" ")[0]}</span>
                      </div>
                    </div>
                  </div>

                  {/* Interactive audio greeting player card */}
                  <div className="border border-slate-100 rounded-2xl p-4 bg-gradient-to-r from-emerald-50/50 to-indigo-50/30 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-600 block">Быстрое произношение</span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-bold text-slate-800">{greeting.phrase}</span>
                        <span className="text-xs text-slate-400">{greeting.pronunciation}</span>
                      </div>
                      <span className="text-xs text-slate-500 italic">«{greeting.translation}»</span>
                    </div>

                    <button 
                      onClick={() => handlePlayGreeting(lang.id)}
                      className={`h-11 w-11 rounded-full flex items-center justify-center transition-all shadow-sm ${
                        isPlaying 
                          ? "bg-emerald-600 text-white scale-110" 
                          : "bg-white hover:bg-slate-50 text-emerald-600 hover:text-emerald-700 border border-slate-100"
                      }`}
                      title="Прослушать традиционную ноту"
                    >
                      {isPlaying ? (
                        <div className="flex items-center gap-0.5 justify-center">
                          <span className="w-1 h-3 bg-white rounded-full animate-bounce delay-100" />
                          <span className="w-1 h-4 bg-white rounded-full animate-bounce delay-200" />
                          <span className="w-1 h-3 bg-white rounded-full animate-bounce delay-300" />
                        </div>
                      ) : (
                        <Volume2 className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Progress and Link action */}
              <div className="p-6 pt-0 border-t border-slate-50">
                <div className="flex items-center justify-between gap-4 mt-4 mb-3">
                  <div className="flex-1">
                    <div className="flex justify-between items-center text-[11px] mb-1">
                      <span className="text-slate-400 font-semibold">Ваш прогресс обучения</span>
                      <span className="text-slate-700 font-extrabold">{progressPercent}% ({langCompletedCount}/{langLessonsCount} ур.)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <Link 
                  href={`/languages/${lang.id}`}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 transition"
                >
                  Начать изучение
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
      
      {filteredLanguages.length === 0 && (
        <div className="bg-slate-100 border border-dashed border-slate-300 rounded-3xl p-12 text-center text-slate-500">
          <Info className="h-10 w-10 mx-auto text-slate-400 mb-3" />
          <p className="font-extrabold text-lg text-slate-700">Языки не найдены</p>
          <p className="text-sm mt-1">Попробуйте изменить фильтрацию по языковым семьям.</p>
        </div>
      )}
    </div>
  );
}
