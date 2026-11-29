'use client';

import { useEffect, useState } from 'react';
import { useRouter, Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { Loader2 } from 'lucide-react';
import { authService } from '@/lib/api/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthShell, FormError } from '@/components/auth-shell';
import { translateApiError } from '@/lib/translate-api-error';

export default function LoginPage() {
  const router = useRouter();
  const t = useTranslations('auth.login');
  const te = useTranslations('errors');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (localStorage.getItem('account_blocked_notice') === '1') {
      localStorage.removeItem('account_blocked_notice');
      setError(te('accountBlocked'));
    }
  }, [te]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const response = await authService.login({ email, password });

    if (response.error) {
      setError(translateApiError(response.error, te));
      setLoading(false);
      return;
    }

    if (response.data) {
      router.push('/dashboard');
    }
  };

  return (
    <AuthShell
      title={t('title')}
      subtitle={t('subtitle')}
      footer={
        <>
          {t('noAccount')}{' '}
          <Link href="/register" className="font-medium text-primary hover:underline">
            {t('signUp')}
          </Link>
        </>
      }
    >
      <FormError message={error} />

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">{t('email')}</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('emailPlaceholder')}
            className="h-11"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">{t('password')}</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="h-11"
            required
          />
        </div>

        <Button type="submit" disabled={loading} className="h-11 w-full rounded-full text-base">
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {loading ? t('loading') : t('submit')}
        </Button>
      </form>
    </AuthShell>
  );
}
