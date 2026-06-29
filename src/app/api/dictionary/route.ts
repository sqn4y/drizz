import { NextResponse } from "next/server";
import { db } from "@/db";
import { dictionaryWords } from "@/db/schema";
import { eq, and, or, like, desc } from "drizzle-orm";

// GET dictionary words for a language with search support
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const languageId = searchParams.get("languageId");
    const search = searchParams.get("search") || "";

    if (!languageId) {
      return NextResponse.json({ success: false, error: "Missing languageId" }, { status: 400 });
    }

    let words;
    if (search.trim()) {
      const searchPattern = `%${search.trim()}%`;
      words = await db
        .select()
        .from(dictionaryWords)
        .where(
          and(
            eq(dictionaryWords.languageId, languageId),
            or(
              like(dictionaryWords.word, searchPattern),
              like(dictionaryWords.translation, searchPattern)
            )
          )
        )
        .orderBy(desc(dictionaryWords.audioVotes));
    } else {
      words = await db
        .select()
        .from(dictionaryWords)
        .where(eq(dictionaryWords.languageId, languageId))
        .orderBy(desc(dictionaryWords.audioVotes));
    }

    return NextResponse.json({ success: true, words });
  } catch (error: any) {
    console.error("Error fetching dictionary words:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST add a new word to the crowd-sourced dictionary
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { languageId, word, translation, dialect, example, contributorName, audioUrl } = body;

    if (!languageId || !word || !translation || !contributorName) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const [inserted] = await db.insert(dictionaryWords).values({
      languageId,
      word,
      translation,
      dialect: dialect || "Общий",
      example: example || "",
      contributorName,
      audioUrl: audioUrl || null,
      audioVotes: 1, // Start with 1 vote from contributor
    }).returning();

    return NextResponse.json({ success: true, word: inserted });
  } catch (error: any) {
    console.error("Error adding word:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// PUT upvote a dictionary word's pronunciation or translation correctness
export async function PUT(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Missing word id" }, { status: 400 });
    }

    // Get current votes
    const existing = await db
      .select()
      .from(dictionaryWords)
      .where(eq(dictionaryWords.id, Number(id)))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ success: false, error: "Word not found" }, { status: 404 });
    }

    const updated = await db
      .update(dictionaryWords)
      .set({
        audioVotes: existing[0].audioVotes + 1,
      })
      .where(eq(dictionaryWords.id, Number(id)))
      .returning();

    return NextResponse.json({ success: true, word: updated[0] });
  } catch (error: any) {
    console.error("Error voting for word:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
