import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";

// 1. Languages definition
export const languages = pgTable("languages", {
  id: text("id").primaryKey(), // e.g., 'tatar', 'yakut', 'buryat', 'chechen', 'bashkir'
  name: text("name").notNull(), // "Татарский"
  englishName: text("english_name").notNull(), // "Tatar"
  region: text("region").notNull(), // "Республика Татарстан"
  speakersCount: text("speakers_count").notNull(), // "4 280 000"
  family: text("family").notNull(), // "Тюркская семья, кыпчакская группа"
  unescoStatus: text("unesco_status").notNull(), // "Уязвимый (Vulnerable)"
  description: text("description").notNull(),
  alphabet: text("alphabet").notNull(), // Key letters/info
  cultureInfo: text("culture_info").notNull(), // Regional culture, holidays, food
  heroImage: text("hero_image"), // Image query or URL
});

// 2. Lessons for each language
export const lessons = pgTable("lessons", {
  id: serial("id").primaryKey(),
  languageId: text("language_id").references(() => languages.id).notNull(),
  title: text("title").notNull(), // e.g., "Урок 1: Приветствие"
  order: integer("order").notNull(),
  description: text("description").notNull(),
  grammarRules: text("grammar_rules").notNull(), // Grammar summary
});

// 3. Vocabulary in a lesson
export const vocabulary = pgTable("vocabulary", {
  id: serial("id").primaryKey(),
  lessonId: integer("lesson_id").references(() => lessons.id).notNull(),
  word: text("word").notNull(), // word in native language
  transliteration: text("transliteration").notNull(), // phonetic guide
  translation: text("translation").notNull(), // Russian translation
  exampleSentence: text("example_sentence"),
  exampleTranslation: text("example_translation"),
  audioUrl: text("audio_url"),
});

// 4. Interactive quizzes for lessons
export const quizzes = pgTable("quizzes", {
  id: serial("id").primaryKey(),
  lessonId: integer("lesson_id").references(() => lessons.id).notNull(),
  question: text("question").notNull(),
  type: text("type").notNull(), // 'multiple-choice' | 'fill-in-the-blank' | 'match'
  options: text("options").notNull(), // JSON string representing array of choices
  correctAnswer: text("correct_answer").notNull(),
  explanation: text("explanation"),
});

// 5. Folklore texts (legends, epics, songs, stories)
export const folkloreTexts = pgTable("folklore_texts", {
  id: serial("id").primaryKey(),
  languageId: text("language_id").references(() => languages.id).notNull(),
  title: text("title").notNull(),
  genre: text("genre").notNull(), // e.g., "Легенда", "Сказка", "Песня", "Пословицы"
  contentNative: text("content_native").notNull(), // Multiline native text
  contentRussian: text("content_russian").notNull(), // Parallel translation
  audioUrl: text("audio_url"),
  culturalNote: text("cultural_note"),
});

// 6. Community Dictionary (Народный Словарь) - crowd-sourced dictionary with dialect and pronunciation audio submissions
export const dictionaryWords = pgTable("dictionary_words", {
  id: serial("id").primaryKey(),
  languageId: text("language_id").references(() => languages.id).notNull(),
  word: text("word").notNull(),
  translation: text("translation").notNull(),
  dialect: text("dialect"),
  example: text("example"),
  contributorName: text("contributor_name").notNull(),
  audioVotes: integer("audio_votes").default(0).notNull(),
  audioUrl: text("audio_url"), // Path or voice synthesised flag or user recorded blob
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 7. User learning progress
export const userProgress = pgTable("user_progress", {
  id: serial("id").primaryKey(),
  userNickname: text("user_nickname").notNull(),
  lessonId: integer("lesson_id").references(() => lessons.id).notNull(),
  completed: boolean("completed").default(false).notNull(),
  score: integer("score").default(0).notNull(),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
});

// 8. AI dialogue history
export const aiDialogues = pgTable("ai_dialogues", {
  id: serial("id").primaryKey(),
  userNickname: text("user_nickname").notNull(),
  languageId: text("language_id").references(() => languages.id).notNull(),
  situationKey: text("situation_key").notNull(), // e.g., 'cafe', 'greeting', 'market'
  messages: text("messages").notNull(), // JSON string of message history array
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
