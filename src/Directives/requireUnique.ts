import { DocumentData } from '@google-cloud/firestore';
import { Document, NULL_DOCUMENT } from '../Predicates/Document.js';
import { Stringency } from '../Predicates/Stringency.js';

interface Options<Model, Serialized extends DocumentData> extends Stringency {
  list: Document<Model, Serialized>[];
}
/**
 * @throws Error if `list.length` > 1
 * @throws Error if `strict` and `list.length` === 0
 */
export function requireUnique<Model, Serialization extends DocumentData>({
  list,
  strict = true
}: Options<Model, Serialization>): typeof strict extends true
  ? Document<Model, Serialization>
  : Document<Model | null, Serialization> {
  if (list.length == 1) {
    return list[0];
  } else if (list.length) {
    throw new Error('Expected unique document, retrieved multiple', {
      cause: {
        count: list.length,
        paths: list.map((doc) => doc.ref?.path)
      }
    });
  } else if (strict) {
    throw new Error('Expected exactly one document, retrieved none');
  }
  return NULL_DOCUMENT;
}
