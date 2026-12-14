import {
  EnvironmentProviders,
  InjectionToken,
  PipeTransform,
  Type,
  inject,
  isDevMode,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { FluentResource } from '@fluent/bundle';
import { ExtenderPluginManager } from './plugin-manager';
import { ExtenderPlugin } from './provider';

abstract class BackendServiceClass {
  public abstract get(path: string): Promise<any>;
  public abstract post(path: string, obj: any): Promise<any>;
}

export type BackendService = Type<BackendServiceClass>;

abstract class TranslateServiceClass {
  public abstract getTranslation(key: string, args: any): string;
  public abstract addResource(locale: string, resource: FluentResource): void;
}

export type TranslateService = Type<TranslateServiceClass>;

abstract class TranslatePipeClass implements PipeTransform {
  public abstract transform(key: string, args?: any): string;
}

export type TranslatePipe = Type<TranslatePipeClass>;

export type ExtenderOptions = {
  componentSet: 'viewerComponents' | 'repoComponents';
  plugins: ExtenderPlugin[];
  services: Record<string, Type<unknown>> & {
    backendService: BackendService;
    translateService: TranslateService;
  };
  pipes: Record<string, Type<unknown>> & {
    translatePipe: TranslatePipe;
  };
};

export interface ExtenderPluginConstructor {
  new (...args: any[]): ExtenderPlugin;
  providerToken?: InjectionToken<any>;
}

export const EXTENDER_BACKEND_SERVICE = new InjectionToken<BackendServiceClass>(
  'KOMPAKKT_EXTENDER_BACKEND_SERVICE',
);

export const EXTENDER_TRANSLATE_SERVICE = new InjectionToken<TranslateServiceClass>(
  'KOMPAKKT_EXTENDER_TRANSLATE_SERVICE',
);

export const EXTENDER_TRANSLATE_PIPE = new InjectionToken<TranslatePipeClass>(
  'KOMPAKKT_EXTENDER_TRANSLATE_PIPE',
);

export const EXTENDER_PLUGINS = new InjectionToken<ExtenderPlugin[]>('KOMPAKKT_EXTENDER_PLUGINS');

export const EXTENDER_SERVICES = new InjectionToken<Record<string, Type<unknown>>>(
  'KOMPAKKT_EXTENDER_SERVICES',
);

export const provideExtender = ({
  componentSet,
  plugins,
  services,
  pipes,
}: ExtenderOptions): EnvironmentProviders => {
  ExtenderPluginManager.initialize({ componentSet, plugins, services });

  const servicesByPlugins = plugins.map(p => (p.services ? Object.values(p.services) : [])).flat();

  const registerPluginTranslations = () => {
    const translateService = inject(EXTENDER_TRANSLATE_SERVICE);
    for (const plugin of plugins) {
      const translations = plugin.translations ?? {};
      if (isDevMode() && !('en' in translations)) {
        console.warn(
          `[extender] Plugin "${plugin.name}" does not provide the mandatory 'en' translations.`,
        );
      }
      for (const [locale, source] of Object.entries(translations)) {
        try {
          translateService.addResource(locale, new FluentResource(source));
        } catch (error) {
          console.error(
            `[extender] Plugin "${plugin.name}" failed to register translations for "${locale}":`,
            error,
          );
        }
      }
    }
  };

  return makeEnvironmentProviders([
    {
      provide: EXTENDER_PLUGINS,
      useValue: plugins,
    },
    {
      provide: EXTENDER_SERVICES,
      useValue: services,
    },
    {
      provide: EXTENDER_BACKEND_SERVICE,
      useExisting: services.backendService,
    },
    {
      provide: EXTENDER_TRANSLATE_SERVICE,
      useExisting: services.translateService,
    },
    {
      provide: EXTENDER_TRANSLATE_PIPE,
      useExisting: pipes.translatePipe,
    },
    provideAppInitializer(() => {
      if (!plugins.some(plugin => Object.keys(plugin.translations ?? {}).length > 0)) return;
      registerPluginTranslations();
    }),
    ...servicesByPlugins.map(service => ({ provide: service, useClass: service })),
    ...plugins
      .filter(
        (p): p is ExtenderPlugin & { constructor: ExtenderPluginConstructor } =>
          !!(p.constructor as ExtenderPluginConstructor)?.providerToken,
      )
      .map(p => ({
        provide: (p.constructor as ExtenderPluginConstructor).providerToken!,
        useValue: p,
      })),
  ]);
};
