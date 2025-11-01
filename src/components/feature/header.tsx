import { Route } from 'lucide-react';
import Link from 'next/link';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center max-w-7xl mx-auto px-4">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <Route className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg sm:inline-block">
            RoutePro
          </span>
        </Link>
      </div>
    </header>
  );
}
