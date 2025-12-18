import { useRouter } from 'next/router';

export function usePath() {
  const router = useRouter();
  const pathname = router.pathname;
  const domainSubpath = process.env.NEXT_PUBLIC_SUBPATH || '';
  if (domainSubpath && pathname.includes(domainSubpath)) {
    return pathname.replace(domainSubpath, '');
  }
  return pathname;
}
