import { ArrowRight, ArrowUpRight, FileText } from 'lucide-react';
import heroEditorialImg from '../../assets/images/hero_editorial_studio_1797711753979.jpg';
import engineeringCoverImg from '../../assets/images/article_engineering_cover_1797711754210.jpg';
import cyberArchImg from '../../assets/images/pillar_cyber_architecture_1797711755152.jpg';
import { formatArticleDate, type ArticleRecord } from '../../domain/entities/Article';
import type { Curriculum } from '../../domain/entities/Curriculum';
import type { LocaleCode } from '../../domain/value-objects/LocaleCode';
import type { AppRoute } from '../hooks/useHashRoute';
import type { UiDictionary } from '../i18n/uiDictionary';

interface HomeViewProps {
  readonly curriculum: Curriculum;
  readonly articles: readonly ArticleRecord[];
  readonly locale: LocaleCode;
  readonly dictionary: UiDictionary;
  readonly onNavigate: (route: AppRoute) => void;
  readonly onSelectAreaForCurriculum: (areaId: string) => void;
}

export function HomeView({
  curriculum,
  articles,
  locale,
  dictionary,
  onNavigate,
  onSelectAreaForCurriculum,
}: HomeViewProps) {
  const copy = dictionary.home;
  const sourceLabels = dictionary.articles.sourceLabels;
  const { profile } = curriculum;
  const featuredArticles = articles.slice(0, 3);
  const highlightedProjects = curriculum.projects.slice(0, 4);
  const leadParagraph = profile.summaryParagraphs[0]?.resolve(locale) ?? '';

  return (
    <div className="space-y-20 pb-20 lg:space-y-24">
      {/* Split Editorial Hero */}
      <section className="grid items-stretch gap-10 pt-4 lg:grid-cols-12 lg:gap-12 lg:pt-8">
        <div className="flex flex-col justify-center lg:col-span-7">
          <div className="h-1 w-14 bg-[#B88A1E]" aria-hidden="true" />
          <p className="mt-5 text-xs font-semibold tracking-wide text-[#526075]">
            {copy.kicker}
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#162338] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
            {profile.fullName}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#475569] sm:text-lg">
            {leadParagraph}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'curriculum' })}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#162338] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#223554] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88A1E]"
            >
              <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{copy.exploreCv}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ page: 'articles' })}
              className="inline-flex cursor-pointer items-center gap-1.5 px-2 py-2 text-sm font-semibold text-[#162338] whitespace-nowrap underline-offset-8 transition-colors duration-150 hover:text-[#9A7114] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B88A1E]"
            >
              <span>{copy.readArticles}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-[#E2E5EB] bg-[#E8E4DB] lg:col-span-5">
          <img
            src={heroEditorialImg}
            alt="Minimalist architectural engineering study desk bathed in warm morning light"
            referrerPolicy="no-referrer"
            className="aspect-[4/3] h-full w-full object-cover lg:min-h-[380px]"
          />
        </div>
      </section>

      {/* Full-Width Real Career Metrics Strip */}
      <section
        aria-label={copy.metricsAriaLabel}
        className="grid grid-cols-2 gap-y-6 border-y border-[#E2E5EB] py-8 md:grid-cols-4"
      >
        <div className="pr-6 md:border-r md:border-[#E2E5EB]">
          <p className="font-display text-3xl font-bold tabular-nums text-[#162338]">
            {curriculum.experiences.length}
          </p>
          <p className="mt-1 text-xs font-medium text-[#526075]">{copy.metrics.roles}</p>
        </div>
        <div className="md:border-r md:border-[#E2E5EB] md:px-6">
          <p className="font-display text-3xl font-bold tabular-nums text-[#162338]">
            {curriculum.workAreas.length}
          </p>
          <p className="mt-1 text-xs font-medium text-[#526075]">{copy.metrics.areas}</p>
        </div>
        <div className="pr-6 md:border-r md:border-[#E2E5EB] md:px-6">
          <p className="font-display text-3xl font-bold tabular-nums text-[#162338]">
            {curriculum.certifications.length}
          </p>
          <p className="mt-1 text-xs font-medium text-[#526075]">{copy.metrics.certs}</p>
        </div>
        <div className="md:pl-6">
          <p className="font-display text-3xl font-bold tabular-nums text-[#162338]">
            {curriculum.publications.length}
          </p>
          <p className="mt-1 text-xs font-medium text-[#526075]">{copy.metrics.pubs}</p>
        </div>
      </section>

      {/* Core Areas of Work */}
      <section className="space-y-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2E5EB] pb-5 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#162338]">
              {copy.areasHeading}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#526075]">
              {copy.areasLead}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'curriculum' })}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#9A7114] whitespace-nowrap underline-offset-4 hover:underline"
          >
            <span>{copy.exploreCv}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {curriculum.workAreas.map((area, index) => (
            <button
              key={area.id}
              type="button"
              onClick={() => onSelectAreaForCurriculum(area.id)}
              className="group flex h-full cursor-pointer flex-col justify-between rounded-xl border border-[#E2E5EB] bg-white p-6 text-left transition-colors duration-150 hover:border-[#B88A1E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88A1E]"
            >
              <div>
                <p className="font-mono text-xs tabular-nums text-[#526075]">
                  {String(index + 1).padStart(2, '0')}.
                </p>
                <h3 className="mt-3 font-display text-xl font-bold text-[#162338] group-hover:text-[#9A7114]">
                  {area.name.resolve(locale)}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                  {area.summary.resolve(locale)}
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#162338] group-hover:text-[#9A7114]">
                <span>{copy.filterAreaCta}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Architectural Visual Divider & Selected Engineering Projects */}
      <section className="space-y-8">
        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-[#E2E5EB] bg-[#E8E4DB] lg:col-span-7">
            <img
              src={engineeringCoverImg}
              alt="Modernist concrete arches and glass facades symbolizing structured data systems"
              referrerPolicy="no-referrer"
              className="aspect-[16/9] h-full w-full object-cover"
            />
          </div>
          <div className="overflow-hidden rounded-xl border border-[#E2E5EB] bg-[#162338] lg:col-span-5">
            <img
              src={cyberArchImg}
              alt="Layered frosted glass louvers and dark navy steel fins evoking architectural precision"
              referrerPolicy="no-referrer"
              className="aspect-[4/3] h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="border-b border-[#E2E5EB] pb-4 pt-2">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#162338]">
            {copy.projectsHeading}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#526075]">
            {copy.projectsLead}
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {highlightedProjects.map((project) => (
            <div
              key={project.id}
              className="flex flex-col justify-between border-b border-[#E2E5EB] pb-6"
            >
              <div>
                <h3 className="font-display text-xl font-bold text-[#162338]">
                  {project.title.resolve(locale)}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#526075]">
                  {project.role.resolve(locale)}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  {project.description.resolve(locale)}
                </p>
              </div>
              {project.technologies.length > 0 && (
                <p className="mt-4 font-mono text-xs text-[#526075]">
                  {project.technologies.join(' · ')}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Latest Writing & Research */}
      <section className="space-y-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2E5EB] pb-5 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#162338]">
              {copy.writingHeading}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#526075]">
              {copy.writingLead}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'articles' })}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#9A7114] whitespace-nowrap underline-offset-4 hover:underline"
          >
            <span>{copy.allWritingCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="divide-y divide-[#E2E5EB] border-b border-[#E2E5EB]">
          {featuredArticles.map((article) => (
            <div
              key={article.id}
              className="flex flex-col justify-between gap-4 py-6 md:flex-row md:items-start"
            >
              <div className="max-w-3xl">
                <p className="text-xs text-[#526075]">
                  <span className="font-semibold text-[#162338]">
                    {sourceLabels[article.source]}
                  </span>
                  <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono tabular-nums">
                    {formatArticleDate(article.publishedAt, locale)}
                  </span>
                  <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
                    ·
                  </span>
                  <span className="tabular-nums">{copy.minRead(article.readMinutes)}</span>
                </p>
                <h3 className="mt-2 font-display text-xl font-bold text-[#162338]">
                  {article.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">{article.excerpt}</p>
              </div>

              <div className="shrink-0 pt-1">
                {article.bodyMarkdown ? (
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'articles', articleSlug: article.slug })}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#162338] whitespace-nowrap underline-offset-4 hover:text-[#9A7114] hover:underline"
                  >
                    <span>{copy.readEssay}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : article.externalUrl ? (
                  <a
                    href={article.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#162338] whitespace-nowrap underline-offset-4 hover:text-[#9A7114] hover:underline"
                  >
                    <span>{copy.openExternal}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'articles' })}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#162338] whitespace-nowrap underline-offset-4 hover:text-[#9A7114] hover:underline"
                  >
                    <span>{copy.allWritingCta}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
