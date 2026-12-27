import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { AppState } from '../types';
import { decodeUtf8Base64, encodeUtf8Base64 } from './base64';
import { applyLocalEdit, mergeStates } from './merge';

function sample(partial: Partial<AppState> = {}): AppState {
  return {
    version: 1,
    selectedHiveId: 'hive-1',
    hives: [
      {
        id: 'hive-1',
        name: 'Hive 1',
        type: 'Flow Hive',
        status: 'Active',
        queenRight: true,
        flowSuperOn: false,
        notes: '',
        createdAt: '2026-01-01',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ],
    logs: [],
    tasks: [{ id: 'task-1', title: 'Coat boxes', done: false, updatedAt: '2026-01-01T00:00:00.000Z' }],
    tombstones: [],
    ...partial,
  };
}

describe('utf8 base64', () => {
  it('round-trips unicode hive notes', () => {
    const text = 'Pimpama hive — 女王 ✓';
    assert.equal(decodeUtf8Base64(encodeUtf8Base64(text)), text);
  });
});

describe('mergeStates', () => {
  it('keeps the newest hive by updatedAt', () => {
    const local = sample({
      hives: [{ ...sample().hives[0], name: 'Local name', updatedAt: '2026-06-01T00:00:00.000Z' }],
    });
    const remote = sample({
      hives: [{ ...sample().hives[0], name: 'Remote name', updatedAt: '2026-05-01T00:00:00.000Z' }],
    });
    const merged = mergeStates(local, remote);
    assert.equal(merged.hives[0]?.name, 'Local name');
  });

  it('keeps an offline iPhone log when remote added a different log', () => {
    const local = sample({
      logs: [
        {
          id: 'log-local',
          hiveId: 'hive-1',
          kind: 'mite',
          date: '2026-12-20',
          method: 'Sugar Shake',
          miteCount: 2,
          beesSampled: 300,
          notes: 'field',
          updatedAt: '2026-12-20T01:00:00.000Z',
        },
      ],
    });
    const remote = sample({
      logs: [
        {
          id: 'log-remote',
          hiveId: 'hive-1',
          kind: 'harvest',
          date: '2026-12-21',
          framesHarvested: 3,
          estimatedKg: 4.5,
          notes: 'office',
          updatedAt: '2026-12-21T01:00:00.000Z',
        },
      ],
    });
    const merged = mergeStates(local, remote);
    assert.deepEqual(
      merged.logs.map((log) => log.id).sort(),
      ['log-local', 'log-remote'],
    );
  });

  it('honours a newer tombstone over an older record', () => {
    const local = sample({
      tasks: [],
      tombstones: [{ id: 'task-1', kind: 'task', deletedAt: '2026-07-01T00:00:00.000Z' }],
    });
    const remote = sample();
    const merged = mergeStates(local, remote);
    assert.equal(merged.tasks.length, 0);
    assert.equal(merged.tombstones?.[0]?.id, 'task-1');
  });

  it('stamps local edits and records deletions', () => {
    const prev = sample();
    const next = applyLocalEdit(prev, { ...prev, tasks: [] });
    assert.equal(next.tasks.length, 0);
    assert.equal(next.tombstones?.[0]?.id, 'task-1');
    assert.ok(next.tombstones?.[0]?.deletedAt);
  });
});
