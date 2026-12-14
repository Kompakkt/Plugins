# Translating plugins

Plugins can ship their own translations as [Fluent](https://projectfluent.org/) bundles (`.ftl`-files).
These are handed to the host application's `TranslateService` (Repo/Viewer) through `provideExtender`, so plugin strings are translated by the same service the app itself uses.

## Shipping translations

1. Create your Fluent bundles under `src/lib/i18n/`, one file per locale, e.g. `en.ftl` and `de.ftl`:

   ```ftl
   # en.ftl
   k_hello-world-title = Hello from the plugin!
   k_hello-world-greeting = Hello { $name }!
   ```

2. Add a sidecar type declaration next to every `.ftl`-file (`en.ftl.d.ts`):

   ```ts
   declare const content: string;
   export default content;
   ```

3. Import the files as text and pass them to the plugin factory:

   ```ts
   import enFtl from './i18n/en.ftl' with { loader: 'text' };
   import deFtl from './i18n/de.ftl' with { loader: 'text' };
   import { createExtenderPlugin } from '@kompakkt/plugins/extender';

   export class MyPlugin extends createExtenderPlugin({
     name: 'My Plugin',
     description: 'My plugin',
     version: '1.0.0',
     tokenName: 'MyPlugin',
     translations: {
       en: enFtl, // mandatory, used as fallback
       de: deFtl, // optional
     },
   ```

}) {}

````

The bundles are registered with the host `TranslateService` when the application starts (via `provideAppInitializer` inside `provideExtender`) - no plugin-side imperative code is needed.

## Rules

- `en` is **mandatory**; it is the fallback locale. A missing `en` bundle triggers a dev-mode warning. All other locales are optional.
- Keys must be prefixed with `k_` plus the plugin context, matching the convention used in Repo and Viewer, e.g. `k_oidc-login-title`, `k_hello-world-greeting`.
- Fluent bundles reject **duplicate keys**; keep keys unique across all plugins and the host app.

## Using translations in plugin components

Use the shared `TranslatePipe` exported from `@kompakkt/plugins/extender` in your templates:

```ts
import { Component } from '@angular/core';
import { createExtenderComponent, TranslatePipe } from '@kompakkt/plugins/extender';

@Component({
selector: 'lib-my-plugin',
imports: [TranslatePipe],
template: '<p>{{ "k_hello-world-title" | translate }}</p>',
})
export class MyComponent extends createExtenderComponent() {}
````

Placeholders are passed as pipe arguments: `{{ "k_hello-world-greeting" | translate: { name: name() } }}`.

For imperative access (outside templates), inject the host translate service:

```ts
import { inject } from '@angular/core';
import { EXTENDER_TRANSLATE_SERVICE } from '@kompakkt/plugins/extender';

class Example {
  #translate = inject(EXTENDER_TRANSLATE_SERVICE);
  title = this.#translate.getTranslation('k_hello-world-title');
}
```
