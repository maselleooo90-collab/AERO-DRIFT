import React from 'react';
import { proxyUrl, shoeAr, type ShoeModel } from '@/src/data/shoes';

interface FitShoeImageProps {
  shoe: ShoeModel;
  width: number;
  boxAr?: number;
  className?: string;
}

export function FitShoeImage({ shoe, width, boxAr, className = '' }: FitShoeImageProps) {
  const [x0, y0, x1, y1] = shoe.bbox;
  const bw = x1 - x0;
  const bh = y1 - y0;
  const ar = shoeAr(shoe);

  const containerStyle: React.CSSProperties =
    boxAr != null
      ? ar >= boxAr
        ? {
            position: 'absolute',
            width: '100%',
            height: `${(boxAr / ar) * 100}%`,
            left: '0%',
            top: `${100 - (boxAr / ar) * 100}%`,
          }
        : {
            position: 'absolute',
            height: '100%',
            width: `${(ar / boxAr) * 100}%`,
            left: `${(100 - (ar / boxAr) * 100) / 2}%`,
            top: '0%',
          }
      : {
          width: '100%',
          height: 0,
          paddingTop: `${100 / ar}%`,
        };

  return (
    <div className={`fit ${className}`} style={containerStyle}>
      <img
        src={proxyUrl(shoe.url, width)}
        alt={`${shoe.model} — ${shoe.name}`}
        referrerPolicy="no-referrer"
        decoding="async"
        style={{
          width: `${(100 / bw).toFixed(4)}%`,
          height: `${(100 / bh).toFixed(4)}%`,
          left: `${((-x0 / bw) * 100).toFixed(4)}%`,
          top: `${((-y0 / bh) * 100).toFixed(4)}%`,
        }}
      />
    </div>
  );
}
