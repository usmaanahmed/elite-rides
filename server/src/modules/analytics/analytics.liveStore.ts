// "Abhi website par kaun hai" ki list. Yeh sirf server ki memory (RAM) me rehti hai, database me nahi,
// kyunke yeh har few second badalti hai. Server restart ho to list khaali ho jaati hai
// (website 15 second me dobara bata deti hai). Repository ki tarah: sirf save/find/delete, koi logic nahi.
import { LiveHistoryPoint, LiveSession } from "./analytics.types.js";

// tabId -> us tab ki info
const liveSessions = new Map<string, LiveSession>();

// Har minute ka "kitne log online thay" (purana pehle)
const liveHistory: LiveHistoryPoint[] = [];

export function saveLiveSession(session: LiveSession): void {
  liveSessions.set(session.tabId, session);
}

export function findLiveSession(tabId: string): LiveSession | undefined {
  return liveSessions.get(tabId);
}

export function deleteLiveSession(tabId: string): void {
  liveSessions.delete(tabId);
}

export function findAllLiveSessions(): LiveSession[] {
  return Array.from(liveSessions.values());
}

export function countLiveSessions(): number {
  return liveSessions.size;
}

export function addLiveHistoryPoint(point: LiveHistoryPoint): void {
  liveHistory.push(point);
}

// Sab se purana point hata deta hai
export function deleteOldestLiveHistoryPoint(): void {
  liveHistory.shift();
}

export function findLiveHistory(): LiveHistoryPoint[] {
  return [...liveHistory];
}
