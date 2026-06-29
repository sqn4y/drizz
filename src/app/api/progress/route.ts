import { NextResponse } from "next/server";
import { db } from "@/db";
import { userProgress, lessons } from "@/db/schema";
import { eq, and } from "drizzle-orm";

// GET user progress
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const nickname = searchParams.get("nickname");

    if (!nickname) {
      return NextResponse.json({ success: true, completedLessons: [] });
    }

    const progress = await db
      .select({
        id: userProgress.id,
        lessonId: userProgress.lessonId,
        score: userProgress.score,
        completed: userProgress.completed,
      })
      .from(userProgress)
      .where(eq(userProgress.userNickname, nickname));

    return NextResponse.json({ success: true, progress });
  } catch (error: any) {
    console.error("Error reading progress:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST update or save user progress
export async function POST(req: Request) {
  try {
    const { nickname, lessonId, score, completed } = await req.json();

    if (!nickname || !lessonId) {
      return NextResponse.json({ success: false, error: "Missing fields" }, { status: 400 });
    }

    // Check if progress entry already exists
    const existing = await db
      .select()
      .from(userProgress)
      .where(
        and(
          eq(userProgress.userNickname, nickname),
          eq(userProgress.lessonId, Number(lessonId))
        )
      )
      .limit(1);

    if (existing.length > 0) {
      // Update existing
      await db
        .update(userProgress)
        .set({
          score: Math.max(existing[0].score, Number(score)),
          completed: completed ?? true,
          completedAt: new Date(),
        })
        .where(eq(userProgress.id, existing[0].id));
    } else {
      // Create new
      await db.insert(userProgress).values({
        userNickname: nickname,
        lessonId: Number(lessonId),
        score: Number(score),
        completed: completed ?? true,
      });
    }

    return NextResponse.json({ success: true, message: "Progress saved successfully!" });
  } catch (error: any) {
    console.error("Error saving progress:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
