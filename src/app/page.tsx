import { db } from "@/db";
import { languages, lessons } from "@/db/schema";
import LanguagesList from "./components/LanguagesList";
import { 
  Compass, 
  Database, 
  HelpCircle, 
  Heart, 
  BookOpen, 
  History, 
  Globe2, 
  MessageSquareShare, 
  Search,
  Sparkles,
  Info
} from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let allLanguages: any[] = [];
  let allLessons: any[] = [];
  let dbError = null;

  try {
    allLanguages = await db.select().from(languages);
    allLessons = await db.select().from(lessons);
  } catch (err: any) {
    console.error("Database fetch error:", err);
    dbError = err.message || String(err);
  }

  const needsSeeding = allLanguages.length === 0;

  return (
    <div className="flex-1 flex flex-col">
      {/* Decorative National Pattern Top Bar */}
      <div className="h-2 bg-gradient-to-r from-emerald-500 via-amber-400 to-indigo-600 w-full" />
      
      {/* Navigation Header */}
      <header className="bg-white border-b border-slate-100 py-4 sticky top-0 z-50 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="bg-gradient-to-br from-emerald-500 to-indigo-600 p-2.5 rounded-2xl text-white shadow-sm transition group-hover:scale-105">
              <Globe2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-900 tracking-tight group-hover:text-emerald-600 transition">
                РОДНЫЕ ЯЗЫКИ
              </h1>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                Платформа сохранения наследия
              </p>
            </div>
          </Link>
          
          <div className="flex items-center gap-4">
            <Link 
              href="#about" 
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 hidden sm:inline"
            >
              О проекте
            </Link>
            <a 
              href="/api/seed" 
              className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition"
              title="Перезагрузить демонстрационные данные"
            >
              <Database className="h-3.5 w-3.5" />
              <span>Сбросить БД</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        
        {/* DATABASE SEED ALERT IN CASE DB IS EMPTY */}
        {needsSeeding ? (
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-3xl p-8 text-center max-w-2xl mx-auto my-12 space-y-5 shadow-sm">
            <div className="bg-amber-100 text-amber-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <Database className="h-8 w-8 animate-pulse" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-slate-800">База данных не инициализирована</h2>
              <p className="text-slate-600 text-sm max-w-md mx-auto leading-relaxed">
                Для запуска платформы необходимо наполнить базу данных языками (Татарский, Якутский, Бурятский, Чеченский), учебными уроками, тестами и фольклорными текстами.
              </p>
            </div>
            <div>
              <Link 
                href="/api/seed"
                className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm px-8 py-3.5 rounded-2xl shadow-md shadow-emerald-200 hover:shadow-lg transition transform active:scale-95"
              >
                <Sparkles className="h-4 w-4" />
                Наполнить базу данных (Seed)
              </Link>
              <p className="text-[11px] text-slate-400 mt-2">После нажатия страница автоматически перезапустится с готовым контентом.</p>
            </div>
          </div>
        ) : (
          <>
            {/* HERO BANNER SECTION */}
            <section className="relative bg-slate-900 rounded-[36px] overflow-hidden p-8 sm:p-12 md:p-16 text-white shadow-xl">
              {/* Abstract decorative graphic backgrounds */}
              <div className="absolute inset-0 bg-gradient-to-br from-teal-800/80 via-indigo-900/90 to-slate-950 opacity-100" />
              <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-10 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl" />
              
              <div className="relative z-10 max-w-3xl space-y-6">
                <span className="bg-emerald-400/20 text-emerald-300 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider inline-flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  Год языков и культурного наследия — 2026
                </span>
                
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-black leading-tight tracking-tight">
                  Сохраним богатство языков народов России вместе
                </h1>
                
                <p className="text-slate-200 text-sm sm:text-base md:text-lg font-medium leading-relaxed max-w-2xl">
                  Интерактивная образовательная среда для изучения родных языков. 
                  Проходите уроки, практикуйте живую речь с ИИ-собеседником, читайте 
                  эпосы и вносите свой вклад в коллективный народный аудиословарь.
                </p>
                
                <div className="flex flex-wrap gap-4 pt-2">
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl text-xs font-semibold">
                    <BookOpen className="h-4 w-4 text-emerald-400" />
                    <span>Мультимедийные уроки</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl text-xs font-semibold">
                    <MessageSquareShare className="h-4 w-4 text-amber-400" />
                    <span>AI-Диалоги (Тренажер)</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl text-xs font-semibold">
                    <Heart className="h-4 w-4 text-rose-400" />
                    <span>Фольклорный архив</span>
                  </div>
                </div>
              </div>
            </section>

            {/* LIVE DATA GRID WITH INTERACTIVE FILTERS */}
            <section className="space-y-6">
              <LanguagesList 
                initialLanguages={allLanguages} 
                initialLessons={allLessons} 
              />
            </section>

            {/* MISSION / ABOUT SECTION */}
            <section id="about" className="bg-white rounded-[32px] p-8 sm:p-12 border border-slate-100 shadow-xs space-y-12">
              <div className="max-w-3xl space-y-4">
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">О нашей миссии</span>
                <h2 className="text-3xl font-black text-slate-800 tracking-tight">Зачем нужен этот проект?</h2>
                <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                  На территории Российской Федерации звучит более 150 языков коренных народов. 
                  Каждый язык — это уникальный взгляд на мир, система ценностей, мудрость веков и неповторимый фольклор. 
                  К сожалению, многие языки сегодня находятся под угрозой исчезновения. 
                  Платформа создана, чтобы дать возможность каждому соприкоснуться с этим богатством, 
                  сделать изучение языков современным, увлекательным и доступным из любой точки планеты.
                </p>
              </div>

              {/* Three key pillars */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-3">
                  <div className="bg-emerald-50 text-emerald-600 h-12 w-12 rounded-2xl flex items-center justify-center">
                    <History className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">Сохранение фольклора</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    Мы бережно собираем параллельные переводы народных сказок, героических песен и легенд, таких как якутское Олонхо или татарский Шурале.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="bg-indigo-50 text-indigo-600 h-12 w-12 rounded-2xl flex items-center justify-center">
                    <MessageSquareShare className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">Интеллектуальная практика</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    Наш AI-собеседник смоделирует реальные ситуации общения: заказ национального блюда в кафе, визит в традиционную юрту или кавказское гостеприимство.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="bg-amber-50 text-amber-600 h-12 w-12 rounded-2xl flex items-center justify-center">
                    <Compass className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">Народный краудсорсинг</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    Каждый пользователь может дополнить словарь региональными диалектами, устойчивыми фразами, выразить свое одобрение или записать эталонное произношение.
                  </p>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Beautiful Footer */}
      <footer className="bg-slate-950 text-slate-400 py-12 mt-auto border-t border-slate-900 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-slate-900 pb-8">
            <div className="flex items-center gap-2.5">
              <div className="bg-emerald-600 text-white p-2 rounded-xl">
                <Globe2 className="h-5 w-5" />
              </div>
              <div>
                <span className="font-extrabold text-white block tracking-wider text-sm">РОДНЫЕ ЯЗЫКИ</span>
                <span className="text-[10px] text-slate-500 font-semibold uppercase">Оберегая культурный код России</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-slate-400">
              <span className="hover:text-white transition">Татарский</span>
              <span className="hover:text-white transition">Якутский (Саха)</span>
              <span className="hover:text-white transition">Бурятский</span>
              <span className="hover:text-white transition">Чеченский</span>
              <span className="hover:text-white transition">Башкирский</span>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <p>© {new Date().getFullYear()} Родные Языки. Разработано с любовью для сохранения культурного наследия народов РФ.</p>
            <p className="flex items-center gap-1.5">
              <Heart className="h-3 w-3 text-rose-500 fill-rose-500" />
              <span>Культура объединяет людей</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
