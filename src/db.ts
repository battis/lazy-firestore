import { Firestore, Settings } from '@google-cloud/firestore';
import { LazyFirestoreError } from './LazyFirestoreError.js';

export interface DbOptions {
  db?: Firestore;
  databaseId?: string;
  firestore?: Omit<Settings, 'databaseId'>;
  reuse?: boolean;
}

const options: DbOptions = {};

export function db({
  db,
  databaseId = process.env.FIRESTORE_DATABASE_ID,
  firestore,
  reuse = true
}: DbOptions = {}): Firestore {
  if (db && databaseId && db.databaseId !== databaseId) {
    throw new LazyFirestoreError('Mismatched databaseId', {
      cause: { 'db.databaseId': db.databaseId, databaseId }
    });
  }
  if (db && firestore) {
    throw new LazyFirestoreError('Ambiguous configuration', {
      cause: { db, databaseId, firestore }
    });
  }

  if (!db) {
    db = new Firestore({ databaseId, ...firestore });
  }

  if (reuse) {
    ((options.db = db || options.db),
      (options.databaseId =
        databaseId || options.databaseId || options.db?.databaseId));
    options.firestore = firestore || options.firestore;
  }

  return db;
}
