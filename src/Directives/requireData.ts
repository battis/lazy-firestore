import { DocumentData, DocumentSnapshot } from '@google-cloud/firestore';
import { LazyFirestoreError } from '../LazyFirestoreError.js';

/**
 * @throws Error if snapshot does not have defined data
 */
export function requireData<Model, Serialization extends DocumentData>(
  snapshot: DocumentSnapshot<Model, Serialization>
) {
  const data = snapshot.data();
  if (!data) {
    throw new LazyFirestoreError('Data undefined', {
      cause: { path: snapshot.ref.path }
    });
  }
  return data;
}
