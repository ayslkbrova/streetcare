import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Heart, AlertCircle } from 'lucide-react';
import { LanguageSwitcher } from '@/components/language-switcher';

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const t = useTranslations('auth.sharedComponents.shell');
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      {/* Form side */}
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex w-fit items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Heart className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-serif text-lg font-bold tracking-tight text-foreground">
              StreetCare
            </span>
          </Link>
          <LanguageSwitcher />
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">{title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
            <div className="mt-8">{children}</div>
            <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>
          </div>
        </div>
      </div>

      {/* Image side (desktop only) */}
      <div className="relative hidden overflow-hidden lg:block">
        <Image
          src="/images/hero-animal.jpg"
          alt={t('heroImageAlt')}
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-12">
          <p className="max-w-md font-serif text-3xl font-bold leading-tight text-white text-balance">
            {t('heroTitle')}
          </p>
          <p className="mt-3 max-w-md text-white/80">
            {t('heroDescription')}
          </p>
        </div>
      </div>
    </div>
  );
}

export function FormError({ message }: { message: string }) {
  const t = useTranslations('errors.sharedComponents.auth');
  if (!message) return null;
  return (
    <div
      role="alert"
      aria-label={t('formError')}
      className="mb-5 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
