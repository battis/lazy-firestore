import {
  DocumentData,
  DocumentReference,
  UpdateData
} from '@google-cloud/firestore';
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

export type UpdateParameters<
  Model,
  Serialization extends DocumentData
> = Parameters<DocumentReference<Model, Serialization>['update']>;

export type UpdateOptions<
  Model,
  Serialization extends DocumentData
> = Stringency &
  Identifier<Model, Serialization> &
  (
    | {
        patch: UpdateData<Model>;
        args?: never;
      }
    | {
        patch?: never;
        args: UpdateParameters<Model, Serialization>;
      }
  );

export interface DeleteOptions<Model, Serialization extends DocumentData>
  extends Stringency, Identifier<Model, Serialization> {}

export interface RequireIdentifierOptions<
  Model,
  Serialization extends DocumentData
>
  extends Stringency, Atomic<Identifier<Model, Serialization>> {}
