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
import { UpdateParameters } from '../../Options.js';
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

function traverseArgs<Model, Serialization extends DocumentData>(
  action: keyof Converter<Model, Serialization>,
  args: UpdateParameters<Model, Serialization>,
  spec: SpecificationFragment<Model, Serialization>
): UpdateParameters<Model, Serialization> {
  const result: unknown[] = [];

  for (let i = 0; i < args.length; i += 2) {
    const field = args[i] as string | FieldPath;
    let value = args[i + 1];

    if (!(value instanceof FieldValue)) {
      const thisPath =
        field instanceof FieldPath ? field : new FieldPath(...field.split('.'));

      // Extract segments safely by comparing against spec paths
      let matched = false;
      for (const [specPath, converter] of spec) {
        const targetPath =
          specPath instanceof FieldPath
            ? specPath
            : new FieldPath(...specPath.split('.'));

        if (targetPath.isEqual(thisPath)) {
          value = converter[action](value);
          matched = true;
          break;
        }
      }

      // If the top-level field wasn't an exact match and value is a nested object,
      // delegate to traverse using the field's segments as breadcrumbs.
      if (
        !matched &&
        value &&
        typeof value === 'object' &&
        !(value instanceof Date) &&
        !(value instanceof RegExp) &&
        !Array.isArray(value)
      ) {
        const segments =
          field instanceof FieldPath ? undefined : field.split('.');
        if (segments) {
          value = traverse(action, value, spec, segments);
        }
      }
    }

    result.push(field, value);
  }

  return result as UpdateParameters<Model, Serialization>;
}

export function from<
  Model = unknown,
  Serialization extends DocumentData = DocumentData
>(spec: Specification<Model, Serialization>) {
  function serialize(patch: UpdateData<Model>): UpdateData<Serialization>;
  function serialize(
    patch: UpdateParameters<Model, Serialization>
  ): UpdateParameters<Model, Serialization>;
  function serialize(
    patch: UpdateData<Model> | UpdateParameters<Model, Serialization>
  ) {
    if (Array.isArray(patch)) {
      return traverseArgs('serialize', patch, spec);
    }
    return traverse('serialize', patch, spec) as UpdateData<Serialization>;
  }

  function deserialize(patch: UpdateData<Serialization>): UpdateData<Model>;
  function deserialize(
    patch: UpdateParameters<Model, Serialization>
  ): UpdateParameters<Model, Serialization>;
  function deserialize(
    patch: UpdateData<Serialization> | UpdateParameters<Model, Serialization>
  ) {
    if (Array.isArray(patch)) {
      return traverseArgs('deserialize', patch, spec);
    }
    return traverse('deserialize', patch, spec) as UpdateData<Model>;
  }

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
    serialize,
    deserialize
  };
}
