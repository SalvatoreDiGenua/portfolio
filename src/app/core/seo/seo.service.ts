import { Service, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { LANGUAGE_PATHS, SupportedLanguage } from '../i18n/locale';
import { AGENTIC_RAG, PROJECTS } from '../profile.data';

interface SeoContent {
  title: string;
  description: string;
  imageAlt: string;
  locale: string;
  bio: string;
}

const SITE_ORIGIN = 'https://salvatoredigenua.it';

const CONTENT: Record<SupportedLanguage, SeoContent> = {
  it: {
    title: 'Salvatore Di Genua | Senior Software Developer',
    description:
      'Salvatore Di Genua, Senior Software Developer. Dal 2019 progetta applicazioni web, servizi backend e API per lo scambio di dati in tempo reale.',
    imageAlt:
      'Salvatore Di Genua, Senior Software Developer. Un processore sospeso sopra il socket della scheda madre.',
    locale: 'it_IT',
    bio: 'Salvatore Di Genua è un Senior Software Developer di Montella, in Campania. Dal 2019 sviluppa applicazioni web, API e servizi backend. Ha guidato un team di sviluppo e affiancato i colleghi nella revisione del codice.',
  },
  en: {
    title: 'Salvatore Di Genua | Senior Software Developer in Italy',
    description:
      'Salvatore Di Genua is a Senior Software Developer based in Italy. His work spans web applications, backend services, API integration and real-time systems.',
    imageAlt:
      'Salvatore Di Genua, Senior Software Developer. A processor suspended above its motherboard socket.',
    locale: 'en_US',
    bio: 'Salvatore Di Genua is a Senior Software Developer based in Montella, Campania, Italy. He has worked on web applications, APIs and backend services since 2019. He has led a development team and mentored colleagues through code reviews.',
  },
};

@Service()
export class SeoService {
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  update(language: SupportedLanguage): void {
    const content = CONTENT[language];
    const alternateLocale = CONTENT[language === 'it' ? 'en' : 'it'].locale;
    const canonicalUrl = new URL(LANGUAGE_PATHS[language], SITE_ORIGIN).href;

    this.title.setTitle(content.title);
    this.meta.updateTag({ name: 'description', content: content.description });
    this.meta.updateTag({ property: 'og:title', content: content.title });
    this.meta.updateTag({
      property: 'og:description',
      content: content.description,
    });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
    this.meta.updateTag({ property: 'og:locale', content: content.locale });
    this.meta.updateTag({
      property: 'og:locale:alternate',
      content: alternateLocale,
    });
    this.meta.updateTag({
      property: 'og:image:alt',
      content: content.imageAlt,
    });
    this.meta.updateTag({ name: 'twitter:title', content: content.title });
    this.meta.updateTag({
      name: 'twitter:description',
      content: content.description,
    });
    this.meta.updateTag({
      name: 'twitter:image:alt',
      content: content.imageAlt,
    });

    this.document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute('href', canonicalUrl);
    this.updateStructuredData(language, content, canonicalUrl);
  }

  private updateStructuredData(
    language: SupportedLanguage,
    content: SeoContent,
    url: string,
  ): void {
    const script = this.document.getElementById('person-schema');
    if (!script) return;

    const schema = JSON.parse(script.textContent ?? '{}');
    for (const item of schema['@graph']) {
      if (item['@type'] === 'Person') {
        item.description = content.bio;
      } else if (item['@type'] === 'ProfilePage') {
        item['@id'] = url + '#webpage';
        item.url = url;
        item.name = content.title;
        item.description = content.description;
        item.inLanguage = language;
        item.primaryImageOfPage.caption = content.imageAlt;
        item.mentions = [
          ...PROJECTS.map((project) => ({
            '@type': 'SoftwareSourceCode',
            name: project.name,
            url: url + '#project-' + project.name,
            codeRepository: project.repositoryUrl,
            programmingLanguage: 'TypeScript',
            author: item.mainEntity,
          })),
          {
            '@type': 'CreativeWork',
            name: AGENTIC_RAG.name,
            url: url + '#' + AGENTIC_RAG.id,
            creativeWorkStatus: 'In development',
            author: item.mainEntity,
          },
        ];
      }
    }
    script.textContent = JSON.stringify(schema);
  }
}
