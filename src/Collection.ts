import { PathString } from '@battis/descriptive-types';
import {
  CollectionReference,
  DocumentData,
  FieldPath,
  Firestore,
  Settings,
  Transaction,
  UpdateData
} from '@google-cloud/firestore';
import { FirestoreDataConverter } from './Converters/index.js';
import { db } from './db.js';
import { requireData } from './Directives/requireData.js';
import { requireUnique } from './Directives/requireUnique.js';
import { LazyFirestoreError } from './LazyFirestoreError.js';
import {
  CreateOptions,
  DeleteOptions,
  ListOptions,
  ReadOptions,
  RequireIdentifierOptions,
  UpdateOptions,
  UpdateParameters
} from './Options.js';
import { Atomic } from './Predicates/Atomic.js';
import { Document, NULL_DOCUMENT } from './Predicates/Document.js';
import { Relaxed, Strict } from './Predicates/Stringency.js';

export interface CollectionOptions<
  Model = unknown,
  Serialization extends DocumentData = DocumentData
> {
  /**
   * A Firestore instance where the collection is stored (do not also provide
   * additional `firestore` settings if `db` is provided)
   */
  db?: Firestore;

  /**
   * The `databaseId` for a Firestore database where the collection is stored
   */
  databaseId?: string;

  /**
   * The path to the collection within the Firestore dtabase
   */
  path: PathString;

  /**
   * {@link Specification} for deflating/re-inflating data as it is
   * stored to and retrieved from Firestore
   */
  converter?: FirestoreDataConverter.Specification<Model, Serialization>;

  /**
   * Any additional Firestore settings for a new instance (do not provide if also
   * providing a `db` instance)
   */
  firestore?: Omit<Settings, 'databaseId'>;
}

export type MergeOptions<Model, Serialization extends DocumentData> = {
  data: Model;
} & (
  | {
      patch: UpdateData<Model>;
      args?: never;
    }
  | {
      patch?: never;
      args: UpdateParameters<Model, Serialization>;
    }
);

/**
 * A Firestore document collection with atomic CRUDL methods
 */
export class Collection<
  Model,
  Serialization extends DocumentData = DocumentData
> {
  public readonly db: Firestore;
  public readonly ref: CollectionReference<Model, Serialization>;
  private converter;

  /**
   * @throws Error if both `db` and `databaseId` are passed do not match
   * @throws Error if both `db` instance and `firestore` settings to
   *   construct an instance are provided
   */
  public constructor({
    db: dbArg,
    databaseId,
    path,
    converter,
    firestore
  }: CollectionOptions<Model, Serialization>) {
    this.db = db({ db: dbArg, databaseId, firestore });
    this.converter = FirestoreDataConverter.from(converter || []);
    this.ref = this.db.collection(path).withConverter(this.converter);
  }

  /**
   * Create a new document.
   *
   * When `strict` is set to `true`, behaves as "create-if-not-exists",
   * searching for either or both the `id` and any `query` matches for
   * conflicting documents.
   *
   * @param strict defaults to `true`
   * @throws Error if `strict` and `id` provided and document already exists
   * @throws Error if `strict` and `query` provided and document(s) already
   *   exist
   * @throws Error if `id` is not a valid Firestore document ID
   * @returns `null` if not `strict` and either `id` or `query` finds
   *   pre-existing document
   */
  public create(
    options: Strict<CreateOptions<Model, Serialization>>
  ): Promise<Document<Model, Serialization>>;
  public create(
    options: Relaxed<CreateOptions<Model, Serialization>>
  ): Promise<Document<Model, Serialization> | Document<null>>;
  public create(
    options: CreateOptions<Model, Serialization>
  ): Promise<Document<Model, Serialization> | Document<null>>;
  public async create({
    data,
    id,
    query,
    injectId,
    strict = true
  }: CreateOptions<Model, Serialization>) {
    return await this.db.runTransaction(async (transaction: Transaction) => {
      if (id) {
        const snapshot = await transaction.get(this.ref.doc(id));
        if (snapshot.exists) {
          if (strict) {
            throw new LazyFirestoreError(`Document already exists`, {
              cause: { id, path: snapshot.ref.path }
            });
          }
          return NULL_DOCUMENT;
        }
      }
      if (query) {
        const snapshot = await transaction.get(query(this.ref));
        if (snapshot.docs.length) {
          if (strict) {
            throw new LazyFirestoreError(
              `Document${snapshot.docs.length > 1 ? 's' : ''} already exist${
                snapshot.docs.length > 1 ? '' : 's'
              }`,
              {
                cause: {
                  id,
                  paths: snapshot.docs.map((doc) => doc.ref.path)
                }
              }
            );
          }
          return NULL_DOCUMENT;
        }
      }
      const ref = id ? this.ref.doc(id) : this.ref.doc();
      try {
        transaction.create(ref, {
          ...data,
          ...(injectId ? { [injectId]: ref.id } : {})
        });
        return { data, ref };
      } catch (error) {
        throw new LazyFirestoreError('Error creating document', {
          cause: { data, path: ref.path, error }
        });
      }
    });
  }

  /**
   * Read a specific document
   *
   * @param strict defaults to `true`
   * @throws Error if `strict` and identified document does not exist
   * @returns `null` if not `strict` and identified document does not exist
   */
  public read(
    options: Strict<ReadOptions>
  ): Promise<Document<Model, Serialization>>;
  public read(
    options: Relaxed<ReadOptions>
  ): Promise<Document<Model, Serialization> | Document<null>>;
  public read(
    options: ReadOptions
  ): Promise<Document<Model, Serialization> | Document<null>>;
  public async read({
    strict,
    ...options
  }: ReadOptions): Promise<Document<Model | null, Serialization>> {
    return await this.db.runTransaction(async (transaction) => {
      return this._read({ strict, ...options, transaction });
    });
  }

  /** Internal implementation of {@link read()} */
  private async _read({ id, strict = true, transaction }: Atomic<ReadOptions>) {
    const snapshot = await transaction.get(this.ref.doc(id));
    if (snapshot.exists) {
      return { data: requireData(snapshot), ref: snapshot.ref } as Document<
        Model,
        Serialization
      >;
    }
    if (strict) {
      throw new LazyFirestoreError(`Document does not exist`, {
        cause: { path: snapshot.ref.path }
      });
    }
    return NULL_DOCUMENT;
  }

  /**
   * Update a specific document
   *
   * @param strict defaults to `true`
   * @throws Error if `strict` and identified document does not exist
   * @returns null if not `strict` and identified document does not exist
   */
  public update(
    options: Strict<UpdateOptions<Model, Serialization>>
  ): Promise<Document<Model, Serialization>>;
  public update(
    options: Relaxed<UpdateOptions<Model, Serialization>>
  ): Promise<Document<Model, Serialization> | Document<null>>;
  public update(
    options: UpdateOptions<Model, Serialization>
  ): Promise<Document<Model, Serialization> | Document<null>>;
  public async update({
    patch,
    args,
    strict = true,
    ...identifiers
  }: UpdateOptions<Model, Serialization>) {
    return await this.db.runTransaction(async (transaction) => {
      const { data, ref } = await this.requireIdentifier({
        ...identifiers,
        transaction,
        strict
      });
      if (ref) {
        if (args) {
          const _args = this.converter.serialize(args);
          transaction.update(ref, ..._args);
          return {
            data: this.merge({
              data,
              args: this.converter.deserialize(_args)
            }),
            ref
          };
        } else if (patch) {
          const _patch = this.converter.serialize(patch);
          transaction.update(ref, _patch);
          return {
            data: this.merge({
              data,
              patch: this.converter.deserialize(_patch)
            }),
            ref
          };
        } else {
          throw new LazyFirestoreError('Update patch data undefined', {
            cause: { patch, args }
          });
        }
      } else if (strict) {
        throw new LazyFirestoreError(`Could not find document to update`, {
          cause: { ref }
        });
      }
      return NULL_DOCUMENT;
    });
  }

  /**
   * Delete a document
   *
   * TODO Expand to allow deleting multiple documents with `query` and not
   Issue URL: https://github.com/battis/lazy-firestorm/issues/1
   *   `strict`
   *
   * @param strict defaults to `true`
   * @throws Error if `strict` and identified document does not exist
   * @returns document that was deleted or `null` if not `strict` and identified
   *   document does not exist
   */
  public delete(
    options: Strict<DeleteOptions<Model, Serialization>>
  ): Promise<Document<Model, Serialization>>;
  public delete(
    options: Relaxed<DeleteOptions<Model, Serialization>>
  ): Promise<Document<Model, Serialization> | Document<null>>;
  public delete(
    options: DeleteOptions<Model, Serialization>
  ): Promise<Document<Model, Serialization> | Document<null>>;
  public async delete({
    strict = true,
    ...identifiers
  }: DeleteOptions<Model, Serialization>) {
    return await this.db.runTransaction(async (transaction) => {
      const { data, ref } = await this.requireIdentifier({
        ...identifiers,
        transaction,
        strict: false
      });
      if (ref) {
        transaction.delete(ref);
        return { data, ref };
      } else if (strict) {
        throw new LazyFirestoreError(`Could not find document to delete`);
      }
      return NULL_DOCUMENT;
    });
  }

  /**
   * List matching documents
   *
   * @param strict defaults to `false`
   * @throws Error if `strict` and list is empty
   */
  public async list(
    options: ListOptions<Model, Serialization>
  ): Promise<Document<Model, Serialization>[]> {
    return await this.db.runTransaction(async (transaction) => {
      return await this._list({ ...options, transaction });
    });
  }

  /** Internal implementation of {@link list()} */
  private async _list({
    query,
    transaction,
    strict = false
  }: Atomic<ListOptions<Model, Serialization>>): Promise<
    Document<Model, Serialization>[]
  > {
    const snapshot = await transaction.get(query(this.ref));
    if (strict && !snapshot.docs.length) {
      throw new LazyFirestoreError('Empty list');
    }
    const result = snapshot.docs.map(
      (doc) =>
        ({
          data: requireData(doc),
          ref: doc.ref
        }) as Document<Model, Serialization>
    );
    return result;
  }

  /**
   * Internal helper to identify a unique document from `id` or `query`
   *
   * @param strict defaults to `true`
   * @throws Error if neither id or query provided
   * @throws Error if `strict` and no document is found
   */
  private requireIdentifier(
    options: Strict<RequireIdentifierOptions<Model, Serialization>>
  ): Promise<Document<Model, Serialization>>;
  private requireIdentifier(
    options: Relaxed<RequireIdentifierOptions<Model, Serialization>>
  ): Promise<Document<Model, Serialization> | Document<null>>;
  private requireIdentifier(
    options: RequireIdentifierOptions<Model, Serialization>
  ): Promise<Document<Model, Serialization> | Document<null>>;
  private async requireIdentifier({
    id,
    query,
    transaction,
    strict = true
  }: RequireIdentifierOptions<Model, Serialization>) {
    if (id) {
      return await this._read({ id, transaction, strict });
    } else if (query) {
      return requireUnique<Model, Serialization>({
        list: await this._list({ query, transaction, strict }),
        strict
      });
    }
    throw new LazyFirestoreError(
      'Unique identifier required, neither id nor query provided'
    );
  }

  /** Merge patch or variadic args into existing data using field paths */
  private merge({
    data,
    patch,
    args
  }: MergeOptions<Model, Serialization>): Model {
    function _merge(obj: object, keys: string[], value: unknown): object {
      const key = keys.shift();
      if (!key) {
        return obj;
      }
      if (keys.length) {
        const existing = (obj as Record<string, unknown>)[key];
        const next = existing && typeof existing === 'object' ? existing : {};
        return Object.assign(obj, {
          [key]: _merge(next, keys, value)
        });
      }
      return Object.assign(obj, { [key]: value });
    }

    const result = structuredClone(data) as object;

    if (args) {
      for (let i = 0; i < args.length; i += 2) {
        const field = args[i] as string | FieldPath;
        const value = args[i + 1];
        const keys =
          field instanceof FieldPath
            ? [...((field as any).segments as string[])]
            : field.split('.');
        _merge(result, keys, value);
      }
    } else if (patch) {
      for (const [path, value] of Object.entries(patch)) {
        _merge(result, path.split('.'), value);
      }
    } else {
      throw new LazyFirestoreError('Update patch data undefined in merge', {
        cause: { patch, args }
      });
    }

    return result as Model;
  }
}
