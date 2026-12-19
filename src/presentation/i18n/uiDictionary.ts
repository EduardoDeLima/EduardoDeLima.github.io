import type { LocaleCode } from '../../domain/value-objects/LocaleCode';
import type { ContactFieldKey, SectionKey } from '../../domain/value-objects/SelectionSpec';

export interface UiDictionary {
  readonly nav: {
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
  readonly feedback: {
    readonly pdfExported: string;
    readonly usResumeExported: string;
    readonly printBlockedFallback: string;
    readonly translatedSuccess: (fetched: number, cached: number) => string;
    readonly gitLoaded: (label: string) => string;
    readonly datasetExported: (format: string) => string;
  };
}

export const UI_DICTIONARY: Record<LocaleCode, UiDictionary> = {
  en: {
    nav: {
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
    feedback: {
      pdfExported: 'PDF resume downloaded with your active selection.',
      usResumeExported: 'US Resume (Letter, ATS format) downloaded with your active selection.',
      printBlockedFallback:
        'Browser print is blocked in this embedded preview. Downloaded a print-ready PDF instead.',
      translatedSuccess: (fetched, cached) =>
        `Translated ${fetched} new fields${cached > 0 ? ` (${cached} from cache)` : ''}.`,
      gitLoaded: (label) => `Loaded curriculum from ${label}.`,
      datasetExported: (fmt) => `Canonical ${fmt.toUpperCase()} dataset downloaded.`,
    },
  },
  'pt-BR': {
    nav: {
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
    feedback: {
      pdfExported: 'Currículo em PDF exportado com a seleção atual.',
      usResumeExported: 'US Resume (Letter, padrão ATS) exportado com a seleção atual.',
      printBlockedFallback:
        'A impressão do navegador é bloqueada nesta prévia incorporada. Baixamos um PDF pronto para impressão.',
      translatedSuccess: (fetched, cached) =>
        `${fetched} novos campos traduzidos${cached > 0 ? ` (${cached} em cache)` : ''}.`,
      gitLoaded: (label) => `Currículo carregado de ${label}.`,
      datasetExported: (fmt) => `Arquivo canônico ${fmt.toUpperCase()} baixado.`,
    },
  },
  es: {
    nav: {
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
    feedback: {
      pdfExported: 'Currículum PDF exportado con tu selección activa.',
      usResumeExported: 'US Resume (Letter, formato ATS) descargado con tu selección activa.',
      printBlockedFallback:
        'La impresión del navegador está bloqueada en esta vista previa integrada. Se descargó un PDF listo para imprimir.',
      translatedSuccess: (fetched, cached) =>
        `${fetched} campos traducidos${cached > 0 ? ` (${cached} desde caché)` : ''}.`,
      gitLoaded: (label) => `Currículum cargado desde ${label}.`,
      datasetExported: (fmt) => `Archivo canónico ${fmt.toUpperCase()} descargado.`,
    },
  },
  fr: {
    nav: {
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
    feedback: {
      pdfExported: 'CV PDF téléchargé selon votre sélection active.',
      usResumeExported: 'US Resume (Letter, format ATS) téléchargé selon votre sélection active.',
      printBlockedFallback:
        'L’impression navigateur est bloquée dans cet aperçu intégré. Un PDF prêt à imprimer a été téléchargé.',
      translatedSuccess: (fetched, cached) =>
        `${fetched} nouveaux champs traduits${cached > 0 ? ` (${cached} en cache)` : ''}.`,
      gitLoaded: (label) => `CV chargé depuis ${label}.`,
      datasetExported: (fmt) => `Source canonique ${fmt.toUpperCase()} téléchargée.`,
    },
  },
};
