import { SubtreeTypes } from '@battis/typescript-tricks';
import {
  DocumentData,
  FieldPath,
  FieldValue,
  PartialWithFieldValue,
  QueryDocumentSnapshot,
  UpdateData,
  WithFieldValue
} from '@google-cloud/firestore';
import { Converter } from './Converter.js';
import { Specification } from './Specification.js';

type SpecificationFragment<Model, Serialization extends DocumentData> = [
  string | FieldPath,
  Converter<SubtreeTypes<Model>, NonNullable<SubtreeTypes<Serialization>>>
][];
class FieldPathDeadend extends Error {}
function traverse<Model, Serialization extends DocumentData>(
  action: keyof Converter<Model, Serialization>,
  subtree: unknown,
  specFragment: SpecificationFragment<Model, Serialization>,
  breadcrumbs: string[] = []
) {
  if (subtree && typeof subtree === 'object') {
    return Object.fromEntries(
      Object.entries(subtree).map(([key, value]): any => {
        if (!(value instanceof FieldValue)) {
          for (const [path, converter] of specFragment) {
            if (path instanceof FieldPath) {
              if (
                typeof value === 'object' &&
                !(value instanceof Date) &&
                !(value instanceof RegExp) &&
                !Array.isArray(value)
              ) {
                try {
                  return [
                    key,
                    traverse(action, value, specFragment, [...breadcrumbs, key])
                  ];
                } catch (error) {
                  if (!(error instanceof FieldPathDeadend)) {
                    throw error;
                  }
                }
              } else {
                const thisPath = new FieldPath(...[...breadcrumbs, key]);
                if (path.isEqual(thisPath)) {
                  return [key, converter[action](value)];
                } else {
                  throw new FieldPathDeadend();
                }
              }
            } else {
              if (key === path) {
                return [key, converter[action](value)];
              } else if (path.startsWith(`${key}.`)) {
                return [
                  key,
                  traverse(
                    action,
                    value,
                    [[path.slice(key.length + 1), converter]],
                    [...breadcrumbs, key]
                  )
                ];
              }
            }
          }
        }
        return [key, value];
      })
    );
  }
  return subtree;
}

export function from<
  Model = unknown,
  Serialization extends DocumentData = DocumentData
>(spec: Specification<Model, Serialization>) {
  return {
    toFirestore: (
      modelObject: PartialWithFieldValue<Model>
    ): WithFieldValue<Serialization> => {
      return traverse(
        'serialize',
        modelObject,
        spec
      ) as WithFieldValue<Serialization>;
    },
    fromFirestore: (snapshot: QueryDocumentSnapshot<Serialization>): Model => {
      return traverse('deserialize', snapshot.data(), spec) as Model;
    },
    serialize: (patch: UpdateData<Model>) =>
      traverse('serialize', patch, spec) as UpdateData<Serialization>,
    deserialize: (patch: UpdateData<Serialization>) =>
      traverse('deserialize', patch, spec) as UpdateData<Model>
  };
}
