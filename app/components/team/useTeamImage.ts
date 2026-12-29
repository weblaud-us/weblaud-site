import { useCallback, useState } from "react";

/** An SSR image can finish with an error before React attaches its event handlers. */
export function useTeamImage(url?: string) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const ref = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth === 0) setFailedUrl(url);
  }, [url]);
  return {
    failed: !!url && failedUrl === url,
    imageProps: { ref, onError: () => setFailedUrl(url) },
  };
}
