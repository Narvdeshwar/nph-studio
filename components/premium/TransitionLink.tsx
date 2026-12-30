'use client';

import Link, { LinkProps } from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

interface TransitionLinkProps extends LinkProps {
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function TransitionLink({
  href,
  children,
  className,
  onClick,
  ...props
}: TransitionLinkProps) {
  const router = useRouter();
  const pathname = usePathname();

  const targetUrl =
    typeof href === 'string'
      ? href
      : `${href.pathname || '/'}${href.query ? `?${new URLSearchParams(href.query as Record<string, string>).toString()}` : ''}`;

  const handlePrefetch = () => {
    router.prefetch(targetUrl);
  };

  const handleTransition = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Preserve standard browser behavior for new-tab / modifier clicks
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }

    e.preventDefault();
    if (onClick) onClick(e);

    const targetPath = targetUrl.split('?')[0].split('#')[0];
    if (pathname === targetPath) {
      return;
    }

    // Start prefetching immediately and show the curtain loader
    router.prefetch(targetUrl);
    window.dispatchEvent(
      new CustomEvent('route-change-start', { detail: { targetUrl } })
    );

    // Wait until the blades smoothly cover the viewport (~460ms), then navigate;
    // Curtain stays visible until the next page mounts and pathname updates.
    window.setTimeout(() => {
      router.push(targetUrl);
    }, 460);
  };

  return (
    <Link
      href={href}
      onMouseEnter={handlePrefetch}
      onFocus={handlePrefetch}
      onClick={handleTransition}
      className={className}
      {...props}
    >
      {children}
    </Link>
  );
}
