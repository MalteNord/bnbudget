/* hooks/useNavigationPending.ts */
"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

export default function useNavigationPending() {
  const router        = useRouter();
  const pathname      = usePathname();
  const searchParams  = useSearchParams();

  const [pending, setPending] = useState(false);

  // 1 – kick off the spinner
  const push = (url: string) => {
    setPending(true);
    router.push(url);
  };

  // 2 – stop the spinner once the URL really changed
  useEffect(() => {
    if (pending) setPending(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams?.toString()]);

  return { push, pending };
}
