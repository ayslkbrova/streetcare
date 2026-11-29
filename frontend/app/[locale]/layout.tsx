import type { Metadata } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { Manrope, Montserrat, Geist_Mono } from 'next/font/google';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { Toaster } from '@/components/ui/toaster';
import '../globals.css';

const manrope = Manrope({
  variable: '--font-dm-sans',
  subsets: ['latin', 'latin-ext', 'cyrillic'],
});

const montserrat = Montserrat({
  variable: '--font-space-grotesk',
  subsets: ['latin', 'latin-ext', 'cyrillic'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const t = await getTranslations({ locale, namespace: 'common' });
  return {
    title: t('metadataTitle'),
    description: t('metadataDescription'),
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((language) => [language, `/${language}`]),
      ),
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const messages = await getMessages();
  const timeZone = 'Asia/Baku';
  const now = new Date();

  return (
    <html lang={locale} className="bg-background">
      <body
        className={`${manrope.variable} ${montserrat.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <NextIntlClientProvider messages={messages} timeZone={timeZone} now={now}>
          {children}
          <Toaster />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
