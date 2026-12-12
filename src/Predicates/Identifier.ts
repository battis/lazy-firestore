import { DocumentData } from '@google-cloud/firestore';
import { QueryFunction } from './QueryFunction.js';

export interface Identifier<
  Model,
  Serialization extends DocumentData = DocumentData
> {
  id?: string;
  query?: QueryFunction<Model, Serialization>;
}
