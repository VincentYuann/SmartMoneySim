import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { afterEach, describe, expect, it } from 'vitest';
import { getDatabase } from '../src/storage/db.js';
import { SqliteSyncerStore } from '../src/storage/syncer-store.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const openHandles: Array<{ dir: string; db: DatabaseSync }> = [];

function createTempStore(): { dataDir: string; db: DatabaseSync } {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tradesync-store-test-'));
  const db = getDatabase(dataDir);
  openHandles.push({ dir: dataDir, db });
  return { dataDir, db };
}

afterEach(() => {
  while (openHandles.length > 0) {
    const entry = openHandles.pop();
    if (!entry) continue;
    try {
      entry.db.close();
    } catch {
    }
    if (fs.existsSync(entry.dir)) {
      fs.rmSync(entry.dir, { recursive: true, force: true });
    }
  }
});

describe('SqliteSyncerStore bounded loading & retention', () => {
  it('loads only recent mappings within the load window and isolates accounts', () => {
    const { dataDir, db } = createTempStore();
    const fixedNow = Date.parse('2026-12-29T12:00:00.000Z');

    const insert = db.prepare(
      `INSERT INTO copier_order_map (
         master_order_id, follower_account_id, follower_order_id, contract_id,
         filled_copied_qty, canceled, last_sent_json, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );

    // Recent (1 hour ago) for follower 100
    insert.run(1, 100, 1001, 55, 1, 0, null, new Date(fixedNow - 60 * 60 * 1000).toISOString());
    // Stale (15 days ago — outside 14-day window, inside 30-day retention) for follower 100
    insert.run(2, 100, 1002, 55, 1, 0, null, new Date(fixedNow - 15 * DAY_MS).toISOString());
    // Recent (1 hour ago) for follower 200
    insert.run(3, 200, 2001, 55, 2, 0, null, new Date(fixedNow - 60 * 60 * 1000).toISOString());

    const store = new SqliteSyncerStore(dataDir, { now: () => fixedNow });
    const f100 = store.loadMappings(100);
    const f200 = store.loadMappings(200);

    expect(f100.map((r) => r.masterOrderId)).toEqual([1]);
    expect(f200.map((r) => r.masterOrderId)).toEqual([3]);

    // Stale row (15 days old) should still exist in DB because retention is 30 days
    const countRow = db
      .prepare('SELECT COUNT(*) AS count FROM copier_order_map WHERE master_order_id = 2')
      .get() as { count: number };
    expect(countRow.count).toBe(1);
  });

  it('prunes copier_order_map and order_audit_log rows older than retention on startup', () => {
    const { dataDir, db } = createTempStore();
    const fixedNow = Date.parse('2026-12-29T12:00:00.000Z');

    const insertMap = db.prepare(
      `INSERT INTO copier_order_map (
         master_order_id, follower_account_id, follower_order_id, contract_id,
         filled_copied_qty, canceled, last_sent_json, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const insertAudit = db.prepare(
      `INSERT INTO order_audit_log (timestamp, account_id, order_id, event_type, entity_type)
       VALUES (?, ?, ?, ?, ?)`,
    );

    // 31 days old -> should be pruned
    insertMap.run(10, 100, 1010, 55, 1, 0, null, new Date(fixedNow - 31 * DAY_MS).toISOString());
    insertAudit.run(new Date(fixedNow - 31 * DAY_MS).toISOString(), 100, 1010, 'created', 'order');

    // 29 days old -> should be kept
    insertMap.run(11, 100, 1011, 55, 1, 0, null, new Date(fixedNow - 29 * DAY_MS).toISOString());
    insertAudit.run(new Date(fixedNow - 29 * DAY_MS).toISOString(), 100, 1011, 'created', 'order');

    // Initializing the store automatically runs pruneOldRecords()
    new SqliteSyncerStore(dataDir, { now: () => fixedNow });

    const remainingMaps = db
      .prepare('SELECT master_order_id FROM copier_order_map ORDER BY master_order_id')
      .all() as Array<{ master_order_id: number }>;
    const remainingAudits = db
      .prepare('SELECT order_id FROM order_audit_log ORDER BY order_id')
      .all() as Array<{ order_id: number }>;

    expect(remainingMaps.map((r) => r.master_order_id)).toEqual([11]);
    expect(remainingAudits.map((r) => r.order_id)).toEqual([1011]);
  });
});
