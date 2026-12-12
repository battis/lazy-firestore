import { DocumentData, DocumentReference } from '@google-cloud/firestore';

export type Document<
  Model,
  Serialization extends DocumentData = DocumentData
> = Model extends null
  ? { data: null; ref: null }
  : { data: Model; ref: DocumentReference<Model, Serialization> };

export const NULL_DOCUMENT: Document<null> = { data: null, ref: null };
