'use client';

import { useCallback } from 'react';
import { useFormatter, useLocale, useNow, useTranslations } from 'next-intl';

export function useRelativeTime() {
  const locale = useLocale();
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });
  const t = useTranslations('relativeTime');

  return useCallback((date: Date) => {
    if (!locale.startsWith('az')) return format.relativeTime(date, now);

    const elapsed = now.getTime() - date.getTime();
    if (elapsed < 60_000) return t('justNow');

    const minutes = Math.floor(elapsed / 60_000);
    if (minutes < 60) return t('minutes', { n: minutes });

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return t('hours', { n: hours });

    const days = Math.floor(hours / 24);
    if (days > 30) {
      return format.dateTime(date, { day: 'numeric', month: 'long', year: 'numeric' });
    }
    if (days < 7) return t('days', { n: days });

    return t('weeks', { n: Math.floor(days / 7) });
  }, [format, locale, now, t]);
}
