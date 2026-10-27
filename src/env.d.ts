/// <reference types="vite/client" />
import 'react';

// Lets components pass CSS custom properties (--tilt, --ar…) in `style`.
declare module 'react' {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}
