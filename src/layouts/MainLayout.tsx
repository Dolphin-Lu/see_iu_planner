import type { ReactNode } from 'react';
import { Footer } from '~/components/layout/Footer';
import { Header } from '~/components/layout/Header';
import type { HeaderProps } from '~/components/layout/Header';

interface MainLayoutProps {
  isHidden: boolean;
  headerProps: HeaderProps;
  children: ReactNode;
}

export function MainLayout({ isHidden, headerProps, children }: MainLayoutProps) {
  const hiddenClass = isHidden ? 'hidden ' : '';
  const mainClassName = `${hiddenClass}flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6`;
  return (
    <>
      <Header {...headerProps} isHidden={isHidden} />
      <main className={mainClassName}>{children}</main>
      <Footer isHidden={isHidden} />
    </>
  );
}
