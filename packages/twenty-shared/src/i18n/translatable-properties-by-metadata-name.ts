import { type AllMetadataName } from '@/metadata/types/all-metadata-name.type';

// The single source of truth for which provider-owned metadata properties are
// translatable.
//
// Two independent consumers must agree on this list, and used to not:
//   - twenty-server resolves these properties against a catalog at request time
//     (its per-property `translatable: true` flags are type-load-bearing, so
//     they stay declared there and a drift test pins them to this list);
//   - twenty-sdk extracts these properties out of an application manifest at
//     build time, so app authors get them in their own catalogs.
//
// A property missing from one side is a string that is either extracted and
// never read, or read and never extracted. Both failure modes are silent.
export const TRANSLATABLE_PROPERTIES_BY_METADATA_NAME = {
  objectMetadata: ['labelSingular', 'labelPlural', 'description'],
  fieldMetadata: ['label', 'description'],
  view: ['name'],
  viewFieldGroup: ['name'],
  pageLayoutTab: ['title'],
  pageLayoutWidget: ['title'],
  commandMenuItem: ['label', 'shortLabel'],
  navigationMenuItem: ['name'],
} as const satisfies Partial<Record<AllMetadataName, readonly string[]>>;

export type TranslatableMetadataName =
  keyof typeof TRANSLATABLE_PROPERTIES_BY_METADATA_NAME;

export type TranslatablePropertyName<T extends TranslatableMetadataName> =
  (typeof TRANSLATABLE_PROPERTIES_BY_METADATA_NAME)[T][number];
