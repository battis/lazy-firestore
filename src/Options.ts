import { DocumentData, UpdateData } from '@google-cloud/firestore';
import { Atomic } from './Predicates/Atomic.js';
import { Identifier } from './Predicates/Identifier.js';
import { QueryFunction } from './Predicates/QueryFunction.js';
import { Stringency } from './Predicates/Stringency.js';

export interface CreateOptions<
  Model,
  Serialization extends DocumentData
> extends Stringency {
  data: Model;
  id?: string;
  injectId?: string;
  query?: QueryFunction<Model, Serialization>;
}

export interface ReadOptions extends Stringency {
  id: string;
}

export interface ListOptions<
  Model,
  Serialization extends DocumentData
> extends Stringency {
  query: QueryFunction<Model, Serialization>;
}

export interface UpdateOptions<Model, Serialization extends DocumentData>
  extends Stringency, Identifier<Model, Serialization> {
  patch: UpdateData<Model>;
}

export interface DeleteOptions<Model, Serialization extends DocumentData>
  extends Stringency, Identifier<Model, Serialization> {}

export interface RequireIdentifierOptions<
  Model,
  Serialization extends DocumentData
>
  extends Stringency, Atomic<Identifier<Model, Serialization>> {}
