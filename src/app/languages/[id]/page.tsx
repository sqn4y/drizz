import { db } from "@/db";
import { languages, lessons, vocabulary, quizzes, folkloreTexts, dictionaryWords } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Globe, ArrowLeft, Database, AlertCircle } from "lucide-react";
import LanguageClientPage from "../../components/LanguageClientPage";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function LanguageDetailPage({ params }: PageProps) {
  const { id } = await params;
  
  // 1. Fetch language
  const languageList = await db
    .select()
    .from(languages)
    .where(eq(languages.id, id))
    .limit(1);

  if (languageList.length === 0) {
    notFound();
  }

  const language = languageList[0];

  // 2. Fetch lessons sorted by order
  const languageLessons = await db
    .select()
    .from(lessons)
    .where(eq(lessons.languageId, id))
    .orderBy(asc(lessons.order));

  // 3. Fetch vocabulary for these lessons
  const lessonIds = languageLessons.map((l) => l.id);
  let allVocabulary: any[] = [];
  let allQuizzes: any[] = [];

  if (lessonIds.length > 0) {
    // We can fetch vocabulary where lessonId is in the list
    // Drizzle doesn't have an "inArray" import readily initialized or it might be easier
    // to just select all vocabulary and filter in memory, or fetch using database queries
    allVocabulary = await db
      .select()
      .from(vocabulary);
    
    allQuizzes = await db
      .select()
      .from(quizzes);
    
    // Filter to keep only the ones that match our lessons
    allVocabulary = allVocabulary.filter(v => lessonIds.includes(v.lessonId));
    allQuizzes = allQuizzes.filter(q => lessonIds.includes(q.lessonId));
  }

  // 4. Fetch folklore texts for this language
  const languageFolklore = await db
    .select()
    .from(folkloreTexts)
    .where(eq(folkloreTexts.languageId, id));

  // 5. Fetch community dictionary words
  const languageDictionary = await db
    .select()
    .from(dictionaryWords)
    .where(eq(dictionaryWords.languageId, id));

  return (
    <div className="flex-1 flex flex-col bg-slate-50">
      {/* Top Banner with Back Button */}
      <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-amber-400 to-indigo-600 w-full" />
      
      <header className="bg-white border-b border-slate-100 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link 
              href="/"
              className="text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 p-2 rounded-xl transition flex items-center justify-center"
              title="Назад на главную"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-emerald-600 font-extrabold uppercase tracking-widest">Портал изучения</span>
                <span className="text-slate-300">•</span>
                <span className="text-[10px] text-indigo-600 font-extrabold uppercase tracking-widest">{language.englishName}</span>
              </div>
              <h1 className="text-lg font-black text-slate-800 tracking-tight flex items-center gap-1.5">
                {language.name}
              </h1>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1.5 bg-emerald-50 px-3.5 py-1.5 rounded-full text-emerald-800 text-xs font-bold">
            <Globe className="h-3.5 w-3.5" />
            <span>Государственная программа поддержки</span>
          </div>
        </div>
      </header>

      {/* Main Interactive Workspace Area */}
      <LanguageClientPage 
        language={language}
        lessons={languageLessons}
        vocabulary={allVocabulary}
        quizzes={allQuizzes}
        folklore={languageFolklore}
        dictionary={languageDictionary}
      />
    </div>
  );
}
