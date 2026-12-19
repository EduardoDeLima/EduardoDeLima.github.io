import { ArrowRight, ArrowUpRight, Mail, MapPin } from 'lucide-react';
import type { Curriculum } from '../../domain/entities/Curriculum';
import type { LocaleCode } from '../../domain/value-objects/LocaleCode';
import type { AppRoute } from '../hooks/useHashRoute';
import type { UiDictionary } from '../i18n/uiDictionary';

interface ContactViewProps {
  readonly curriculum: Curriculum;
  readonly locale: LocaleCode;
  readonly dictionary: UiDictionary;
  readonly onNavigate: (route: AppRoute) => void;
}

export function ContactView({
  curriculum,
  locale,
  dictionary,
  onNavigate,
}: ContactViewProps) {
  const copy = dictionary.contactPage;
  const { contact } = curriculum.profile;

  const links = [
    contact.linkedin && {
      label: dictionary.contacts.linkedin,
      detail: copy.channelDescriptions.linkedin,
      href: contact.linkedin,
    },
    contact.github && {
      label: dictionary.contacts.github,
      detail: copy.channelDescriptions.github,
      href: contact.github,
    },
    contact.scholar && {
      label: dictionary.contacts.scholar,
      detail: copy.channelDescriptions.scholar,
      href: contact.scholar,
    },
    contact.lattes && {
      label: dictionary.contacts.lattes,
      detail: copy.channelDescriptions.lattes,
      href: contact.lattes,
    },
  ].filter((item): item is { label: string; detail: string; href: string } => Boolean(item));

  return (
    <div className="mx-auto max-w-4xl space-y-12 py-8 pb-20">
      <header className="border-b border-[#E2E5EB] pb-8">
        <div className="h-1 w-14 bg-[#B88A1E]" aria-hidden="true" />
        <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-[#162338]">
          {copy.title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#475569]">{copy.lead}</p>
        <p className="mt-5 inline-flex items-center gap-2 text-sm text-[#526075]">
          <MapPin className="h-4 w-4 text-[#9A7114]" aria-hidden="true" />
          <span>{contact.location.resolve(locale)}</span>
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-xs font-semibold tracking-wide text-[#526075]">
          {copy.profilesHeading}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {contact.email && (
            <a
              href={`mailto:${contact.email}`}
              className="flex items-start justify-between gap-4 rounded-xl border border-[#E2E5EB] bg-white p-6 transition-colors hover:border-[#B88A1E]"
            >
              <div>
                <p className="font-display text-xl font-bold text-[#162338]">
                  {copy.emailLabel}
                </p>
                <p className="mt-1 font-mono text-xs text-[#526075]">{contact.email}</p>
              </div>
              <Mail className="h-4 w-4 shrink-0 text-[#9A7114]" aria-hidden="true" />
            </a>
          )}

          {links.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start justify-between gap-4 rounded-xl border border-[#E2E5EB] bg-white p-6 transition-colors hover:border-[#B88A1E]"
            >
              <div>
                <p className="font-display text-xl font-bold text-[#162338] group-hover:text-[#9A7114]">
                  {item.label}
                </p>
                <p className="mt-1 text-sm text-[#526075]">{item.detail}</p>
              </div>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-[#526075] transition-colors group-hover:text-[#9A7114]"
                aria-hidden="true"
              />
            </a>
          ))}
        </div>
      </section>

      <section className="flex flex-col justify-between gap-6 rounded-xl border border-[#E2E5EB] bg-white p-6 sm:flex-row sm:items-center">
        <p className="max-w-xl text-sm leading-relaxed text-[#526075]">
          {contact.email ? copy.lead : copy.privacyNote}
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'curriculum' })}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#162338] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#223554]"
        >
          <span>{copy.backToCv}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
