import { NextRequest, NextResponse } from 'next/server';

const memoryStore = new Map<string, string>();

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(): Promise<T | null>;
  run(): Promise<unknown>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

function getD1(): D1Database | null {
  const env = (globalThis as unknown as { process?: { env?: Record<string, unknown> } }).process?.env;
  if (env && typeof env.DB === 'object' && env.DB !== null) {
    return env.DB as D1Database;
  }
  return null;
}

export async function GET(req: NextRequest) {
  const boardId = req.nextUrl.searchParams.get('boardId') || 'default_board';
  const db = getD1();

  if (db) {
    try {
      await db
        .prepare('CREATE TABLE IF NOT EXISTS sticky_boards (board_id TEXT PRIMARY KEY, payload TEXT NOT NULL, updated_at TEXT NOT NULL)')
        .run();
      const row = await db
        .prepare('SELECT payload FROM sticky_boards WHERE board_id = ?')
        .bind(boardId)
        .first<{ payload: string }>();
      if (row?.payload) {
        return NextResponse.json({ ok: true, data: JSON.parse(row.payload), source: 'd1' });
      }
    } catch (e) {
      console.error('D1 GET error:', e);
    }
  }

  const cached = memoryStore.get(boardId);
  return NextResponse.json({
    ok: true,
    data: cached ? JSON.parse(cached) : null,
    source: 'memory',
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const boardId: string = body.boardId || 'default_board';
    const serialized = JSON.stringify(body);
    const now = new Date().toISOString();

    memoryStore.set(boardId, serialized);

    const db = getD1();
    if (db) {
      await db
        .prepare('CREATE TABLE IF NOT EXISTS sticky_boards (board_id TEXT PRIMARY KEY, payload TEXT NOT NULL, updated_at TEXT NOT NULL)')
        .run();
      await db
        .prepare('INSERT OR REPLACE INTO sticky_boards (board_id, payload, updated_at) VALUES (?, ?, ?)')
        .bind(boardId, serialized, now)
        .run();
    }

    return NextResponse.json({ ok: true, updatedAt: now, persisted: Boolean(db) });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}