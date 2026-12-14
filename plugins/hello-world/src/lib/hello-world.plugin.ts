import { createExtenderPlugin } from '@kompakkt/plugins/extender';
import { HelloWorldComponent } from './hello-world.component';
import deFtl from './i18n/de.ftl' with { loader: 'text' };
import enFtl from './i18n/en.ftl' with { loader: 'text' };

export class HelloWorldPlugin extends createExtenderPlugin({
  name: 'Hello World',
  description: 'Hello World plugin showcasing @kompakkt/plugins/extender functionality',
  version: '1.0.0',
  tokenName: 'HelloWorldPlugin',
  translations: {
    en: enFtl,
    de: deFtl,
  },
  viewerComponents: {
    'hello-world': [HelloWorldComponent],
  },
  repoComponents: {
    'hello-world': [HelloWorldComponent],
  },
}) {
  // Custom logic
}
