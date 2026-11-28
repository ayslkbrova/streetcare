'use client';

import { useEffect, useState } from 'react';
import { Link, useRouter } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import {
  AlertCircle,
  AlertTriangle,
  FileText,
  Home as HomeIcon,
  MapPin,
  PlusCircle,
  Search,
  User,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { AddPostModal } from '@/components/add-post-modal';
import { ContentLanguageText } from '@/components/content-language';
import { postsService, PostResponse } from '@/lib/api/posts';
import { apiClient } from '@/lib/api-client';
import { translateApiError } from '@/lib/translate-api-error';
import { useFormatMoney } from '@/lib/format-money';

const quickActions = [
  { key: 'injured', href: '/dashboard/injured', icon: AlertTriangle, tone: 'bg-destructive/10 text-destructive' },
  { key: 'lostFound', href: '/dashboard/lost-found', icon: Search, tone: 'bg-accent/20 text-accent-foreground' },
  { key: 'map', href: '/dashboard/map', icon: MapPin, tone: 'bg-primary/10 text-primary' },
  { key: 'addShelter', href: '/dashboard/add-shelter', icon: HomeIcon, tone: 'bg-secondary text-secondary-foreground' },
];

export default function DashboardPage() {
  const router = useRouter();
  const t = useTranslations('dashboard');
  const enums = useTranslations('enums');
  const te = useTranslations('errors');
  const formatMoney = useFormatMoney();
  const [posts, setPosts] = useState<PostResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddPost, setShowAddPost] = useState(false);

  useEffect(() => {
    const loadPosts = async () => {
      if (!apiClient.getToken()) {
        router.push('/login');
        return;
      }

      const response = await postsService.getAllPosts();
      if (response.error) {
        setError(translateApiError(response.error, te));
      } else if (response.data) {
        setPosts([...response.data].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)));
      }
      setLoading(false);
    };

    loadPosts();
  }, [router]);

  return (
    <div className="flex flex-col gap-8">
      {/* Page header — the sidebar + top bar come from dashboard/layout.tsx */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground md:text-3xl">{t('title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('subtitle')}
          </p>
        </div>
        <Button className="rounded-full" onClick={() => setShowAddPost(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          {t('createPost')}
        </Button>
      </div>

      {/* Quick actions */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {quickActions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-shadow hover:shadow-md"
          >
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${action.tone}`}>
              <action.icon className="h-5 w-5" />
            </div>
            <span className="text-sm font-medium text-card-foreground">{t(`quick.${action.key}`)}</span>
          </Link>
        ))}
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Recent posts */}
      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-xl font-semibold text-foreground">{t('recentPosts')}</h2>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="border-border/60">
                <CardContent className="flex flex-col gap-3 p-6">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="mt-2 h-2 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <Card className="border-dashed border-border">
            <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <p className="font-medium text-foreground">{t('noPosts')}</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                {t('noPostsText')}
              </p>
              <Button className="mt-2 rounded-full" onClick={() => setShowAddPost(true)}>
                {t('createFirst')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => {
              const percent =
                post.fundingGoal && post.fundingGoal > 0
                  ? Math.min(100, Math.round(((post.amountRaised ?? 0) / post.fundingGoal) * 100))
                  : 0;
              const isActive = post.status === 'active';
              const status = enums(`status.${post.status}`);

              return (
                <Card
                  key={post.id}
                  className="border-border/60 shadow-sm transition-shadow hover:shadow-md"
                >
                  <CardContent className="flex h-full flex-col gap-4 p-6">
                    <div className="flex items-start justify-between gap-3">
                      <ContentLanguageText language={post.language}>
                        <h3 className="line-clamp-2 font-semibold text-card-foreground">{post.title}</h3>
                      </ContentLanguageText>
                      <Badge
                        variant={isActive ? 'default' : 'secondary'}
                        className="shrink-0 rounded-full text-xs"
                      >
                        {status}
                      </Badge>
                    </div>

                    <ContentLanguageText language={post.language} showBadge={false}>
                      <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                        {post.description}
                      </p>
                    </ContentLanguageText>

                    {post.location && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate" lang={post.language}>{post.location}</span>
                      </div>
                    )}

                    {post.fundingGoal ? (
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-semibold text-foreground">
                            {formatMoney(post.amountRaised ?? 0)}
                          </span>
                          <span className="text-muted-foreground">
                            {t('of')}{formatMoney(post.fundingGoal)}
                          </span>
                        </div>
                        <Progress value={percent} className="h-2" />
                      </div>
                    ) : null}

                    <div className="mt-auto flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
                      <User className="h-3.5 w-3.5" />
                      <span className="truncate">{post.userName}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <AddPostModal open={showAddPost} onOpenChange={setShowAddPost} />
    </div>
  );
}
