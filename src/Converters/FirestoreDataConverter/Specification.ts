import { NestedPathOf, SubtreeTypes } from '@battis/typescript-tricks';
import { DocumentData, FieldPath } from '@google-cloud/firestore';
import { Converter } from './Converter.js';

export type Specification<
  Model,
  Serialization extends DocumentData = DocumentData
> = [
  NestedPathOf<Model> | FieldPath,
  Converter<SubtreeTypes<Model>, NonNullable<SubtreeTypes<Serialization>>>
][];
