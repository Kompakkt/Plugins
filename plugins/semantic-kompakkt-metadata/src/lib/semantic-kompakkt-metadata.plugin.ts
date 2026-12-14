import { createExtenderPlugin, ExtenderTransformer } from '@kompakkt/plugins/extender';
import enFtl from './i18n/en.ftl' with { loader: 'text' };
import { RelatedContentComponent } from './annotations/related-content/related-content.component';
import { ContentProviderService } from './content-provider.service';
import { EntityDetailComponent } from './metadata-entity/entity-detail/entity-detail.component';
import { EntityComponent } from './metadata-wizard/entity/entity.component';
import {
  IWikibaseAnnotationExtension,
  WikibaseExtendedAnnotation,
} from '../common/wikibase.common';
import { Collection, isAnnotation } from '@kompakkt/common';
import { AddRelatedContentComponent } from './annotations/add-related-content/add-related-content.component';
import { OpenInWikibaseButtonComponent } from './annotations/open-in-wikibase-button/open-in-wikibase-button.component';

export class SemanticKompakktMetadataPlugin extends createExtenderPlugin({
  name: 'Semantic Kompakkt Metadata',
  description: 'Plugin adding Semantic Kompakkt Metadata',
  version: '0.0.1',
  tokenName: 'SemanticKompakktMetadataPlugin',
  translations: {
    en: enFtl,
  },
  viewerComponents: {
    'annotation-embeddables': [RelatedContentComponent],
    'annotation-editor-embeddables': [AddRelatedContentComponent],
    'annotation-preview-buttons': [OpenInWikibaseButtonComponent],
  },
  repoComponents: {
    'entity-wizard': [EntityComponent],
    'entity-detail': [EntityDetailComponent],
  },
  services: {
    ContentProviderService,
  },
}) {
  constructor() {
    super();
    console.log('SemanticKompakktMetadataPlugin initialized', ExtenderTransformer);
    ExtenderTransformer.registerTransformer(Collection.annotation, async annotation => {
      if (!isAnnotation(annotation)) return annotation;
      const extensions: IWikibaseAnnotationExtension = {
        wikibase: {
          id: undefined,
          label: undefined,
          description: undefined,
          address: undefined,
          authors: [],
          entities: [],
          licenses: [],
          media: [],
          mediaUrls: [],
        },
      };
      const transformed: WikibaseExtendedAnnotation = {
        ...annotation,
        extensions: {
          ...annotation.extensions,
          wikibase: {
            ...extensions.wikibase,
            ...(annotation as WikibaseExtendedAnnotation).extensions?.['wikibase'],
          },
        },
      };
      return transformed;
    });
  }
}
