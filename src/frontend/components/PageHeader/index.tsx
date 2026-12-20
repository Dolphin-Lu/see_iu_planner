import Link from 'next/link';

interface PageHeaderProps {
  title: string;
}

export function PageHeader({ title }: PageHeaderProps) {
  return (
    <header className="bg-primary text-on-primary shadow-pop sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-2">
        <h1 className="text-base sm:text-lg font-bold tracking-tight truncate">{title}</h1>
        <Link
          href="/"
          className="h-10 px-3 inline-flex items-center text-xs font-semibold rounded-button border border-on-primary/30 hover:bg-on-primary/10 transition"
        >
          Về bảng điều khiển
        </Link>
      </div>
    </header>
  );
}
