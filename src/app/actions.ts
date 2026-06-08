"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { clearSession, getCurrentUser, hashPassword, setSession, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { projectMatchMarket } from "@/lib/odds-model";
import { applyStreakBonuses, scorePrediction } from "@/lib/scoring";

const nonEmpty = z.string().trim().min(1);
const scoreSchema = z.coerce.number().int().min(0).max(30);
const ACTIVE_ROOM_COOKIE = "mundial_active_room_id";
const passwordSchema = z.string().min(6, "La contraseña debe tener al menos 6 caracteres.");

function inviteCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

async function setActiveRoomCookie(roomId: string) {
  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_ROOM_COOKIE, roomId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30
  });
}

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Debes iniciar sesion para realizar esta accion.");
  return user;
}

async function requireAdmin() {
  const user = await requireUser();
  if (user.accountRole !== "ADMIN") {
    throw new Error("Solo el perfil administrador puede simular resultados.");
  }
  return user;
}

async function recalculateRoomScores(roomId: string) {
  const predictions = await prisma.prediction.findMany({
    where: {
      roomId,
      match: { isFinished: true, homeScore: { not: null }, awayScore: { not: null } }
    },
    include: { match: true },
    orderBy: { match: { startsAt: "asc" } }
  });

  for (const prediction of predictions) {
    const base = scorePrediction({
      predicted: { home: prediction.predictedHome, away: prediction.predictedAway },
      actual: { home: prediction.match.homeScore ?? 0, away: prediction.match.awayScore ?? 0 },
      submittedAt: prediction.submittedAt,
      matchStartsAt: prediction.match.startsAt
    });

    await prisma.prediction.update({
      where: { id: prediction.id },
      data: {
        basePoints: base.basePoints,
        bonusPoints: base.bonusPoints,
        streakBonus: 0,
        totalPoints: base.basePoints + base.bonusPoints,
        scoringNotes: base.notes.join(" | ")
      }
    });
  }

  const userIds = [...new Set(predictions.map((prediction) => prediction.userId))];
  for (const userId of userIds) {
    const userPredictions = await prisma.prediction.findMany({
      where: { roomId, userId, match: { isFinished: true } },
      include: { match: true },
      orderBy: { match: { startsAt: "asc" } }
    });

    const streaks = applyStreakBonuses(
      userPredictions.map((prediction) => ({
        id: prediction.id,
        matchStartsAt: prediction.match.startsAt,
        winnerCorrect: prediction.basePoints >= 3,
        basePoints: prediction.basePoints,
        bonusPoints: prediction.bonusPoints
      }))
    );

    for (const streak of streaks) {
      await prisma.prediction.update({
        where: { id: streak.id },
        data: {
          streakBonus: streak.streakBonus,
          totalPoints: streak.totalPoints
        }
      });
    }
  }
}

export async function createRoom(formData: FormData) {
  const user = await requireUser();
  const data = z
    .object({
      roomName: nonEmpty,
      description: z.string().trim().optional()
    })
    .parse(Object.fromEntries(formData));

  let code = inviteCode();
  while (await prisma.room.findUnique({ where: { inviteCode: code } })) {
    code = inviteCode();
  }

  const room = await prisma.room.create({
    data: {
      name: data.roomName,
      ownerName: user.name,
      description: data.description,
      inviteCode: code,
      memberships: { create: { userId: user.id, role: "OWNER" } }
    }
  });

  await setActiveRoomCookie(room.id);
  revalidatePath("/");
}

export async function joinRoom(formData: FormData) {
  const user = await requireUser();
  const data = z
    .object({
      inviteCode: nonEmpty.transform((value) => value.toUpperCase())
    })
    .parse(Object.fromEntries(formData));

  const room = await prisma.room.findUniqueOrThrow({ where: { inviteCode: data.inviteCode } });

  await prisma.membership.upsert({
    where: { userId_roomId: { userId: user.id, roomId: room.id } },
    update: {},
    create: { userId: user.id, roomId: room.id }
  });

  await setActiveRoomCookie(room.id);
  revalidatePath("/");
}

export async function selectRoom(formData: FormData) {
  const user = await requireUser();
  const data = z.object({ roomId: nonEmpty }).parse(Object.fromEntries(formData));
  const membership = await prisma.membership.findUnique({
    where: { userId_roomId: { userId: user.id, roomId: data.roomId } }
  });

  if (!membership) {
    throw new Error("No perteneces a esa sala.");
  }

  await setActiveRoomCookie(data.roomId);
  revalidatePath("/");
}

export async function savePrediction(formData: FormData) {
  const user = await requireUser();
  const data = z
    .object({
      roomId: nonEmpty,
      matchId: nonEmpty,
      predictedHome: scoreSchema,
      predictedAway: scoreSchema
    })
    .parse(Object.fromEntries(formData));

  const match = await prisma.match.findUniqueOrThrow({ where: { id: data.matchId } });
  const membership = await prisma.membership.findUnique({
    where: { userId_roomId: { userId: user.id, roomId: data.roomId } }
  });

  if (!membership) {
    throw new Error("Debes pertenecer a la sala para predecir.");
  }

  if (match.isFinished) {
    throw new Error("El partido ya finalizo. La prediccion esta bloqueada.");
  }

  if (match.startsAt.getTime() - Date.now() < 10 * 60 * 1000) {
    throw new Error("Las predicciones cierran 10 minutos antes del partido.");
  }

  await prisma.prediction.upsert({
    where: {
      userId_roomId_matchId: {
        userId: user.id,
        roomId: data.roomId,
        matchId: data.matchId
      }
    },
    update: { predictedHome: data.predictedHome, predictedAway: data.predictedAway },
    create: { ...data, userId: user.id }
  });

  revalidatePath("/");
}

export async function finishMatch(formData: FormData) {
  await requireAdmin();
  const data = z
    .object({
      roomId: nonEmpty,
      matchId: nonEmpty,
      homeScore: scoreSchema,
      awayScore: scoreSchema
    })
    .parse(Object.fromEntries(formData));

  await prisma.match.update({
    where: { id: data.matchId },
    data: { homeScore: data.homeScore, awayScore: data.awayScore, isFinished: true }
  });

  await recalculateRoomScores(data.roomId);
  revalidatePath("/");
}

function projectionScore(score: string) {
  const [home, away] = score.split("-").map((value) => Number(value));
  return {
    homeScore: Number.isFinite(home) ? home : 1,
    awayScore: Number.isFinite(away) ? away : 0
  };
}

export async function finishStageMatches(formData: FormData) {
  await requireAdmin();
  const data = z
    .object({
      roomId: nonEmpty,
      stage: nonEmpty
    })
    .parse(Object.fromEntries(formData));

  const matches = await prisma.match.findMany({
    where: { stage: data.stage },
    include: { homeTeam: true, awayTeam: true }
  });

  for (const match of matches) {
    const score = projectionScore(projectMatchMarket(match.homeTeam, match.awayTeam).mostLikelyScore);
    await prisma.match.update({
      where: { id: match.id },
      data: { ...score, isFinished: true }
    });
  }

  await recalculateRoomScores(data.roomId);
  revalidatePath("/");
}

export async function finishAllGroupMatches(formData: FormData) {
  await requireAdmin();
  const data = z.object({ roomId: nonEmpty }).parse(Object.fromEntries(formData));

  const matches = await prisma.match.findMany({
    where: { stage: { startsWith: "Grupo " } },
    include: { homeTeam: true, awayTeam: true }
  });

  for (const match of matches) {
    const score = projectionScore(projectMatchMarket(match.homeTeam, match.awayTeam).mostLikelyScore);
    await prisma.match.update({
      where: { id: match.id },
      data: { ...score, isFinished: true }
    });
  }

  await recalculateRoomScores(data.roomId);
  revalidatePath("/");
}

export async function register(formData: FormData) {
  const data = z
    .object({
      name: nonEmpty,
      email: z.string().trim().email(),
      password: passwordSchema
    })
    .parse(Object.fromEntries(formData));

  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing?.passwordHash) {
    throw new Error("Ese correo ya esta registrado. Inicia sesion.");
  }

  const passwordHash = await hashPassword(data.password);
  const user = await prisma.user.upsert({
    where: { email: data.email },
    update: { name: data.name, passwordHash },
    create: {
      name: data.name,
      email: data.email,
      passwordHash,
      avatarColor: "#2f7d4f"
    }
  });

  await setSession(user.id);
  revalidatePath("/");
}

export async function login(formData: FormData) {
  const data = z
    .object({
      email: z.string().trim().email(),
      password: nonEmpty
    })
    .parse(Object.fromEntries(formData));

  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user?.passwordHash || !verifyPassword(data.password, user.passwordHash)) {
    throw new Error("Correo o contraseña incorrectos.");
  }

  await setSession(user.id);
  revalidatePath("/");
}

export async function logout() {
  await clearSession();
  revalidatePath("/");
  redirect("/");
}
