'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-6 flex justify-between items-center">
          <h1 className="text-3xl font-bold">StreetCare</h1>
          <div className="flex gap-4">
            <Link href="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/register">
              <Button>Sign Up</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        <section className="text-center mb-16">
          <h2 className="text-5xl font-bold mb-6">Help Animals in Need</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            StreetCare is a community-powered platform dedicated to helping injured, lost, and abandoned animals. 
            Join us in making a difference.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/register">
              <Button size="lg">Get Started</Button>
            </Link>
            <Button variant="outline" size="lg">Learn More</Button>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-3 mb-16">
          <Card className="p-8 text-center">
            <div className="text-5xl mb-4">🆘</div>
            <h3 className="text-xl font-bold mb-2">Report Injured Animals</h3>
            <p className="text-muted-foreground">
              Help injured animals by reporting them and connecting them with rescue services.
            </p>
          </Card>
          
          <Card className="p-8 text-center">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-xl font-bold mb-2">Lost & Found</h3>
            <p className="text-muted-foreground">
              Help find lost pets or report found animals in your area.
            </p>
          </Card>
          
          <Card className="p-8 text-center">
            <div className="text-5xl mb-4">🤝</div>
            <h3 className="text-xl font-bold mb-2">Community Support</h3>
            <p className="text-muted-foreground">
              Connect with shelters, volunteers, and animal lovers in your community.
            </p>
          </Card>
        </section>

        <section className="bg-muted p-12 rounded-lg text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Help?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join thousands of animal lovers making a real difference.
          </p>
          <Link href="/register">
            <Button size="lg">Create Your Account</Button>
          </Link>
        </section>
      </main>

      <footer className="border-t mt-16 py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2026 StreetCare. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
