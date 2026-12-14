import { createExtenderPlugin } from '@kompakkt/plugins/extender';
import { PrivacyPageComponent } from './privacy-page.component';
import { ContactPageComponent } from './contact-page.component';
import enFtl from './i18n/en.ftl' with { loader: 'text' };

export class PrivacyAndContactPlugin extends createExtenderPlugin({
  name: 'Privacy and Contact Plugin',
  description: 'Provides Privacy and Contact pages',
  version: '0.0.1',
  tokenName: 'PrivacyAndContactPlugin',
  translations: {
    en: enFtl,
  },
  viewerComponents: {},
  repoComponents: {
    'privacy-page': [PrivacyPageComponent],
    'contact-page': [ContactPageComponent],
  },
}) {
  // Custom logic
}
