import { JSONValue } from '@battis/typescript-tricks';

export interface Converter<
  ModelProperty,
  SerializedProperty extends JSONValue
> {
  serialize(modelProperty: ModelProperty): SerializedProperty;
  deserialize(serializedProperty: SerializedProperty): ModelProperty;
}
