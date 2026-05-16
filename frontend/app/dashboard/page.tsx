'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { postsService, PostResponse } from '@/lib/api/posts';
import { authService } from '@/lib/api/auth';
import { apiClient } from '@/lib/api-client';

export default function DashboardPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<PostResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadPosts = async () => {
      // Check if user is authenticated
      const token = apiClient.getToken();
      if (!token) {
        router.push('/login');
        return;
      }

      const response = await postsService.getAllPosts();
      if (response.error) {
        setError(response.error);
      } else if (response.data) {
        setPosts(response.data);
        console.log('[v0] Loaded posts:', response.data);
      }
      setLoading(false);
    };

    loadPosts();
  }, [router]);

  const handleLogout = async () => {
    await authService.logout();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-6 flex justify-between items-center">
          <h1 className="text-3xl font-bold">StreetCare Dashboard</h1>
          <Button
            onClick={handleLogout}
            variant="outline"
          >
            Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Recent Posts</h2>
          
          {posts.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No posts yet. Create one to get started!</p>
              <Button className="mt-4">Create Post</Button>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <Card key={post.id} className="p-6">
                  <h3 className="font-bold text-lg mb-2">{post.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {post.description}
                  </p>
                  {post.location && (
                    <p className="text-sm mb-2">
                      <strong>Location:</strong> {post.location}
                    </p>
                  )}
                  {post.fundingGoal && (
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span>Funding Progress</span>
                        <span>
                          ${post.amountRaised} / ${post.fundingGoal}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full"
                          style={{
                            width: `${(post.amountRaised / post.fundingGoal) * 100}%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-sm text-muted-foreground">
                    <span>By {post.userName}</span>
                    <span className={`px-2 py-1 rounded text-xs ${
                      post.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {post.status}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-6">Quick Actions</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Button variant="outline" className="h-20 flex flex-col gap-2">
              <span>Create Post</span>
              <span className="text-2xl">📝</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col gap-2">
              <span>Report Injured Animal</span>
              <span className="text-2xl">🆘</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col gap-2">
              <span>Lost/Found</span>
              <span className="text-2xl">🔍</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col gap-2">
              <span>View Shelters</span>
              <span className="text-2xl">🏠</span>
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}
