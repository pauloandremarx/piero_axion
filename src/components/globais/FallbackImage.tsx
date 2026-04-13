import { useEffect, useState } from 'react';
import { getProductPlaceholderUrl } from '@/utils/imageFallback';

interface FallbackImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackLabel?: string;
}

export default function FallbackImage({
  src,
  alt = '',
  fallbackLabel = 'Piero Axiom',
  ...props
}: FallbackImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src || getProductPlaceholderUrl(fallbackLabel));

  useEffect(() => {
    setCurrentSrc(src || getProductPlaceholderUrl(fallbackLabel));
  }, [fallbackLabel, src]);

  return (
    <img
      {...props}
      src={currentSrc}
      alt={alt}
      onError={() => {
        setCurrentSrc(getProductPlaceholderUrl(fallbackLabel));
      }}
    />
  );
}
