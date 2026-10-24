import { prisma } from '@/lib/db/prisma';

export type VisitPoint = {
  date: string;
  visits: number;
  uniqueSessions: number;
};

export const recordVisit = async (input: { sessionId: string; path: string; referrer?: string; userAgent?: string }) => {
  await prisma.visit.create({
    data: {
      sessionId: input.sessionId,
      path: input.path,
      referrer: input.referrer ?? undefined,
      userAgent: input.userAgent ?? undefined,
    },
  });
};

export const getVisitSeries = async (days: number): Promise<VisitPoint[]> => {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const visits = await prisma.visit.findMany({
    where: { createdAt: { gte: since } },
    select: { createdAt: true, sessionId: true },
    orderBy: { createdAt: 'asc' },
  });
  const series: VisitPoint[] = [];
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let i = days - 1; i >= 0; i--) {
    const dayStart = new Date(startOfToday.getTime() - i * 24 * 60 * 60 * 1000);
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
    const dayVisits = visits.filter((v) => v.createdAt >= dayStart && v.createdAt < dayEnd);
    const uniqueSessions = new Set(dayVisits.map((v) => v.sessionId));
    series.push({
      date: dayStart.toISOString().slice(0, 10),
      visits: dayVisits.length,
      uniqueSessions: uniqueSessions.size,
    });
  }
  return series;
};

export const getVisitTotals = async (from: Date, to: Date) => {
  const visits = await prisma.visit.count({ where: { createdAt: { gte: from, lte: to } } });
  const distinct = await prisma.visit.findMany({
    where: { createdAt: { gte: from, lte: to } },
    select: { sessionId: true },
  });
  const uniqueSessions = new Set(distinct.map((v) => v.sessionId)).size;
  return { visits, uniqueSessions };
};
