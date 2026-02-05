export interface BattleRecord {
  id: string;
  charA: string;
  charB: string;
  winner: string;
  timestamp: number;
}

const HISTORY_KEY = "fibattle_history";

function generateId(): string {
  // Try native randomUUID first
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback: timestamp + random string
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export function saveBattle(record: Omit<BattleRecord, "id" | "timestamp">) {
  if (typeof window === "undefined") return;
  
  const history = getHistory();
  const newRecord: BattleRecord = {
    ...record,
    id: generateId(),
    timestamp: Date.now(),
  };

  // Add to beginning and limit to 10
  const updated = [newRecord, ...history].slice(0, 10);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
}

export function getHistory(): BattleRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const item = localStorage.getItem(HISTORY_KEY);
    return item ? JSON.parse(item) : [];
  } catch {
    return [];
  }
}
