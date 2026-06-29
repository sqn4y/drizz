"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  BookOpen, 
  MessageSquare, 
  BookMarked, 
  Globe, 
  Award, 
  ChevronRight, 
  Volume2, 
  Play, 
  Plus, 
  Search, 
  ThumbsUp, 
  Mic, 
  HelpCircle, 
  AlertCircle, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  ChevronLeft,
  Heart,
  ExternalLink,
  MessageCircle,
  Clock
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
  grammarRules: string;
}

interface Vocabulary {
  id: number;
  lessonId: number;
  word: string;
  transliteration: string;
  translation: string;
  exampleSentence: string | null;
  exampleTranslation: string | null;
}

interface Quiz {
  id: number;
  lessonId: number;
  question: string;
  type: string;
  options: string; // JSON string
  correctAnswer: string;
  explanation: string | null;
}

interface FolkloreText {
  id: number;
  languageId: string;
  title: string;
  genre: string;
  contentNative: string;
  contentRussian: string;
  culturalNote: string | null;
}

interface DictionaryWord {
  id: number;
  languageId: string;
  word: string;
  translation: string;
  dialect: string | null;
  example: string | null;
  contributorName: string;
  audioVotes: number;
  audioUrl: string | null;
}

interface LanguageClientPageProps {
  language: Language;
  lessons: Lesson[];
  vocabulary: Vocabulary[];
  quizzes: Quiz[];
  folklore: FolkloreText[];
  dictionary: DictionaryWord[];
}

interface ChatMessage {
  sender: "ai" | "user";
  text: string;
  translation?: string;
  phonetics?: string;
  timestamp: string;
}

const SITUATION_AVATARS: Record<string, string> = {
  cafe: "Айгуль ☕",
  greeting: "Марат 🌿",
  yhyakh: "Ньургун 🏹",
  baikal: "Баяр 🌊",
  aslan: "Аслан 🏔️",
};

const SUGGESTED_PHRASES: Record<string, Record<string, string[]>> = {
  tatar: {
    cafe: [
      "Исәнмесез! Миңа чәй һәм ике эчпочмак бирегез, баһаалыста.",
      "Рәхмәт, барысы да бик тәмле булды!",
      "Сездә чәй кайнармы?",
    ],
    greeting: [
      "Сәлам! Минем исемем Марат, ә синең?",
      "Ничек хәлләр? Хәлләр ничек?",
      "Мин дә татар телен өйрәнәм!",
    ]
  },
  yakut: {
    yhyakh: [
      "Эҕэрдә! Ысыахха кумыс иһиэххэ биһиги!",
      "Махтал! Осуохай үҥкүүтэ олус үчүгэй!",
      "Хомус тыаһын истэргэ олус шатбын."
    ]
  },
  buryat: {
    baikal: [
      "Сайн байна! Бидэ буузы ашаха һананабди.",
      "Байгал нуур үнэхээр һайхан даа!",
      "Тус улахан баярлалаа!"
    ]
  },
  chechen: {
    greeting: [
      "Де дика хуьлда хьан! Сан цӀе хьоьца къамел дан лаьа.",
      "Муха ду гӀуллакхаш? Дика ду!",
      "Баркалла хьоьга хаза тӀеэцарна!"
    ]
  }
};

export default function LanguageClientPage({
  language,
  lessons,
  vocabulary,
  quizzes,
  folklore,
  dictionary,
}: LanguageClientPageProps) {
  const [activeTab, setActiveTab] = useState<"lessons" | "ai" | "folklore" | "dictionary">("lessons");
  const [nickname, setNickname] = useState<string>("Гость");

  // Load nickname
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("rodnye_yazyki_nickname");
      if (saved) setNickname(saved);
    }
  }, []);

  // --- TAB 1: LESSONS & QUIZZES STATE ---
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(lessons[0] || null);
  const [activeLessonSubTab, setActiveLessonSubTab] = useState<"vocab" | "grammar" | "quiz">("vocab");
  
  // Quiz working state
  const [quizQuestions, setQuizQuestions] = useState<Quiz[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedOption, setSelectedAnswer] = useState<string>("");
  const [isAnswerChecked, setIsAnswerChecked] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizFinished, setQuizCompleted] = useState<boolean>(false);
  const [savedScoreProgress, setSavedScoreProgress] = useState<boolean>(false);
  const [savingProgress, setSavingProgress] = useState<boolean>(false);

  // Vocabulary Pronunciation synthesize
  const [activeVocabPlayingId, setActiveVocabPlayingId] = useState<number | null>(null);

  // Load quizzes for selected lesson
  useEffect(() => {
    if (selectedLesson) {
      const filteredQuizzes = quizzes.filter(q => q.lessonId === selectedLesson.id);
      setQuizQuestions(filteredQuizzes);
      // Reset quiz state
      setCurrentQuestionIndex(0);
      setSelectedAnswer("");
      setIsAnswerChecked(false);
      setQuizScore(0);
      setQuizCompleted(false);
      setSavedScoreProgress(false);
    }
  }, [selectedLesson, quizzes]);

  // Audio synthesize simulated voice
  const speakWordMock = (word: string, translit: string, id: number) => {
    setActiveVocabPlayingId(id);
    
    if (typeof window !== "undefined") {
      try {
        // Play melodic frequency representing vocal speech sound using Web Audio
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
          const ctx = new AudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = "sine";
          // Create human-like vowel pitch curves
          osc.frequency.setValueAtTime(180, ctx.currentTime); 
          osc.frequency.exponentialRampToValueAtTime(260, ctx.currentTime + 0.15);
          osc.frequency.exponentialRampToValueAtTime(210, ctx.currentTime + 0.4);
          
          gain.gain.setValueAtTime(0.15, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
          
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.5);
        }
        
        // Also use native SpeechSynthesis in Russian voice for approximate reading
        if ('speechSynthesis' in window) {
          const cleanText = word.replace(/[I]/g, 'ъ'); // clean Caucasus I
          const utterance = new SpeechSynthesisUtterance(cleanText);
          utterance.lang = "ru-RU";
          utterance.rate = 0.85;
          utterance.pitch = 1.0;
          window.speechSynthesis.speak(utterance);
        }
      } catch (e) {
        console.warn("Speech Synthesis or Audio error:", e);
      }
    }

    setTimeout(() => {
      setActiveVocabPlayingId(null);
    }, 600);
  };

  const handleQuizAnswerSelect = (option: string) => {
    if (isAnswerChecked) return;
    setSelectedAnswer(option);
  };

  const checkQuizAnswer = () => {
    if (!selectedOption) return;
    setIsAnswerChecked(true);
    const correct = quizQuestions[currentQuestionIndex].correctAnswer;
    if (selectedOption === correct) {
      setQuizScore(prev => prev + 1);
    }
  };

  const advanceQuiz = () => {
    setSelectedAnswer("");
    setIsAnswerChecked(false);
    if (currentQuestionIndex + 1 < quizQuestions.length) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setQuizCompleted(true);
    }
  };

  const handleSaveProgress = async () => {
    if (!selectedLesson) return;
    setSavingProgress(true);
    try {
      const percentageScore = Math.round((quizScore / quizQuestions.length) * 100);
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nickname,
          lessonId: selectedLesson.id,
          score: percentageScore,
          completed: true,
        })
      });
      const data = await res.json();
      if (data.success) {
        setSavedScoreProgress(true);
        // Force refresh local stats optionally
      }
    } catch (e) {
      console.error("Error saving progress", e);
    } finally {
      setSavingProgress(false);
    }
  };


  // --- TAB 2: AI CHAT WORKSPACE STATE ---
  // Select initial situation based on language
  const availableSituations = language.id === "tatar" 
    ? [ { key: "cafe", name: "Татарское кафе ☕", partner: "Айгуль", welcome: "Исәнмесез! Нәрсә телисез? Бездә кайнар эчпочмак һәм тәмле чәй бар!" }, { key: "greeting", name: "Знакомство на улице 🌿", partner: "Марат", welcome: "Сәлам! Минем исемем Марат. Синең исемең ничек? Хәлләр ничек?" } ]
    : language.id === "yakut"
    ? [ { key: "yhyakh", name: "Праздник Ысыах 🏹", partner: "Ньургун", welcome: "Эҕэрдә! Ысыахха кэлбиккит иһин үөрбүппүн! Көрүөххэ, осуохай үҥкүүлүөххэ дуо?" } ]
    : language.id === "buryat"
    ? [ { key: "baikal", name: "Юрта на Байкале 🌊", partner: "Баяр", welcome: "Сайн байна! Амар сайн! Манай Байгал нуурай эрьедэ табтай морилогты! Хэзээ ерээбта?" } ]
    : [ { key: "greeting", name: "Гостеприимный дом 🏔️", partner: "Аслан", welcome: "Марша вогӀийла сан хӀусаме! Муха ду гӀуллакхаш? Де дика хуьлда!" } ];

  const [activeSituation, setActiveSituation] = useState(availableSituations[0]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState<string>("");
  const [aiIsTyping, setAiIsTyping] = useState<boolean>(false);
  const [showTranslations, setShowTranslations] = useState<boolean>(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize conversation when situation changes
  useEffect(() => {
    if (activeSituation) {
      setChatMessages([
        {
          sender: "ai",
          text: activeSituation.welcome,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, [activeSituation]);

  // Autoscroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, aiIsTyping]);

  const handleSendChatMessage = async (customText?: string) => {
    const textToSend = customText || chatInput;
    if (!textToSend.trim()) return;

    if (!customText) {
      setChatInput("");
    }

    // Add user message
    const userMsg: ChatMessage = {
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setAiIsTyping(true);

    try {
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          languageId: language.id,
          situationKey: activeSituation.key,
          message: textToSend,
        })
      });
      const data = await res.json();
      
      if (data.success) {
        setChatMessages(prev => [
          ...prev,
          {
            sender: "ai",
            text: data.reply,
            translation: data.translation,
            phonetics: data.phonetics,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
        // Synthesise reply tone
        playInstrumentChimeTone(language.id);
      }
    } catch (err) {
      console.error("AI Chat failed:", err);
    } finally {
      setAiIsTyping(false);
    }
  };

  const playInstrumentChimeTone = (langId: string) => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(350, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(500, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch(e){}
  };


  // --- TAB 3: BILINGUAL FOLKLORE ARCHIVE STATE ---
  const [selectedFolklore, setSelectedFolklore] = useState<FolkloreText | null>(folklore[0] || null);
  const [activeReadingLine, setActiveReadingLine] = useState<number | null>(null);

  const handleReadLine = (lineIdx: number, text: string) => {
    setActiveReadingLine(lineIdx);
    
    // Play light tone
    if (typeof window !== "undefined") {
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
          const ctx = new AudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(440, ctx.currentTime);
          gain.gain.setValueAtTime(0.05, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.3);
        }
        
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(text.replace(/[I]/g, 'ъ'));
          utterance.lang = "ru-RU";
          utterance.rate = 0.85;
          window.speechSynthesis.speak(utterance);
        }
      } catch(e){}
    }

    setTimeout(() => {
      setActiveReadingLine(null);
    }, 1500);
  };


  // --- TAB 4: CROWDSOURCED DICTIONARY STATE ---
  const [dictWords, setDictWords] = useState<DictionaryWord[]>(dictionary);
  const [searchQuery, setSearchQuery] = useState<string>("");
  
  // Word submission form state
  const [newWord, setNewWord] = useState<string>("");
  const [newTranslation, setNewTranslation] = useState<string>("");
  const [newDialect, setNewDialect] = useState<string>("");
  const [newExample, setNewExample] = useState<string>("");
  const [formContributor, setFormContributor] = useState<string>("");
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [submittingWord, setSubmittingWord] = useState<boolean>(false);
  const [recordingId, setRecordingId] = useState<number | null>(null);
  const [votedIds, setVotedIds] = useState<number[]>([]);

  // Filter dictionary based on search query
  const filteredDict = dictWords.filter(w => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      w.word.toLowerCase().includes(q) || 
      w.translation.toLowerCase().includes(q) ||
      (w.dialect && w.dialect.toLowerCase().includes(q))
    );
  });

  const handleAddWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newTranslation.trim() || !formContributor.trim()) {
      alert("Пожалуйста, заполните обязательные поля: слово, перевод и ваше имя.");
      return;
    }

    setSubmittingWord(true);
    try {
      const res = await fetch("/api/dictionary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          languageId: language.id,
          word: newWord.trim(),
          translation: newTranslation.trim(),
          dialect: newDialect.trim() || "Общий",
          example: newExample.trim(),
          contributorName: formContributor.trim(),
        })
      });
      const data = await res.json();
      if (data.success && data.word) {
        setDictWords(prev => [data.word, ...prev]);
        // Reset form
        setNewWord("");
        setNewTranslation("");
        setNewDialect("");
        setNewExample("");
        setShowAddForm(false);
      }
    } catch (err) {
      console.error("Failed to add word to dictionary", err);
    } finally {
      setSubmittingWord(false);
    }
  };

  const handleVoteWord = async (wordId: number) => {
    if (votedIds.includes(wordId)) return; // Vote once per session
    try {
      const res = await fetch(`/api/dictionary?id=${wordId}`, {
        method: "PUT"
      });
      const data = await res.json();
      if (data.success) {
        setDictWords(prev => 
          prev.map(w => w.id === wordId ? { ...w, audioVotes: w.audioVotes + 1 } : w)
        );
        setVotedIds(prev => [...prev, wordId]);
      }
    } catch (err) {
      console.error("Error upvoting word", err);
    }
  };

  const simulateRecording = (wordId: number) => {
    setRecordingId(wordId);
    // Simulate recording for 2.5 seconds
    setTimeout(() => {
      setRecordingId(null);
      alert("🎙️ Запись голоса успешно обработана и привязана к словарной карточке! Спасибо за вклад в народное наследие.");
      setDictWords(prev => 
        prev.map(w => w.id === wordId ? { ...w, audioVotes: w.audioVotes + 3, audioUrl: "user-recorded" } : w)
      );
    }, 2500);
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-8 flex-1 flex flex-col">
      
      {/* LANGUAGE HERO INFO HEADER */}
      <section className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-xs flex flex-col lg:flex-row justify-between gap-8 items-start">
        <div className="space-y-4 max-w-3xl">
          <div className="flex flex-wrap gap-2 items-center">
            <span className="bg-emerald-50 text-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
              {language.family}
            </span>
            <span className="bg-slate-100 text-slate-700 text-xs font-bold px-3 py-1 rounded-full">
              Регион: {language.region}
            </span>
            <span className="bg-rose-50 text-rose-800 text-xs font-bold px-3 py-1 rounded-full">
              Статус ЮНЕСКО: {language.unescoStatus}
            </span>
          </div>

          <div className="space-y-1">
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">{language.name}</h2>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
              Оригинальное самоназвание • {language.englishName}
            </p>
          </div>

          <p className="text-slate-600 text-sm leading-relaxed">
            {language.description}
          </p>

          {/* Quick toggle list */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="block font-bold text-slate-700 mb-1">Особенности алфавита</span>
              <p className="text-slate-500 leading-relaxed">{language.alphabet}</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="block font-bold text-slate-700 mb-1">Культурный пласт</span>
              <p className="text-slate-500 leading-relaxed">{language.cultureInfo}</p>
            </div>
          </div>
        </div>

        {/* Stats card */}
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-6 w-full lg:w-80 shrink-0 shadow-sm space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-indigo-300 tracking-wider">Оценочное число спикеров</span>
            <h4 className="text-3xl font-black text-white tracking-tight">{language.speakersCount}</h4>
            <p className="text-xs text-indigo-200">человек владеют языком в России</p>
          </div>
          <div className="h-px bg-white/10" />
          <div className="space-y-2 text-xs text-indigo-100">
            <span className="font-bold text-white block">Что доступно на платформе:</span>
            <div className="flex justify-between">
              <span>Интерактивные уроки:</span>
              <span className="font-bold">{lessons.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Задания в тестах:</span>
              <span className="font-bold">{quizzes.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Сказки и фольклор:</span>
              <span className="font-bold">{folklore.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Слов в народном словаре:</span>
              <span className="font-bold">{dictWords.length}</span>
            </div>
          </div>
        </div>
      </section>

      {/* WORKSPACE NAVIGATION TABS */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-px">
        <button
          onClick={() => setActiveTab("lessons")}
          className={`flex items-center gap-2 px-5 py-3.5 text-sm font-bold border-b-2 transition ${
            activeTab === "lessons"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <BookOpen className="h-4.5 w-4.5" />
          <span>Уроки и Тесты</span>
          <span className="bg-slate-100 text-slate-700 text-[10px] px-2 py-0.5 rounded-full font-black">
            {lessons.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("ai")}
          className={`flex items-center gap-2 px-5 py-3.5 text-sm font-bold border-b-2 transition ${
            activeTab === "ai"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <MessageSquare className="h-4.5 w-4.5" />
          <span>AI-Собеседник</span>
          <span className="bg-emerald-100 text-emerald-800 text-[9px] px-2 py-0.5 rounded-full font-bold">
            Тренажер
          </span>
        </button>

        <button
          onClick={() => setActiveTab("folklore")}
          className={`flex items-center gap-2 px-5 py-3.5 text-sm font-bold border-b-2 transition ${
            activeTab === "folklore"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <BookMarked className="h-4.5 w-4.5" />
          <span>Аудиоархив и Фольклор</span>
          <span className="bg-slate-100 text-slate-700 text-[10px] px-2 py-0.5 rounded-full font-black">
            {folklore.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("dictionary")}
          className={`flex items-center gap-2 px-5 py-3.5 text-sm font-bold border-b-2 transition ${
            activeTab === "dictionary"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Globe className="h-4.5 w-4.5" />
          <span>Народный Словарь</span>
          <span className="bg-indigo-100 text-indigo-800 text-[10px] px-2 py-0.5 rounded-full font-bold">
            {dictWords.length}
          </span>
        </button>
      </div>

      {/* TAB CONTENT PANELS */}
      <div className="flex-1">

        {/* TAB 1: LESSONS & QUIZZES */}
        {activeTab === "lessons" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left menu with lesson cards */}
            <div className="lg:col-span-4 space-y-3">
              <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-wider">Выберите тему</h4>
              {lessons.map((lesson) => {
                const isSelected = selectedLesson?.id === lesson.id;
                return (
                  <button
                    key={lesson.id}
                    onClick={() => {
                      setSelectedLesson(lesson);
                      setActiveLessonSubTab("vocab");
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition flex items-center justify-between gap-4 ${
                      isSelected
                        ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                        : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    <div className="space-y-1">
                      <span className={`text-[10px] font-bold uppercase tracking-widest ${
                        isSelected ? "text-emerald-400" : "text-emerald-600"
                      }`}>
                        Урок {lesson.order}
                      </span>
                      <h5 className="font-extrabold text-sm leading-snug">{lesson.title.split(":").slice(1).join(":") || lesson.title}</h5>
                    </div>
                    <ChevronRight className={`h-4 w-4 shrink-0 ${isSelected ? "text-emerald-400" : "text-slate-400"}`} />
                  </button>
                );
              })}

              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-xs text-emerald-800 space-y-2">
                <span className="font-bold block">💡 Как проходит обучение?</span>
                <p className="leading-relaxed text-emerald-950">
                  Сначала изучите новые слова во вкладке <strong>«Лексика»</strong>, затем ознакомьтесь с правилами в <strong>«Грамматике»</strong>, и наконец пройдите интерактивный <strong>«Тест»</strong> для закрепления результата и набора баллов в ваш профиль!
                </p>
              </div>
            </div>

            {/* Right workspace with sub-tabs */}
            <div className="lg:col-span-8 bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-xs min-h-[400px] flex flex-col">
              {selectedLesson ? (
                <>
                  {/* Lesson header */}
                  <div className="border-b border-slate-100 pb-5 mb-6 space-y-2">
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Урок {selectedLesson.order}
                    </span>
                    <h3 className="text-2xl font-black text-slate-800">{selectedLesson.title}</h3>
                    <p className="text-slate-500 text-sm">{selectedLesson.description}</p>
                  </div>

                  {/* Sub-tab selection */}
                  <div className="flex gap-2 bg-slate-100 p-1 rounded-xl self-start mb-6 text-xs font-bold">
                    <button
                      onClick={() => setActiveLessonSubTab("vocab")}
                      className={`px-4 py-2 rounded-lg transition ${
                        activeLessonSubTab === "vocab"
                          ? "bg-white text-slate-950 shadow-xs"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      Лексика ({vocabulary.filter(v => v.lessonId === selectedLesson.id).length})
                    </button>
                    <button
                      onClick={() => setActiveLessonSubTab("grammar")}
                      className={`px-4 py-2 rounded-lg transition ${
                        activeLessonSubTab === "grammar"
                          ? "bg-white text-slate-950 shadow-xs"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      Грамматика
                    </button>
                    <button
                      onClick={() => setActiveLessonSubTab("quiz")}
                      className={`px-4 py-2 rounded-lg transition ${
                        activeLessonSubTab === "quiz"
                          ? "bg-white text-slate-950 shadow-xs"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      Тест ({quizQuestions.length})
                    </button>
                  </div>

                  {/* SUBTAB CONTENT: VOCABULARY */}
                  {activeLessonSubTab === "vocab" && (
                    <div className="space-y-4 flex-1">
                      <div className="grid grid-cols-1 gap-3">
                        {vocabulary.filter(v => v.lessonId === selectedLesson.id).map((v) => {
                          const isPlaying = activeVocabPlayingId === v.id;
                          return (
                            <div 
                              key={v.id} 
                              className="p-4 bg-slate-50 hover:bg-slate-100/75 rounded-2xl border border-slate-100 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                            >
                              <div className="space-y-1">
                                <div className="flex items-baseline gap-2.5 flex-wrap">
                                  <span className="text-lg font-black text-slate-800">{v.word}</span>
                                  <span className="text-xs text-indigo-600 font-mono font-bold bg-indigo-50 px-2 py-0.5 rounded">
                                    {v.transliteration}
                                  </span>
                                </div>
                                <p className="text-sm font-bold text-slate-700">{v.translation}</p>
                                
                                {v.exampleSentence && (
                                  <div className="pt-2 text-xs text-slate-500 border-t border-slate-100/50 mt-1">
                                    <span className="font-semibold text-slate-600">Пример:</span> {v.exampleSentence}
                                    <p className="italic text-slate-400 mt-0.5">«{v.exampleTranslation}»</p>
                                  </div>
                                )}
                              </div>

                              <button
                                onClick={() => speakWordMock(v.word, v.transliteration, v.id)}
                                className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 transition ${
                                  isPlaying 
                                    ? "bg-emerald-600 text-white scale-110" 
                                    : "bg-white hover:bg-slate-200 text-emerald-600 border border-slate-200"
                                }`}
                              >
                                <Volume2 className="h-4.5 w-4.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* SUBTAB CONTENT: GRAMMAR */}
                  {activeLessonSubTab === "grammar" && (
                    <div className="space-y-4 flex-1">
                      <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-6 leading-relaxed text-sm text-slate-700 space-y-4">
                        <div className="flex items-center gap-2 text-emerald-800 font-extrabold">
                          <BookMarked className="h-5 w-5" />
                          <span>Грамматические законы и правила:</span>
                        </div>
                        <div className="whitespace-pre-line text-slate-700">
                          {selectedLesson.grammarRules}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SUBTAB CONTENT: QUIZ */}
                  {activeLessonSubTab === "quiz" && (
                    <div className="space-y-6 flex-1 flex flex-col justify-between">
                      {quizQuestions.length === 0 ? (
                        <div className="p-8 text-center text-slate-400 flex-1 flex flex-col justify-center">
                          <HelpCircle className="h-10 w-10 mx-auto mb-2 text-slate-300" />
                          <p className="font-bold">Тесты для этого урока ещё не добавлены.</p>
                        </div>
                      ) : quizFinished ? (
                        // Quiz success summary screen
                        <div className="bg-slate-50 rounded-2xl p-8 text-center space-y-5 flex-1 flex flex-col justify-center items-center">
                          <div className="bg-emerald-100 text-emerald-700 h-16 w-16 rounded-full flex items-center justify-center text-2xl font-black shadow-inner">
                            🎉
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-xl font-black text-slate-800">Тест завершен!</h4>
                            <p className="text-slate-500 text-sm max-w-sm">
                              Вы верно ответили на <span className="font-bold text-slate-800">{quizScore}</span> из <span className="font-bold text-slate-800">{quizQuestions.length}</span> вопросов.
                            </p>
                          </div>
                          
                          <div className="text-3xl font-black text-emerald-600">
                            {Math.round((quizScore / quizQuestions.length) * 100)}%
                          </div>

                          <div className="pt-2 flex flex-col sm:flex-row gap-2 w-full max-w-xs justify-center">
                            <button
                              onClick={() => {
                                setQuizCompleted(false);
                                setCurrentQuestionIndex(0);
                                setQuizScore(0);
                                setSavedScoreProgress(false);
                              }}
                              className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition"
                            >
                              Пройти снова
                            </button>
                            
                            <button
                              disabled={savedScoreProgress || savingProgress}
                              onClick={handleSaveProgress}
                              className={`px-5 py-2.5 font-bold text-xs rounded-xl text-white transition flex items-center justify-center gap-1.5 ${
                                savedScoreProgress 
                                  ? "bg-slate-400 cursor-not-allowed" 
                                  : "bg-emerald-600 hover:bg-emerald-700"
                              }`}
                            >
                              {savingProgress ? (
                                "Сохранение..."
                              ) : savedScoreProgress ? (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  <span>Сохранено!</span>
                                </>
                              ) : (
                                "Записать в профиль"
                              )}
                            </button>
                          </div>
                          {savedScoreProgress && (
                            <p className="text-[11px] text-emerald-600 font-medium animate-pulse">Ваши баллы записаны на имя «{nickname}»!</p>
                          )}
                        </div>
                      ) : (
                        // Active question render
                        <div className="space-y-6 flex-1 flex flex-col justify-between">
                          <div className="space-y-4">
                            {/* Question progress tracker */}
                            <div className="flex justify-between items-center text-xs text-slate-400">
                              <span className="font-bold uppercase tracking-wider text-indigo-600">Задание {currentQuestionIndex + 1} из {quizQuestions.length}</span>
                              <span className="font-semibold">Правильных: {quizScore}</span>
                            </div>
                            
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className="bg-indigo-600 h-full rounded-full transition-all duration-300" 
                                style={{ width: `${((currentQuestionIndex + 1) / quizQuestions.length) * 100}%` }}
                              />
                            </div>

                            <h4 className="text-lg font-extrabold text-slate-800 leading-snug pt-2">
                              {quizQuestions[currentQuestionIndex].question}
                            </h4>

                            {/* Options grid */}
                            <div className="grid grid-cols-1 gap-2 pt-2">
                              {JSON.parse(quizQuestions[currentQuestionIndex].options || "[]").map((opt: string, idx: number) => {
                                const isSelected = selectedOption === opt;
                                return (
                                  <button
                                    key={idx}
                                    onClick={() => handleQuizAnswerSelect(opt)}
                                    disabled={isAnswerChecked}
                                    className={`w-full text-left px-5 py-3.5 rounded-2xl border font-bold text-sm transition flex items-center justify-between ${
                                      isAnswerChecked
                                        ? opt === quizQuestions[currentQuestionIndex].correctAnswer
                                          ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                                          : isSelected
                                            ? "bg-rose-50 border-rose-500 text-rose-800"
                                            : "bg-white border-slate-200 text-slate-400"
                                        : isSelected
                                          ? "bg-indigo-50 border-indigo-500 text-indigo-900"
                                          : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
                                    }`}
                                  >
                                    <span>{opt}</span>
                                    {isAnswerChecked && opt === quizQuestions[currentQuestionIndex].correctAnswer && (
                                      <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
                                    )}
                                    {isAnswerChecked && isSelected && opt !== quizQuestions[currentQuestionIndex].correctAnswer && (
                                      <XCircle className="h-4.5 w-4.5 text-rose-600 shrink-0" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Action state footer */}
                          <div className="pt-4 border-t border-slate-100 flex justify-between items-center gap-4">
                            {isAnswerChecked ? (
                              <div className="space-y-2 flex-1">
                                {quizQuestions[currentQuestionIndex].explanation && (
                                  <p className="text-xs text-slate-500 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                    <span className="font-bold text-slate-700 block mb-0.5">Пояснение:</span>
                                    {quizQuestions[currentQuestionIndex].explanation}
                                  </p>
                                )}
                                <button
                                  onClick={advanceQuiz}
                                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm py-3 px-5 rounded-xl transition flex items-center justify-center gap-1"
                                >
                                  <span>{currentQuestionIndex + 1 < quizQuestions.length ? "Следующий вопрос" : "Показать результаты"}</span>
                                  <ChevronRight className="h-4 w-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={checkQuizAnswer}
                                disabled={!selectedOption}
                                className={`w-full font-bold text-sm py-3 px-5 rounded-xl text-white transition ${
                                  selectedOption 
                                    ? "bg-indigo-600 hover:bg-indigo-700" 
                                    : "bg-slate-200 text-slate-400 cursor-not-allowed"
                                }`}
                              >
                                Проверить ответ
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="p-8 text-center text-slate-400 flex-1 flex flex-col justify-center">
                  <BookOpen className="h-12 w-12 mx-auto mb-2 text-slate-300" />
                  <p className="font-bold text-lg">Загрузка уроков...</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: AI CONVERSATIONAL PRACTICE */}
        {activeTab === "ai" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Situation choices list */}
            <div className="lg:col-span-4 space-y-3">
              <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-wider">Выберите ситуацию общения</h4>
              {availableSituations.map((sit) => {
                const isSelected = activeSituation.key === sit.key;
                return (
                  <button
                    key={sit.key}
                    onClick={() => setActiveSituation(sit)}
                    className={`w-full text-left p-4 rounded-2xl border transition flex flex-col gap-1.5 ${
                      isSelected
                        ? "bg-white border-emerald-600 ring-2 ring-emerald-600/10 shadow-xs"
                        : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    <span className="font-bold text-sm text-slate-800">{sit.name}</span>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-medium">Собеседник:</span>
                      <span className="font-semibold text-emerald-600">{sit.partner}</span>
                    </div>
                  </button>
                );
              })}

              <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-3 text-xs">
                <span className="font-bold text-amber-300 block flex items-center gap-1">
                  <Sparkles className="h-4 w-4" />
                  Совет от AI-преподавателя:
                </span>
                <p className="leading-relaxed text-slate-300">
                  Не стесняйтесь ошибаться! Нажмите кнопку <strong>«Подсказать фразу»</strong> под полем ввода, чтобы получить готовую аутентичную фразу для ответа. Вы также можете включить <strong>перевод реплик</strong>, чтобы контролировать понимание.
                </p>
              </div>
            </div>

            {/* Chat viewport block */}
            <div className="lg:col-span-8 bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-xs flex flex-col min-h-[500px]">
              
              {/* Active partner top band */}
              <div className="bg-slate-900 text-white p-4 px-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="bg-emerald-600 text-white h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm shadow-md">
                    {activeSituation.partner[0]}
                  </div>
                  <div>
                    <h5 className="font-black text-sm text-white">{activeSituation.partner}</h5>
                    <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                      Онлайн • Ваш наставник
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowTranslations(!showTranslations)}
                    className={`text-[11px] font-bold px-3 py-1.5 rounded-lg transition ${
                      showTranslations 
                        ? "bg-white/20 text-white hover:bg-white/30" 
                        : "bg-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {showTranslations ? "Скрыть перевод" : "Показать перевод"}
                  </button>
                </div>
              </div>

              {/* Chat bubbles list */}
              <div className="flex-1 p-6 space-y-4 max-h-[380px] overflow-y-auto bg-slate-50/50">
                {chatMessages.map((msg, idx) => {
                  const isAi = msg.sender === "ai";
                  return (
                    <div key={idx} className={`flex gap-3 max-w-2xl ${isAi ? "mr-auto" : "ml-auto flex-row-reverse"}`}>
                      {/* Avatar */}
                      <div className={`h-8 w-8 rounded-full shrink-0 flex items-center justify-center text-xs font-bold font-mono ${
                        isAi ? "bg-slate-900 text-white" : "bg-emerald-600 text-white"
                      }`}>
                        {isAi ? activeSituation.partner[0] : nickname[0]}
                      </div>

                      {/* Bubble */}
                      <div className="space-y-1">
                        <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                          isAi 
                            ? "bg-white border border-slate-100 text-slate-800 shadow-xs" 
                            : "bg-emerald-600 text-white shadow-xs"
                        }`}>
                          <p className="font-medium whitespace-pre-wrap">{msg.text}</p>
                          
                          {/* Optional phonetic guidance for AI messages */}
                          {isAi && msg.phonetics && (
                            <p className="text-[11px] text-indigo-600 font-mono mt-1 border-t border-slate-100 pt-1">
                              Произношение: {msg.phonetics}
                            </p>
                          )}
                          
                          {/* Optional parallel translation */}
                          {isAi && msg.translation && showTranslations && (
                            <p className="text-[11px] text-slate-400 italic mt-1.5 pt-1.5 border-t border-slate-100/75">
                              «{msg.translation}»
                            </p>
                          )}
                        </div>
                        <span className={`text-[9px] text-slate-400 block ${isAi ? "text-left" : "text-right"}`}>
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {aiIsTyping && (
                  <div className="flex gap-3 mr-auto items-center">
                    <div className="h-8 w-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold">
                      {activeSituation.partner[0]}
                    </div>
                    <div className="bg-white border border-slate-100 p-3 px-4 rounded-2xl flex items-center gap-1.5 text-xs text-slate-400">
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75" />
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150" />
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-225" />
                      <span>{activeSituation.partner} печатает...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Suggestions quickbar */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Быстрые подсказки фраз:</span>
                <div className="flex flex-wrap gap-1.5">
                  {(SUGGESTED_PHRASES[language.id]?.[activeSituation.key] || []).map((phrase, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setChatInput(phrase);
                        handleSendChatMessage(phrase);
                      }}
                      className="bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-200 text-xs px-3 py-1.5 rounded-xl font-medium transition"
                    >
                      {phrase}
                    </button>
                  ))}
                  {(!SUGGESTED_PHRASES[language.id]?.[activeSituation.key]) && (
                    <span className="text-xs text-slate-400 italic">Подсказки подгружаются...</span>
                  )}
                </div>
              </div>

              {/* Input action bar */}
              <div className="p-4 px-6 border-t border-slate-100 bg-white flex gap-3 items-center">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSendChatMessage();
                  }}
                  className="flex-1 bg-slate-50 text-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 border border-slate-200"
                  placeholder="Ответьте вашему собеседнику на русском или родном языке..."
                />
                <button
                  onClick={() => handleSendChatMessage()}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-5 py-3 rounded-xl transition shadow-xs"
                >
                  Отправить
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: BILINGUAL FOLKLORE ARCHIVE */}
        {activeTab === "folklore" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Folklore titles column */}
            <div className="lg:col-span-4 space-y-3">
              <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-wider">Народные шедевры</h4>
              {folklore.map((text) => {
                const isSelected = selectedFolklore?.id === text.id;
                return (
                  <button
                    key={text.id}
                    onClick={() => {
                      setSelectedFolklore(text);
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition flex flex-col gap-1 ${
                      isSelected
                        ? "bg-indigo-950 border-indigo-950 text-white shadow-sm"
                        : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${
                      isSelected ? "text-amber-300" : "text-indigo-600"
                    }`}>
                      {text.genre}
                    </span>
                    <h5 className="font-extrabold text-sm leading-snug">{text.title}</h5>
                  </button>
                );
              })}

              {folklore.length === 0 && (
                <p className="text-sm text-slate-400 italic">Фольклорные материалы на согласовании.</p>
              )}
            </div>

            {/* Parallel Reader View */}
            <div className="lg:col-span-8 bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-xs">
              {selectedFolklore ? (
                <div className="space-y-6">
                  
                  {/* Folklore Header */}
                  <div className="border-b border-slate-100 pb-4 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                      {selectedFolklore.genre}
                    </span>
                    <h3 className="text-xl font-black text-slate-800">{selectedFolklore.title}</h3>
                  </div>

                  {/* Parallel Text Layout */}
                  <div className="space-y-4">
                    <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider block">
                      💡 Нажмите на любую строчку оригинала, чтобы услышать дикторское произношение:
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                      
                      {/* Native column */}
                      <div className="space-y-2 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                        <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block border-b border-slate-100 pb-2 mb-2">
                          Оригинальный текст
                        </span>
                        <div className="space-y-2 text-sm text-slate-800 font-medium leading-relaxed font-serif">
                          {selectedFolklore.contentNative.split("\n").map((line, i) => {
                            const isSelectedLine = activeReadingLine === i;
                            return (
                              <p 
                                key={i}
                                onClick={() => handleReadLine(i, line)}
                                className={`p-1.5 rounded-lg cursor-pointer transition ${
                                  isSelectedLine 
                                    ? "bg-amber-100 text-amber-950 font-bold scale-102 pl-2" 
                                    : "hover:bg-slate-100 hover:text-slate-950"
                                }`}
                              >
                                {line}
                              </p>
                            );
                          })}
                        </div>
                      </div>

                      {/* Russian column */}
                      <div className="space-y-2 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                        <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block border-b border-slate-100 pb-2 mb-2">
                          Параллельный перевод
                        </span>
                        <div className="space-y-2 text-sm text-slate-600 leading-relaxed font-serif italic">
                          {selectedFolklore.contentRussian.split("\n").map((line, i) => (
                            <p key={i} className="p-1.5">
                              {line}
                            </p>
                          ))}
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Cultural note block */}
                  {selectedFolklore.culturalNote && (
                    <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5 text-xs text-indigo-950 leading-relaxed">
                      <span className="font-extrabold text-indigo-900 uppercase block mb-1">Культурная и историческая справка</span>
                      <p>{selectedFolklore.culturalNote}</p>
                    </div>
                  )}

                </div>
              ) : (
                <div className="p-12 text-center text-slate-400">
                  <BookMarked className="h-12 w-12 mx-auto mb-2 text-slate-200" />
                  <p className="font-bold">Выберите фольклорный текст в левой колонке.</p>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 4: CROWDSOURCED DICTIONARY */}
        {activeTab === "dictionary" && (
          <div className="space-y-6">
            
            {/* Search and contributor add buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-slate-100 shadow-xs">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 rounded-xl pl-10 pr-4 py-2.5 text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Искать по слову, значению или диалекту..."
                />
              </div>

              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-3 rounded-xl transition shrink-0 flex items-center gap-1.5"
              >
                <Plus className="h-4 w-4" />
                <span>Добавить слово</span>
              </button>
            </div>

            {/* Add custom word modal/form */}
            {showAddForm && (
              <form onSubmit={handleAddWord} className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 space-y-4 border border-slate-800 shadow-md">
                <div className="border-b border-white/10 pb-3">
                  <h4 className="font-black text-lg text-amber-300">Внести вклад в Народный Словарь</h4>
                  <p className="text-xs text-slate-400">Помогите сохранить богатство говоров и традиционных выражений!</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-300">Слово или выражение (на родном языке) *</label>
                    <input
                      type="text"
                      required
                      value={newWord}
                      onChange={(e) => setNewWord(e.target.value)}
                      className="w-full bg-slate-800 rounded-xl px-3.5 py-2.5 border border-slate-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="Например: Сәлам"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-300">Перевод на русский язык *</label>
                    <input
                      type="text"
                      required
                      value={newTranslation}
                      onChange={(e) => setNewTranslation(e.target.value)}
                      className="w-full bg-slate-800 rounded-xl px-3.5 py-2.5 border border-slate-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="Например: Привет"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-300">Диалект / Местность употребления</label>
                    <input
                      type="text"
                      value={newDialect}
                      onChange={(e) => setNewDialect(e.target.value)}
                      className="w-full bg-slate-800 rounded-xl px-3.5 py-2.5 border border-slate-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="Например: Казанский говор, Нагорный диалект"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-300">Имя контрибьютора / автора *</label>
                    <input
                      type="text"
                      required
                      value={formContributor}
                      onChange={(e) => setFormContributor(e.target.value)}
                      className="w-full bg-slate-800 rounded-xl px-3.5 py-2.5 border border-slate-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="Ваше имя (для отображения на карточке)"
                    />
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <label className="font-bold text-slate-300">Пример предложения с контекстом (желательно)</label>
                  <textarea
                    value={newExample}
                    onChange={(e) => setNewExample(e.target.value)}
                    rows={2}
                    className="w-full bg-slate-800 rounded-xl px-3.5 py-2.5 border border-slate-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="Например: Сәлам, дуслар! (Привет, друзья!)"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-2 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300"
                  >
                    Отменить
                  </button>
                  <button
                    type="submit"
                    disabled={submittingWord}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 rounded-xl text-white"
                  >
                    {submittingWord ? "Внесение..." : "Записать в базу"}
                  </button>
                </div>
              </form>
            )}

            {/* Word cards list */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDict.map((w) => {
                const isRecordingActive = recordingId === w.id;
                const hasVoted = votedIds.includes(w.id);
                return (
                  <div 
                    key={w.id} 
                    className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <span className="bg-indigo-50 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded-md">
                          {w.dialect || "Общий"}
                        </span>
                        
                        {/* Audio presence indicator */}
                        {w.audioUrl && (
                          <span className="bg-emerald-50 text-emerald-800 text-[9px] font-extrabold px-1.5 py-0.5 rounded flex items-center gap-0.5 animate-pulse">
                            <Mic className="h-2.5 w-2.5" />
                            <span>Есть звук</span>
                          </span>
                        )}
                      </div>

                      <div className="space-y-0.5">
                        <h5 className="text-xl font-black text-slate-800 tracking-tight">{w.word}</h5>
                        <p className="text-sm font-bold text-slate-600">{w.translation}</p>
                      </div>

                      {w.example && (
                        <p className="text-xs text-slate-400 italic leading-relaxed pt-1.5 border-t border-slate-50">
                          {w.example}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-50 flex items-center justify-between text-xs gap-3">
                      <div>
                        <span className="block text-[9px] text-slate-400">Автор:</span>
                        <span className="font-extrabold text-slate-600 truncate max-w-[80px] block">{w.contributorName}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {/* Record simulator */}
                        <button
                          onClick={() => simulateRecording(w.id)}
                          disabled={isRecordingActive}
                          className={`p-2 rounded-xl transition ${
                            isRecordingActive 
                              ? "bg-rose-100 text-rose-600 animate-bounce" 
                              : "bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800"
                          }`}
                          title="Записать эталонное произношение"
                        >
                          {isRecordingActive ? (
                            <div className="w-4 h-4 rounded-full bg-rose-600 animate-ping" />
                          ) : (
                            <Mic className="h-4 w-4" />
                          )}
                        </button>

                        {/* Vote simulator */}
                        <button
                          onClick={() => handleVoteWord(w.id)}
                          className={`px-3 py-1.5 rounded-xl border flex items-center gap-1 transition ${
                            hasVoted
                              ? "bg-emerald-50 border-emerald-300 text-emerald-700 font-bold"
                              : "bg-white hover:bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800 font-semibold"
                          }`}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                          <span>{w.audioVotes}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {filteredDict.length === 0 && (
                <div className="col-span-full bg-slate-100/75 border border-dashed border-slate-200 rounded-3xl p-8 text-center text-slate-400 py-12">
                  <Search className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                  <p className="font-bold">Слова по запросу «{searchQuery}» не найдены.</p>
                  <p className="text-xs mt-0.5">Будьте первым, кто добавит его в Народный Словарь!</p>
                </div>
              )}
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
