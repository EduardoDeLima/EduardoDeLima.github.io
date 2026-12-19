import type { ArticleSource } from '../../domain/entities/Article';
import type { ArticleSourceFilter } from '../../domain/services/ArticleCatalogService';
import type { LocaleCode } from '../../domain/value-objects/LocaleCode';
import type { ContactFieldKey, SectionKey } from '../../domain/value-objects/SelectionSpec';

export interface HomeDictionary {
  readonly kicker: string;
  readonly exploreCv: string;
  readonly readArticles: string;
  readonly metricsAriaLabel: string;
  readonly metrics: {
    readonly roles: string;
    readonly areas: string;
    readonly certs: string;
    readonly pubs: string;
  };
  readonly areasHeading: string;
  readonly areasLead: string;
  readonly filterAreaCta: string;
  readonly projectsHeading: string;
  readonly projectsLead: string;
  readonly writingHeading: string;
  readonly writingLead: string;
  readonly allWritingCta: string;
  readonly readEssay: string;
  readonly openExternal: string;
  readonly minRead: (minutes: number) => string;
}

export interface ContactPageDictionary {
  readonly title: string;
  readonly lead: string;
  readonly profilesHeading: string;
  readonly privacyNote: string;
  readonly backToCv: string;
  readonly emailLabel: string;
  readonly channelDescriptions: {
    readonly linkedin: string;
    readonly github: string;
    readonly scholar: string;
    readonly lattes: string;
  };
}

export interface ArticlesDictionary {
  readonly title: string;
  readonly lead: string;
  readonly addPost: string;
  readonly exportJson: string;
  readonly searchPlaceholder: string;
  readonly filterAriaLabel: string;
  readonly tabs: Record<ArticleSourceFilter, string>;
  readonly sourceLabels: Record<ArticleSource, string>;
  readonly backToList: string;
  readonly readEssay: string;
  readonly openExternal: string;
  readonly removeDraft: string;
  readonly localDraftTag: string;
  readonly topicsPrefix: string;
  readonly minRead: (minutes: number) => string;
  readonly emptyTitle: string;
  readonly emptyDesc: string;
  readonly clearFilter: string;
}

export interface ComposerDictionary {
  readonly title: string;
  readonly subtitleBeforeFile: string;
  readonly subtitleAfterFile: string;
  readonly closeAriaLabel: string;
  readonly tabWrite: string;
  readonly tabSubstack: string;
  readonly sourceTypeLabel: string;
  readonly sourceNative: string;
  readonly sourceLinkedin: string;
  readonly sourceSubstack: string;
  readonly publishedDateLabel: string;
  readonly titleLabel: string;
  readonly titlePlaceholder: string;
  readonly excerptLabel: string;
  readonly excerptPlaceholder: string;
  readonly languageLabel: string;
  readonly tagsLabel: string;
  readonly tagsPlaceholder: string;
  readonly externalUrlLabel: string;
  readonly sourceLabelField: string;
  readonly markdownBodyLabel: string;
  readonly markdownPlaceholder: string;
  readonly markdownEmptyPreview: string;
  readonly editMarkdown: string;
  readonly previewMarkdown: string;
  readonly exportJson: string;
  readonly draftCountLabel: (count: number) => string;
  readonly saveDraftButton: string;
  readonly validationTitleExcerpt: string;
  readonly validationUrlRequired: string;
  readonly validationUrlScheme: string;
  readonly rssIntroBefore: string;
  readonly rssIntroAfter: string;
  readonly rssUrlLabel: string;
  readonly rssFetching: string;
  readonly rssImportButton: string;
  readonly rssSyncHeading: string;
  readonly rssSyncNoteBefore: string;
  readonly rssSyncNoteAfter: string;
}

export interface UiDictionary {
  readonly nav: {
    readonly home: string;
    readonly articles: string;
    readonly curriculum: string;
    readonly contact: string;
    readonly overview: string;
    readonly experience: string;
    readonly education: string;
    readonly credentials: string;
    readonly publications: string;
    readonly exportPdf: string;
  };
  readonly sections: Record<SectionKey, string>;
  readonly contacts: Record<ContactFieldKey, string>;
  readonly curator: {
    readonly title: string;
    readonly openFilters: string;
    readonly closeFilters: string;
    readonly modeLabel: string;
    readonly modePreview: string;
    readonly modeCurate: string;
    readonly modeHint: string;
    readonly languageLabel: string;
    readonly translateMissing: (count: number) => string;
    readonly translatingProgress: (done: number, total: number) => string;
    readonly allTranslated: string;
    readonly areasLabel: string;
    readonly allAreas: string;
    readonly clearOverrides: (count: number) => string;
    readonly pdfStyleLabel: string;
    readonly styleExecutive: string;
    readonly styleAts: string;
    readonly styleUsLetter: string;
    readonly exportUsResume: string;
    readonly usResumeLengthLabel: (pages: number) => string;
    readonly usResumeHintTarget: string;
    readonly usResumeHintTrim: string;
    readonly trimInCurateMode: string;
    readonly printFallback: string;
    readonly privacyLabel: string;
    readonly gitSourceLabel: string;
    readonly gitPlaceholder: string;
    readonly loadGit: string;
    readonly loadingGit: string;
    readonly resetDefault: string;
    readonly exportDataLabel: string;
    readonly downloadJson: string;
    readonly downloadYaml: string;
    readonly activeSourcePrefix: string;
    readonly includedSummary: (included: number, total: number) => string;
  };
  readonly sheet: {
    readonly focusPrefix: string;
    readonly manualOverrideTag: string;
    readonly sectionVisible: string;
    readonly sectionHidden: string;
    readonly readExternal: string;
    readonly credentialPrefix: string;
    readonly emptyTitle: string;
    readonly emptyDescription: string;
    readonly resetFilters: string;
    readonly footerNote: string;
  };
  readonly home: HomeDictionary;
  readonly contactPage: ContactPageDictionary;
  readonly articles: ArticlesDictionary;
  readonly composer: ComposerDictionary;
  readonly feedback: {
    readonly pdfExported: string;
    readonly usResumeExported: string;
    readonly printBlockedFallback: string;
    readonly translatedSuccess: (fetched: number, cached: number) => string;
    readonly gitLoaded: (label: string) => string;
    readonly datasetExported: (format: string) => string;
    readonly draftSaved: string;
    readonly draftRemoved: string;
    readonly rssImported: (count: number) => string;
    readonly rssCorsFallback: (command: string) => string;
    readonly articlesExported: string;
  };
}

export const UI_DICTIONARY: Record<LocaleCode, UiDictionary> = {
  en: {
    nav: {
      home: 'Home',
      articles: 'Articles',
      curriculum: 'Curriculum',
      contact: 'Contact',
      overview: 'Overview',
      experience: 'Experience',
      education: 'Education',
      credentials: 'Credentials',
      publications: 'Publications',
      exportPdf: 'Export PDF',
    },
    sections: {
      summary: 'Executive Summary',
      experience: 'Professional Experience',
      education: 'Education',
      skills: 'Technical Skills',
      certifications: 'Licenses & Certifications',
      projects: 'Selected Projects',
      publications: 'Publications & Research',
      languages: 'Languages',
      testScores: 'Proficiency Accreditations',
    },
    contacts: {
      email: 'Email',
      phone: 'Phone',
      location: 'Location',
      linkedin: 'LinkedIn',
      github: 'GitHub',
      scholar: 'Google Scholar',
      lattes: 'Lattes CV',
    },
    curator: {
      title: 'Curriculum Curator',
      openFilters: 'Curate & Filter',
      closeFilters: 'Close',
      modeLabel: 'Document View',
      modePreview: 'Preview',
      modeCurate: 'Curate Entries',
      modeHint: 'Check or uncheck individual entries directly on the document.',
      languageLabel: 'Language & Translation',
      translateMissing: (n) => `Translate ${n} English entries (Free API)`,
      translatingProgress: (done, total) => `Translating ${done} of ${total}…`,
      allTranslated: 'All entries available in this language.',
      areasLabel: 'Grand Areas of Work',
      allAreas: 'All Areas',
      clearOverrides: (n) => `Reset ${n} manual edits`,
      pdfStyleLabel: 'PDF Export Template',
      styleExecutive: 'Executive',
      styleAts: 'ATS A4',
      styleUsLetter: 'US Letter',
      exportUsResume: 'Export US Resume (Letter)',
      usResumeLengthLabel: (pages) =>
        `Estimated: ~${pages} US Letter ${pages === 1 ? 'page' : 'pages'}`,
      usResumeHintTarget: 'Fits the recommended 1–2 page US Resume standard.',
      usResumeHintTrim:
        'US resumes work best at 1–2 pages. Trim roles, certifications, or sections using Curate Entries mode.',
      trimInCurateMode: 'Trim in Curate Entries',
      printFallback: 'Browser Print',
      privacyLabel: 'Contact Fields in View & PDF',
      gitSourceLabel: 'Public Git Repository Source',
      gitPlaceholder: 'owner/repo@branch:path/cv.json or GitHub URL',
      loadGit: 'Load',
      loadingGit: 'Loading…',
      resetDefault: 'Use Repo Default',
      exportDataLabel: 'Export Canonical Source',
      downloadJson: 'JSON',
      downloadYaml: 'YAML',
      activeSourcePrefix: 'Source',
      includedSummary: (inc, tot) => `${inc} / ${tot} entries selected`,
    },
    sheet: {
      focusPrefix: 'Curated Focus',
      manualOverrideTag: 'Custom pick',
      sectionVisible: 'Included',
      sectionHidden: 'Hidden',
      readExternal: 'View reference',
      credentialPrefix: 'Credential ID',
      emptyTitle: 'No entries match this selection',
      emptyDescription:
        'Select another grand work area or switch to Curate Entries mode to include specific items individually.',
      resetFilters: 'Show All Entries',
      footerNote: 'Generated from canonical Git CV source',
    },
    home: {
      kicker: 'Data Engineering · Cybersecurity · Research',
      exploreCv: 'Explore Curriculum',
      readArticles: 'Read Articles',
      metricsAriaLabel: 'Career overview counts',
      metrics: {
        roles: 'Career Roles',
        areas: 'Core Disciplines',
        certs: 'Verified Certifications',
        pubs: 'Publications',
      },
      areasHeading: 'Core Areas of Work',
      areasLead:
        'Select any discipline to open the interactive Curriculum Studio pre-filtered to matching roles, certifications, and projects.',
      filterAreaCta: 'View tailored CV',
      projectsHeading: 'Selected Engineering Projects',
      projectsLead:
        'Production systems spanning public-sector data platforms, security tooling, and academic research.',
      writingHeading: 'Latest Writing & Research',
      writingLead:
        'Original essays, Substack dispatches, curated LinkedIn posts, and peer-reviewed publications.',
      allWritingCta: 'View all articles',
      readEssay: 'Read essay',
      openExternal: 'Open source',
      minRead: (m) => `${m} min read`,
    },
    contactPage: {
      title: 'Get in Touch & Public Profiles',
      lead: 'Connect through LinkedIn, explore open-source code on GitHub, review peer-reviewed research on Google Scholar and Lattes, or tailor a downloadable Curriculum Vitae.',
      profilesHeading: 'Verified Channels',
      privacyNote:
        'Direct phone and email are intentionally omitted from the public repository. Add them under profile.contact in your CV JSON whenever you wish to publish them.',
      backToCv: 'Open Curriculum Studio',
      emailLabel: 'Email',
      channelDescriptions: {
        linkedin: 'Professional network, career history & posts',
        github: 'Open-source repositories & engineering projects',
        scholar: 'Peer-reviewed publications & citations',
        lattes: 'Official Brazilian academic record (CNPq)',
      },
    },
    articles: {
      title: 'Articles, Essays & Posts',
      lead: 'Technical essays written in Markdown alongside Substack dispatches, curated LinkedIn posts, and peer-reviewed research publications.',
      addPost: 'Add or Sync Post',
      exportJson: 'Export JSON',
      searchPlaceholder: 'Search by title, topic, or source…',
      filterAriaLabel: 'Filter articles by source',
      tabs: {
        all: 'All',
        native: 'Essays',
        substack: 'Substack',
        linkedin: 'LinkedIn',
        academic: 'Research',
      },
      sourceLabels: {
        native: 'Notebook Essay',
        substack: 'Substack',
        linkedin: 'LinkedIn',
        academic: 'Research',
      },
      backToList: 'Back to all articles',
      readEssay: 'Read essay',
      openExternal: 'Read on source',
      removeDraft: 'Remove draft',
      localDraftTag: 'Local draft',
      topicsPrefix: 'Topics:',
      minRead: (m) => `${m} min read`,
      emptyTitle: 'No matching entries found',
      emptyDesc:
        'Try clearing your search or switch to another source tab. You can add LinkedIn posts or sync a Substack RSS feed using Add or Sync Post.',
      clearFilter: 'Show all entries',
    },
    composer: {
      title: 'Add or Sync Writing',
      subtitleBeforeFile: 'Draft locally in your browser, then export',
      subtitleAfterFile: 'to publish on GitHub Pages.',
      closeAriaLabel: 'Close composer',
      tabWrite: 'Write or Curate Post',
      tabSubstack: 'Substack RSS Sync',
      sourceTypeLabel: 'Source Type',
      sourceNative: 'Native Markdown Essay',
      sourceLinkedin: 'LinkedIn Post',
      sourceSubstack: 'Substack Post',
      publishedDateLabel: 'Published Date',
      titleLabel: 'Title',
      titlePlaceholder: 'e.g. Lessons from Scaling Oracle Autonomous Data Marts',
      excerptLabel: 'Short Excerpt',
      excerptPlaceholder: 'A concise 1–2 sentence summary shown in the Articles feed.',
      languageLabel: 'Language',
      tagsLabel: 'Tags (comma separated)',
      tagsPlaceholder: 'Data Engineering, Python, Cybersecurity',
      externalUrlLabel: 'Post URL (required)',
      sourceLabelField: 'Publication / Source Label',
      markdownBodyLabel: 'Markdown Body',
      markdownPlaceholder: '## Key Takeaways\n\nWrite your article in clean Markdown...',
      markdownEmptyPreview: '*Nothing written yet.*',
      editMarkdown: 'Edit Markdown',
      previewMarkdown: 'Preview',
      exportJson: 'Export JSON',
      draftCountLabel: (n) => `(${n} drafts)`,
      saveDraftButton: 'Save Draft Locally',
      validationTitleExcerpt: 'Title and summary excerpt are required.',
      validationUrlRequired: 'Include the public post URL for LinkedIn or Substack entries.',
      validationUrlScheme: 'External URL must start with https:// or http://.',
      rssIntroBefore: 'Substack exposes a public RSS feed at',
      rssIntroAfter:
        'Try importing directly here, or run the included build script locally / in GitHub Actions to avoid browser CORS restrictions.',
      rssUrlLabel: 'Substack RSS Feed URL',
      rssFetching: 'Fetching RSS…',
      rssImportButton: 'Attempt Direct RSS Import',
      rssSyncHeading: 'Recommended GitHub Pages Sync Command',
      rssSyncNoteBefore: 'This fetches your latest Substack posts and merges them directly into',
      rssSyncNoteAfter: 'so your published site loads instantaneously with zero CORS errors.',
    },
    feedback: {
      pdfExported: 'PDF resume downloaded with your active selection.',
      usResumeExported: 'US Resume (Letter, ATS format) downloaded with your active selection.',
      printBlockedFallback:
        'Browser print is blocked in this embedded preview. Downloaded a print-ready PDF instead.',
      translatedSuccess: (fetched, cached) =>
        `Translated ${fetched} new fields${cached > 0 ? ` (${cached} from cache)` : ''}.`,
      gitLoaded: (label) => `Loaded curriculum from ${label}.`,
      datasetExported: (fmt) => `Canonical ${fmt.toUpperCase()} dataset downloaded.`,
      draftSaved: 'Post saved locally. Export articles-data.json to publish on GitHub.',
      draftRemoved: 'Local draft removed.',
      rssImported: (count) => `Imported ${count} posts from Substack RSS.`,
      rssCorsFallback: (cmd) =>
        `Browser CORS blocked reading Substack directly. Run "${cmd}" locally or via GitHub Actions to update public/articles-data.json.`,
      articlesExported: 'Updated articles-data.json downloaded.',
    },
  },
  'pt-BR': {
    nav: {
      home: 'Início',
      articles: 'Artigos',
      curriculum: 'Currículo',
      contact: 'Contato',
      overview: 'Resumo',
      experience: 'Experiência',
      education: 'Formação',
      credentials: 'Credenciais',
      publications: 'Publicações',
      exportPdf: 'Exportar PDF',
    },
    sections: {
      summary: 'Resumo Executivo',
      experience: 'Experiência Profissional',
      education: 'Formação Acadêmica',
      skills: 'Habilidades Técnicas',
      certifications: 'Licenças e Certificações',
      projects: 'Projetos Selecionados',
      publications: 'Publicações e Pesquisa',
      languages: 'Idiomas',
      testScores: 'Exames e Proficiência',
    },
    contacts: {
      email: 'E-mail',
      phone: 'Telefone',
      location: 'Localização',
      linkedin: 'LinkedIn',
      github: 'GitHub',
      scholar: 'Google Scholar',
      lattes: 'Currículo Lattes',
    },
    curator: {
      title: 'Curadoria do Currículo',
      openFilters: 'Filtrar e Curar',
      closeFilters: 'Fechar',
      modeLabel: 'Modo do Documento',
      modePreview: 'Visualizar',
      modeCurate: 'Selecionar Itens',
      modeHint: 'Marque ou desmarque registros individuais diretamente no documento.',
      languageLabel: 'Idioma e Tradução',
      translateMissing: (n) => `Traduzir ${n} campos do inglês (API gratuita)`,
      translatingProgress: (done, total) => `Traduzindo ${done} de ${total}…`,
      allTranslated: 'Todos os registros estão disponíveis neste idioma.',
      areasLabel: 'Grandes Áreas de Atuação',
      allAreas: 'Todas as Áreas',
      clearOverrides: (n) => `Limpar ${n} ajustes manuais`,
      pdfStyleLabel: 'Modelo de Exportação PDF',
      styleExecutive: 'Executivo',
      styleAts: 'ATS A4',
      styleUsLetter: 'US Letter',
      exportUsResume: 'Exportar US Resume (Letter)',
      usResumeLengthLabel: (pages) =>
        `Estimado: ~${pages} ${pages === 1 ? 'página' : 'páginas'} US Letter`,
      usResumeHintTarget: 'Dentro do padrão americano recomendado de 1 a 2 páginas.',
      usResumeHintTrim:
        'Currículos no padrão americano funcionam melhor em 1 ou 2 páginas. Reduza entradas no modo Selecionar Itens.',
      trimInCurateMode: 'Reduzir em Selecionar Itens',
      printFallback: 'Imprimir',
      privacyLabel: 'Contatos na Visualização e PDF',
      gitSourceLabel: 'Repositório Git Público',
      gitPlaceholder: 'usuario/repo@branch:caminho/cv.json ou URL GitHub',
      loadGit: 'Carregar',
      loadingGit: 'Carregando…',
      resetDefault: 'Usar Padrão do Repo',
      exportDataLabel: 'Exportar Fonte Canônica',
      downloadJson: 'JSON',
      downloadYaml: 'YAML',
      activeSourcePrefix: 'Fonte',
      includedSummary: (inc, tot) => `${inc} / ${tot} itens selecionados`,
    },
    sheet: {
      focusPrefix: 'Foco Selecionado',
      manualOverrideTag: 'Seleção manual',
      sectionVisible: 'Incluída',
      sectionHidden: 'Oculta',
      readExternal: 'Acessar referência',
      credentialPrefix: 'Credencial',
      emptyTitle: 'Nenhum registro corresponde a esta seleção',
      emptyDescription:
        'Escolha outra grande área ou alterne para o modo Selecionar Itens para incluir entradas individualmente.',
      resetFilters: 'Exibir Todos os Itens',
      footerNote: 'Gerado a partir da fonte canônica em Git',
    },
    home: {
      kicker: 'Engenharia de Dados · Cibersegurança · Pesquisa',
      exploreCv: 'Explorar Currículo',
      readArticles: 'Ler Artigos',
      metricsAriaLabel: 'Resumo quantitativo da carreira',
      metrics: {
        roles: 'Funções Exercidas',
        areas: 'Áreas de Atuação',
        certs: 'Certificações',
        pubs: 'Publicações',
      },
      areasHeading: 'Principais Áreas de Atuação',
      areasLead:
        'Selecione uma disciplina para abrir o Estúdio de Currículo filtrado automaticamente com experiências, certificações e projetos correspondentes.',
      filterAreaCta: 'Ver currículo filtrado',
      projectsHeading: 'Projetos de Engenharia Selecionados',
      projectsLead:
        'Sistemas em produção envolvendo plataformas de dados, segurança cibernética e pesquisa aplicada.',
      writingHeading: 'Escritos e Pesquisas Recentes',
      writingLead:
        'Ensaios originais, publicações do Substack, posts selecionados do LinkedIn e artigos científicos.',
      allWritingCta: 'Ver todos os artigos',
      readEssay: 'Ler ensaio',
      openExternal: 'Abrir fonte',
      minRead: (m) => `${m} min de leitura`,
    },
    contactPage: {
      title: 'Contato e Perfis Públicos',
      lead: 'Conecte-se pelo LinkedIn, explore projetos no GitHub, consulte publicações científicas no Google Scholar e no Lattes ou gere um currículo personalizado.',
      profilesHeading: 'Canais Verificados',
      privacyNote:
        'Telefone e e-mail diretos foram omitidos intencionalmente do repositório público. Basta adicioná-los em profile.contact no JSON quando desejar exibi-los.',
      backToCv: 'Abrir Estúdio de Currículo',
      emailLabel: 'E-mail',
      channelDescriptions: {
        linkedin: 'Rede profissional, trajetória e publicações',
        github: 'Repositórios open-source e projetos de engenharia',
        scholar: 'Artigos científicos e citações',
        lattes: 'Currículo acadêmico oficial (CNPq)',
      },
    },
    articles: {
      title: 'Artigos, Ensaios e Publicações',
      lead: 'Ensaios técnicos em Markdown reunidos com posts do Substack, publicações selecionadas do LinkedIn e artigos científicos.',
      addPost: 'Adicionar ou Sincronizar',
      exportJson: 'Exportar JSON',
      searchPlaceholder: 'Buscar por título, tema ou fonte…',
      filterAriaLabel: 'Filtrar artigos por fonte',
      tabs: {
        all: 'Todos',
        native: 'Ensaios',
        substack: 'Substack',
        linkedin: 'LinkedIn',
        academic: 'Pesquisa',
      },
      sourceLabels: {
        native: 'Ensaio',
        substack: 'Substack',
        linkedin: 'LinkedIn',
        academic: 'Pesquisa',
      },
      backToList: 'Voltar para todos os artigos',
      readEssay: 'Ler ensaio',
      openExternal: 'Abrir fonte',
      removeDraft: 'Remover rascunho',
      localDraftTag: 'Rascunho local',
      topicsPrefix: 'Tópicos:',
      minRead: (m) => `${m} min de leitura`,
      emptyTitle: 'Nenhuma publicação encontrada',
      emptyDesc:
        'Limpe a busca ou troque de filtro. Você pode adicionar posts do LinkedIn ou sincronizar o RSS do Substack.',
      clearFilter: 'Mostrar todos',
    },
    composer: {
      title: 'Adicionar ou Sincronizar Escritos',
      subtitleBeforeFile: 'Escreva localmente no navegador e exporte',
      subtitleAfterFile: 'para publicar no GitHub Pages.',
      closeAriaLabel: 'Fechar editor',
      tabWrite: 'Escrever ou Curar Post',
      tabSubstack: 'Sincronizar RSS Substack',
      sourceTypeLabel: 'Tipo de Fonte',
      sourceNative: 'Ensaio em Markdown',
      sourceLinkedin: 'Post do LinkedIn',
      sourceSubstack: 'Post do Substack',
      publishedDateLabel: 'Data de Publicação',
      titleLabel: 'Título',
      titlePlaceholder: 'ex.: Lições ao escalar Data Marts no Oracle Autonomous',
      excerptLabel: 'Resumo Curto',
      excerptPlaceholder: 'Um resumo de 1 a 2 frases exibido na lista de artigos.',
      languageLabel: 'Idioma',
      tagsLabel: 'Tags (separadas por vírgula)',
      tagsPlaceholder: 'Engenharia de Dados, Python, Cibersegurança',
      externalUrlLabel: 'URL do Post (obrigatória)',
      sourceLabelField: 'Rótulo da Publicação / Fonte',
      markdownBodyLabel: 'Texto em Markdown',
      markdownPlaceholder: '## Principais Pontos\n\nEscreva seu artigo em Markdown...',
      markdownEmptyPreview: '*Nada escrito ainda.*',
      editMarkdown: 'Editar Markdown',
      previewMarkdown: 'Visualizar',
      exportJson: 'Exportar JSON',
      draftCountLabel: (n) => `(${n} rascunhos)`,
      saveDraftButton: 'Salvar Rascunho Local',
      validationTitleExcerpt: 'Título e resumo são obrigatórios.',
      validationUrlRequired: 'Informe a URL pública para posts do LinkedIn ou Substack.',
      validationUrlScheme: 'A URL externa deve começar com https:// ou http://.',
      rssIntroBefore: 'O Substack oferece um feed RSS público em',
      rssIntroAfter:
        'Tente importar diretamente aqui ou execute o script local / no GitHub Actions para evitar bloqueios de CORS.',
      rssUrlLabel: 'URL do Feed RSS do Substack',
      rssFetching: 'Buscando RSS…',
      rssImportButton: 'Tentar Importar RSS Direto',
      rssSyncHeading: 'Comando Recomendado para GitHub Pages',
      rssSyncNoteBefore: 'Este comando busca seus posts do Substack e atualiza diretamente',
      rssSyncNoteAfter: 'garantindo carregamento instantâneo sem erros de CORS.',
    },
    feedback: {
      pdfExported: 'Currículo em PDF exportado com a seleção atual.',
      usResumeExported: 'US Resume (Letter, padrão ATS) exportado com a seleção atual.',
      printBlockedFallback:
        'A impressão do navegador é bloqueada nesta prévia incorporada. Baixamos um PDF pronto para impressão.',
      translatedSuccess: (fetched, cached) =>
        `${fetched} novos campos traduzidos${cached > 0 ? ` (${cached} em cache)` : ''}.`,
      gitLoaded: (label) => `Currículo carregado de ${label}.`,
      datasetExported: (fmt) => `Arquivo canônico ${fmt.toUpperCase()} baixado.`,
      draftSaved: 'Rascunho salvo localmente. Exporte articles-data.json para publicar no GitHub.',
      draftRemoved: 'Rascunho local removido.',
      rssImported: (count) => `${count} posts importados do RSS do Substack.`,
      rssCorsFallback: (cmd) =>
        `O CORS do navegador bloqueou a leitura direta do Substack. Execute "${cmd}" localmente ou via GitHub Actions para atualizar public/articles-data.json.`,
      articlesExported: 'Arquivo articles-data.json atualizado baixado.',
    },
  },
  es: {
    nav: {
      home: 'Inicio',
      articles: 'Artículos',
      curriculum: 'Currículum',
      contact: 'Contacto',
      overview: 'Resumen',
      experience: 'Experiencia',
      education: 'Educación',
      credentials: 'Credenciales',
      publications: 'Publicaciones',
      exportPdf: 'Exportar PDF',
    },
    sections: {
      summary: 'Resumen Ejecutivo',
      experience: 'Experiencia Profesional',
      education: 'Formación Académica',
      skills: 'Habilidades Técnicas',
      certifications: 'Licencias y Certificaciones',
      projects: 'Proyectos Destacados',
      publications: 'Publicaciones e Investigación',
      languages: 'Idiomas',
      testScores: 'Acreditaciones de Idioma',
    },
    contacts: {
      email: 'Correo',
      phone: 'Teléfono',
      location: 'Ubicación',
      linkedin: 'LinkedIn',
      github: 'GitHub',
      scholar: 'Google Scholar',
      lattes: 'Lattes CV',
    },
    curator: {
      title: 'Curador de Currículum',
      openFilters: 'Filtrar y Curar',
      closeFilters: 'Cerrar',
      modeLabel: 'Vista del Documento',
      modePreview: 'Vista Previa',
      modeCurate: 'Elegir Entradas',
      modeHint: 'Marca o desmarca entradas individuales directamente en el documento.',
      languageLabel: 'Idioma y Traducción',
      translateMissing: (n) => `Traducir ${n} campos desde inglés (API gratis)`,
      translatingProgress: (done, total) => `Traduciendo ${done} de ${total}…`,
      allTranslated: 'Todas las entradas están disponibles en este idioma.',
      areasLabel: 'Grandes Áreas de Trabajo',
      allAreas: 'Todas las Áreas',
      clearOverrides: (n) => `Restablecer ${n} cambios manuales`,
      pdfStyleLabel: 'Plantilla de PDF',
      styleExecutive: 'Ejecutivo',
      styleAts: 'ATS A4',
      styleUsLetter: 'US Letter',
      exportUsResume: 'Exportar US Resume (Letter)',
      usResumeLengthLabel: (pages) =>
        `Estimado: ~${pages} ${pages === 1 ? 'página' : 'páginas'} US Letter`,
      usResumeHintTarget: 'Cumple el estándar estadounidense recomendado de 1 a 2 páginas.',
      usResumeHintTrim:
        'El currículum estadounidense funciona mejor en 1 o 2 páginas. Recorta elementos en el modo Elegir Entradas.',
      trimInCurateMode: 'Recortar en Elegir Entradas',
      printFallback: 'Imprimir',
      privacyLabel: 'Datos de Contacto en Vista y PDF',
      gitSourceLabel: 'Repositorio Git Público',
      gitPlaceholder: 'usuario/repo@rama:ruta/cv.json o URL GitHub',
      loadGit: 'Cargar',
      loadingGit: 'Cargando…',
      resetDefault: 'Usar Predeterminado',
      exportDataLabel: 'Exportar Fuente Canónica',
      downloadJson: 'JSON',
      downloadYaml: 'YAML',
      activeSourcePrefix: 'Fuente',
      includedSummary: (inc, tot) => `${inc} / ${tot} entradas seleccionadas`,
    },
    sheet: {
      focusPrefix: 'Enfoque Curado',
      manualOverrideTag: 'Selección manual',
      sectionVisible: 'Incluida',
      sectionHidden: 'Oculta',
      readExternal: 'Ver referencia',
      credentialPrefix: 'ID Credencial',
      emptyTitle: 'No hay entradas para esta selección',
      emptyDescription:
        'Selecciona otra gran área de trabajo o activa Elegir Entradas para incluir elementos individuales.',
      resetFilters: 'Mostrar Todas las Entradas',
      footerNote: 'Generado desde la fuente canónica en Git',
    },
    home: {
      kicker: 'Ingeniería de Datos · Ciberseguridad · Investigación',
      exploreCv: 'Explorar Currículum',
      readArticles: 'Leer Artículos',
      metricsAriaLabel: 'Resumen de trayectoria',
      metrics: {
        roles: 'Roles Profesionales',
        areas: 'Disciplinas',
        certs: 'Certificaciones',
        pubs: 'Publicaciones',
      },
      areasHeading: 'Áreas Principales de Trabajo',
      areasLead:
        'Selecciona cualquier disciplina para abrir el Currículum filtrado por experiencia, certificaciones y proyectos.',
      filterAreaCta: 'Ver currículum filtrado',
      projectsHeading: 'Proyectos Destacados',
      projectsLead:
        'Sistemas de producción en plataformas de datos, seguridad e investigación aplicada.',
      writingHeading: 'Publicaciones y Artículos Recientes',
      writingLead:
        'Ensayos propios, Substack, publicaciones seleccionadas de LinkedIn e investigación revisada por pares.',
      allWritingCta: 'Ver todos los artículos',
      readEssay: 'Leer ensayo',
      openExternal: 'Abrir fuente',
      minRead: (m) => `${m} min de lectura`,
    },
    contactPage: {
      title: 'Contacto y Perfiles Públicos',
      lead: 'Conecta en LinkedIn, revisa código en GitHub, consulta publicaciones en Google Scholar y Lattes o exporta un currículum a medida.',
      profilesHeading: 'Canales Verificados',
      privacyNote:
        'El teléfono y correo directos están omitidos del repositorio público. Agrégalos en profile.contact cuando quieras publicarlos.',
      backToCv: 'Abrir Estudio de Currículum',
      emailLabel: 'Correo',
      channelDescriptions: {
        linkedin: 'Red profesional, trayectoria y publicaciones',
        github: 'Repositorios open-source y proyectos técnicos',
        scholar: 'Publicaciones revisadas por pares y citas',
        lattes: 'Registro académico oficial (CNPq)',
      },
    },
    articles: {
      title: 'Artículos, Ensayos y Publicaciones',
      lead: 'Ensayos en Markdown junto con Substack, publicaciones seleccionadas de LinkedIn e investigación revisada por pares.',
      addPost: 'Añadir o Sincronizar',
      exportJson: 'Exportar JSON',
      searchPlaceholder: 'Buscar por título, tema o fuente…',
      filterAriaLabel: 'Filtrar artículos por fuente',
      tabs: {
        all: 'Todos',
        native: 'Ensayos',
        substack: 'Substack',
        linkedin: 'LinkedIn',
        academic: 'Investigación',
      },
      sourceLabels: {
        native: 'Ensayo',
        substack: 'Substack',
        linkedin: 'LinkedIn',
        academic: 'Investigación',
      },
      backToList: 'Volver a todos los artículos',
      readEssay: 'Leer ensayo',
      openExternal: 'Abrir fuente',
      removeDraft: 'Eliminar borrador',
      localDraftTag: 'Borrador local',
      topicsPrefix: 'Temas:',
      minRead: (m) => `${m} min de lectura`,
      emptyTitle: 'No se encontraron entradas',
      emptyDesc:
        'Limpia la búsqueda o cambia de pestaña. Puedes añadir publicaciones de LinkedIn o conectar Substack.',
      clearFilter: 'Mostrar todos',
    },
    composer: {
      title: 'Añadir o Sincronizar Escritos',
      subtitleBeforeFile: 'Redacta localmente en tu navegador y exporta',
      subtitleAfterFile: 'para publicar en GitHub Pages.',
      closeAriaLabel: 'Cerrar editor',
      tabWrite: 'Escribir o Curar Post',
      tabSubstack: 'Sincronizar RSS Substack',
      sourceTypeLabel: 'Tipo de Fuente',
      sourceNative: 'Ensayo en Markdown',
      sourceLinkedin: 'Publicación de LinkedIn',
      sourceSubstack: 'Publicación de Substack',
      publishedDateLabel: 'Fecha de Publicación',
      titleLabel: 'Título',
      titlePlaceholder: 'ej.: Lecciones escalando Data Marts en Oracle Autonomous',
      excerptLabel: 'Extracto Corto',
      excerptPlaceholder: 'Resumen conciso de 1–2 frases para la lista de artículos.',
      languageLabel: 'Idioma',
      tagsLabel: 'Etiquetas (separadas por coma)',
      tagsPlaceholder: 'Ingeniería de Datos, Python, Ciberseguridad',
      externalUrlLabel: 'URL del Post (obligatoria)',
      sourceLabelField: 'Publicación / Fuente',
      markdownBodyLabel: 'Cuerpo Markdown',
      markdownPlaceholder: '## Ideas Clave\n\nEscribe tu artículo en Markdown...',
      markdownEmptyPreview: '*Nada escrito aún.*',
      editMarkdown: 'Editar Markdown',
      previewMarkdown: 'Vista previa',
      exportJson: 'Exportar JSON',
      draftCountLabel: (n) => `(${n} borradores)`,
      saveDraftButton: 'Guardar Borrador Local',
      validationTitleExcerpt: 'El título y el extracto son obligatorios.',
      validationUrlRequired: 'Incluye la URL pública para entradas de LinkedIn o Substack.',
      validationUrlScheme: 'La URL externa debe empezar con https:// o http://.',
      rssIntroBefore: 'Substack expone un feed RSS público en',
      rssIntroAfter:
        'Intenta importar aquí o ejecuta el script en local / GitHub Actions para evitar restricciones CORS.',
      rssUrlLabel: 'URL del Feed RSS de Substack',
      rssFetching: 'Obteniendo RSS…',
      rssImportButton: 'Intentar Importar RSS Directo',
      rssSyncHeading: 'Comando Recomendado para GitHub Pages',
      rssSyncNoteBefore: 'Esto descarga tus posts de Substack y los fusiona en',
      rssSyncNoteAfter: 'para que tu sitio cargue al instante sin errores CORS.',
    },
    feedback: {
      pdfExported: 'Currículum PDF exportado con tu selección activa.',
      usResumeExported: 'US Resume (Letter, formato ATS) descargado con tu selección activa.',
      printBlockedFallback:
        'La impresión del navegador está bloqueada en esta vista previa integrada. Se descargó un PDF listo para imprimir.',
      translatedSuccess: (fetched, cached) =>
        `${fetched} campos traducidos${cached > 0 ? ` (${cached} desde caché)` : ''}.`,
      gitLoaded: (label) => `Currículum cargado desde ${label}.`,
      datasetExported: (fmt) => `Archivo canónico ${fmt.toUpperCase()} descargado.`,
      draftSaved: 'Borrador guardado localmente. Exporta articles-data.json para publicar en GitHub.',
      draftRemoved: 'Borrador local eliminado.',
      rssImported: (count) => `Se importaron ${count} entradas desde Substack RSS.`,
      rssCorsFallback: (cmd) =>
        `El navegador bloqueó Substack por CORS. Ejecuta "${cmd}" localmente o en GitHub Actions para actualizar public/articles-data.json.`,
      articlesExported: 'Archivo articles-data.json actualizado descargado.',
    },
  },
  fr: {
    nav: {
      home: 'Accueil',
      articles: 'Articles',
      curriculum: 'Curriculum',
      contact: 'Contact',
      overview: 'Profil',
      experience: 'Expérience',
      education: 'Formation',
      credentials: 'Certifications',
      publications: 'Publications',
      exportPdf: 'Exporter PDF',
    },
    sections: {
      summary: 'Synthèse Exécutive',
      experience: 'Expérience Professionnelle',
      education: 'Formation Académique',
      skills: 'Compétences Techniques',
      certifications: 'Licences et Certifications',
      projects: 'Projets Sélectionnés',
      publications: 'Publications et Recherche',
      languages: 'Langues',
      testScores: 'Certifications Linguistiques',
    },
    contacts: {
      email: 'E-mail',
      phone: 'Téléphone',
      location: 'Localisation',
      linkedin: 'LinkedIn',
      github: 'GitHub',
      scholar: 'Google Scholar',
      lattes: 'CV Lattes',
    },
    curator: {
      title: 'Éditeur de Sélection',
      openFilters: 'Filtrer et Choisir',
      closeFilters: 'Fermer',
      modeLabel: 'Affichage du Document',
      modePreview: 'Aperçu',
      modeCurate: 'Choisir les Entrées',
      modeHint: 'Cochez ou décochez des entrées individuellement sur le document.',
      languageLabel: 'Langue et Traduction',
      translateMissing: (n) => `Traduire ${n} champs de l'anglais (API gratuite)`,
      translatingProgress: (done, total) => `Traduction ${done} sur ${total}…`,
      allTranslated: 'Toutes les entrées sont disponibles dans cette langue.',
      areasLabel: 'Grands Domaines d’Activité',
      allAreas: 'Tous les Domaines',
      clearOverrides: (n) => `Réinitialiser ${n} choix manuels`,
      pdfStyleLabel: 'Modèle d’Export PDF',
      styleExecutive: 'Exécutif',
      styleAts: 'ATS A4',
      styleUsLetter: 'US Letter',
      exportUsResume: 'Exporter US Resume (Letter)',
      usResumeLengthLabel: (pages) =>
        `Estimation : ~${pages} ${pages === 1 ? 'page' : 'pages'} US Letter`,
      usResumeHintTarget: 'Conforme au standard américain recommandé de 1 à 2 pages.',
      usResumeHintTrim:
        'Un CV américain est idéal sur 1 à 2 pages. Réduisez les entrées via le mode Choisir les Entrées.',
      trimInCurateMode: 'Réduire dans Choisir les Entrées',
      printFallback: 'Imprimer',
      privacyLabel: 'Coordonnées Visibles & PDF',
      gitSourceLabel: 'Dépôt Git Public',
      gitPlaceholder: 'auteur/depot@branche:chemin/cv.json ou URL GitHub',
      loadGit: 'Charger',
      loadingGit: 'Chargement…',
      resetDefault: 'Source par Défaut',
      exportDataLabel: 'Exporter la Source Canonique',
      downloadJson: 'JSON',
      downloadYaml: 'YAML',
      activeSourcePrefix: 'Source',
      includedSummary: (inc, tot) => `${inc} / ${tot} entrées incluses`,
    },
    sheet: {
      focusPrefix: 'Axe Sélectionné',
      manualOverrideTag: 'Choix manuel',
      sectionVisible: 'Incluse',
      sectionHidden: 'Masquée',
      readExternal: 'Voir la référence',
      credentialPrefix: 'Identifiant',
      emptyTitle: 'Aucune entrée ne correspond à cette sélection',
      emptyDescription:
        'Sélectionnez un autre domaine ou activez le mode Choisir les Entrées pour sélectionner manuellement.',
      resetFilters: 'Afficher Toutes les Entrées',
      footerNote: 'Généré depuis la source Git canonique',
    },
    home: {
      kicker: 'Ingénierie des Données · Cybersécurité · Recherche',
      exploreCv: 'Explorer le CV',
      readArticles: 'Lire les Articles',
      metricsAriaLabel: 'Indicateurs de carrière',
      metrics: {
        roles: 'Postes Occupés',
        areas: 'Domaines Clés',
        certs: 'Certifications',
        pubs: 'Publications',
      },
      areasHeading: 'Domaines d’Expertise',
      areasLead:
        'Sélectionnez un domaine pour ouvrir le Curriculum filtré selon les expériences, certifications et projets correspondants.',
      filterAreaCta: 'Voir le CV filtré',
      projectsHeading: 'Projets Sélectionnés',
      projectsLead:
        'Systèmes de production couvrant les plateformes de données, la sécurité et la recherche appliquée.',
      writingHeading: 'Articles et Recherches Récents',
      writingLead:
        'Essais originaux, Substack, publications LinkedIn choisies et travaux scientifiques.',
      allWritingCta: 'Voir tous les articles',
      readEssay: 'Lire l’essai',
      openExternal: 'Ouvrir la source',
      minRead: (m) => `${m} min de lecture`,
    },
    contactPage: {
      title: 'Contact et Profils Publics',
      lead: 'Échangez via LinkedIn, parcourez GitHub, consultez Google Scholar et Lattes ou générez un CV personnalisé.',
      profilesHeading: 'Canaux Vérifiés',
      privacyNote:
        'Le téléphone et l’e-mail directs sont omis du dépôt public. Ajoutez-les dans profile.contact lorsque vous souhaitez les publier.',
      backToCv: 'Ouvrir le Studio CV',
      emailLabel: 'E-mail',
      channelDescriptions: {
        linkedin: 'Réseau professionnel, parcours et publications',
        github: 'Dépôts open-source et projets techniques',
        scholar: 'Travaux scientifiques et citations',
        lattes: 'Dossier académique officiel (CNPq)',
      },
    },
    articles: {
      title: 'Articles, Essais et Publications',
      lead: 'Essais techniques en Markdown réunis avec Substack, publications LinkedIn choisies et travaux scientifiques.',
      addPost: 'Ajouter ou Synchroniser',
      exportJson: 'Exporter JSON',
      searchPlaceholder: 'Rechercher par titre, sujet ou source…',
      filterAriaLabel: 'Filtrer les articles par source',
      tabs: {
        all: 'Tous',
        native: 'Essais',
        substack: 'Substack',
        linkedin: 'LinkedIn',
        academic: 'Recherche',
      },
      sourceLabels: {
        native: 'Essai',
        substack: 'Substack',
        linkedin: 'LinkedIn',
        academic: 'Recherche',
      },
      backToList: 'Retour aux articles',
      readEssay: 'Lire l’essai',
      openExternal: 'Ouvrir la source',
      removeDraft: 'Supprimer le brouillon',
      localDraftTag: 'Brouillon local',
      topicsPrefix: 'Sujets :',
      minRead: (m) => `${m} min de lecture`,
      emptyTitle: 'Aucun article correspondant',
      emptyDesc:
        'Effacez la recherche ou changez de source. Vous pouvez ajouter un post LinkedIn ou importer un flux Substack.',
      clearFilter: 'Tout afficher',
    },
    composer: {
      title: 'Ajouter ou Synchroniser',
      subtitleBeforeFile: 'Rédigez localement puis exportez',
      subtitleAfterFile: 'pour publier sur GitHub Pages.',
      closeAriaLabel: 'Fermer l’éditeur',
      tabWrite: 'Écrire ou Sélectionner',
      tabSubstack: 'Sync RSS Substack',
      sourceTypeLabel: 'Type de Source',
      sourceNative: 'Essai Markdown',
      sourceLinkedin: 'Post LinkedIn',
      sourceSubstack: 'Post Substack',
      publishedDateLabel: 'Date de Publication',
      titleLabel: 'Titre',
      titlePlaceholder: 'ex. : Retour d’expérience sur Oracle Autonomous',
      excerptLabel: 'Extrait Court',
      excerptPlaceholder: 'Résumé de 1 à 2 phrases affiché dans la liste.',
      languageLabel: 'Langue',
      tagsLabel: 'Tags (séparés par virgule)',
      tagsPlaceholder: 'Data Engineering, Python, Cybersécurité',
      externalUrlLabel: 'URL du Post (requise)',
      sourceLabelField: 'Nom de la Source',
      markdownBodyLabel: 'Corps Markdown',
      markdownPlaceholder: '## Points Clés\n\nRédigez votre article en Markdown...',
      markdownEmptyPreview: '*Rien d’écrit pour l’instant.*',
      editMarkdown: 'Modifier Markdown',
      previewMarkdown: 'Aperçu',
      exportJson: 'Exporter JSON',
      draftCountLabel: (n) => `(${n} brouillons)`,
      saveDraftButton: 'Enregistrer Localement',
      validationTitleExcerpt: 'Le titre et l’extrait sont obligatoires.',
      validationUrlRequired: 'Ajoutez l’URL publique pour LinkedIn ou Substack.',
      validationUrlScheme: 'L’URL doit commencer par https:// ou http://.',
      rssIntroBefore: 'Substack propose un flux RSS public à',
      rssIntroAfter:
        'Importez directement ici ou lancez le script local / GitHub Actions pour éviter CORS.',
      rssUrlLabel: 'URL du Flux RSS Substack',
      rssFetching: 'Chargement RSS…',
      rssImportButton: 'Importer le Flux RSS',
      rssSyncHeading: 'Commande Recommandée pour GitHub Pages',
      rssSyncNoteBefore: 'Cette commande fusionne vos articles Substack dans',
      rssSyncNoteAfter: 'pour un chargement instantané sans erreurs CORS.',
    },
    feedback: {
      pdfExported: 'CV PDF téléchargé selon votre sélection active.',
      usResumeExported: 'US Resume (Letter, format ATS) téléchargé selon votre sélection active.',
      printBlockedFallback:
        'L’impression navigateur est bloquée dans cet aperçu intégré. Un PDF prêt à imprimer a été téléchargé.',
      translatedSuccess: (fetched, cached) =>
        `${fetched} nouveaux champs traduits${cached > 0 ? ` (${cached} en cache)` : ''}.`,
      gitLoaded: (label) => `CV chargé depuis ${label}.`,
      datasetExported: (fmt) => `Source canonique ${fmt.toUpperCase()} téléchargée.`,
      draftSaved: 'Brouillon local enregistré. Exportez articles-data.json pour publier sur GitHub.',
      draftRemoved: 'Brouillon local supprimé.',
      rssImported: (count) => `${count} articles importés depuis Substack RSS.`,
      rssCorsFallback: (cmd) =>
        `CORS a bloqué la lecture directe de Substack. Exécutez « ${cmd} » localement ou via GitHub Actions pour mettre à jour public/articles-data.json.`,
      articlesExported: 'Fichier articles-data.json mis à jour téléchargé.',
    },
  },
};
