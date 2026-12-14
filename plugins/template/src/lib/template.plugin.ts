import { createExtenderPlugin } from '@kompakkt/plugins/extender';
import enFtl from './i18n/en.ftl' with { loader: 'text' };

export class TemplatePlugin extends createExtenderPlugin({
  name: 'Template',
  description: 'Template plugin',
  version: '0.0.1',
  tokenName: 'TemplatePlugin',
  translations: {
    en: enFtl,
  },
  viewerComponents: {},
  repoComponents: {},
}) {
  // Custom logic
}
