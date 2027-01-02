import { defineConfig } from '@pandacss/dev';

import { globalStyles } from './lib/globalStyles';
import { smoothRadius } from './lib/superellipse';

export default defineConfig({
  include: ['./{core,pages,lib}/**/*.{ts,tsx}'],
  globalCss: globalStyles,
  utilities: { extend: { smoothRadius } },
  jsxFramework: 'react',
  jsxStyleProps: 'minimal',
  jsxMatchTag: [{ tag: /.+/ }],
  hash: { className: true, cssVar: false },
  preflight: false,
  outdir: 'styled-system',
});
