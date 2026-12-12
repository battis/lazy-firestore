import { DocumentData, DocumentSnapshot } from '@google-cloud/firestore';

/**
 * @throws Error if snapshot does not have defined data
 */
export function requireData<Model, Serialization extends DocumentData>(
  snapshot: DocumentSnapshot<Model, Serialization>
) {
  const data = snapshot.data();
  if (!data) {
    throw new Error('Data undefined', { cause: { path: snapshot.ref.path } });
  }
  return data;
}
