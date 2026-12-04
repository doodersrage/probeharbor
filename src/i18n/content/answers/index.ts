import { type Answer, answers, getAnswersRelatedTo } from "../../../lib/answers";
import { DEFAULT_LOCALE, type Locale } from "../../locales";
import { isEnglishOnlyPath } from "../../routes";
import { type DeepPartial, translateList } from "../../translate";
import { keyedOverlays } from "../collect";

/** Translation file shape: `{ [answerSlug]: { question, shortAnswer, sections: [...], ... } }`. */
export type AnswerOverlay = Record<string, DeepPartial<Answer>>;

const overlays = () => keyedOverlays<DeepPartial<Answer>>("answers");

/**
 * Answers in `locale`. Answers not yet translated (English-only paths) are
 * left out of other locales, so a Spanish page never lists an English title.
 */
export function getLocalizedAnswers(locale: Locale): Answer[] {
  const available =
    locale === DEFAULT_LOCALE ? answers : answers.filter((a) => !isEnglishOnlyPath(a.path));
  return translateList(locale, available, overlays(), (a) => a.slug);
}

export function getLocalizedAnswer(slug: string, locale: Locale): Answer | undefined {
  return getLocalizedAnswers(locale).find((a) => a.slug === slug);
}

export function getLocalizedAnswersRelatedTo(
  path: string,
  locale: Locale,
  fallbackSlugs: string[] = [],
  limit = 3,
): Answer[] {
  const slugs = getAnswersRelatedTo(path, fallbackSlugs, limit).map((a) => a.slug);
  return slugs.map((slug) => getLocalizedAnswer(slug, locale)).filter((a): a is Answer => !!a);
}
