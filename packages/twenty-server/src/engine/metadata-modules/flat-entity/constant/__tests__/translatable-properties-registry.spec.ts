import { TRANSLATABLE_PROPERTIES_BY_METADATA_NAME } from 'twenty-shared/i18n';

import { ALL_TRANSLATABLE_PROPERTIES_BY_METADATA_NAME } from 'src/engine/metadata-modules/flat-entity/constant/all-translatable-properties-by-metadata-name.constant';

// twenty-shared owns the list of translatable properties; twenty-sdk extracts
// against it and this server derives its runtime behaviour from the
// `translatable: true` flags below. Those flags have to stay literal because
// MetadataEntityTranslatablePropertyName reads them at the type level, so they
// cannot be generated from the shared list — this test is what keeps the two
// honest instead.
//
// The two drifted silently before it existed: the server declared 2 entity
// types translatable while the SDK extracted 6, so app authors shipped
// translations for view names and command menu items that nothing could read.
describe('translatable properties registry', () => {
  const sortedProperties = (properties: readonly string[]) =>
    [...properties].sort();

  const serverEntries = Object.entries(
    ALL_TRANSLATABLE_PROPERTIES_BY_METADATA_NAME,
  ).filter(([, properties]) => properties.length > 0);

  it('declares the same metadata names as twenty-shared', () => {
    expect(serverEntries.map(([metadataName]) => metadataName).sort()).toEqual(
      Object.keys(TRANSLATABLE_PROPERTIES_BY_METADATA_NAME).sort(),
    );
  });

  it.each(Object.entries(TRANSLATABLE_PROPERTIES_BY_METADATA_NAME))(
    'declares the same properties as twenty-shared for %s',
    (metadataName, sharedProperties) => {
      const serverProperties =
        ALL_TRANSLATABLE_PROPERTIES_BY_METADATA_NAME[
          metadataName as keyof typeof ALL_TRANSLATABLE_PROPERTIES_BY_METADATA_NAME
        ];

      expect(sortedProperties(serverProperties)).toEqual(
        sortedProperties(sharedProperties),
      );
    },
  );
});
