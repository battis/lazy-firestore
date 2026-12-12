import {
  CollectionReference,
  DocumentData,
  Query
} from '@google-cloud/firestore';

export type QueryFunction<
  Model,
  Serialization extends DocumentData = DocumentData
> = (
  ref: CollectionReference<Model, Serialization>
) => Query<Model, Serialization>;
