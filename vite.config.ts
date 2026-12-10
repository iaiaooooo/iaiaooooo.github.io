import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { promisify } from 'node:util';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { pools } from './scripts/lib/palette.ts';

const run = promisify(execFile);

// Writes the palette pools into the boot script of index.html, and in dev rebuilds the images and the content when content/ changes.
function content(): Plugin {
  let last: ReturnType<typeof pools> | undefined;
  return {
    name: 'content',
    transformIndexHtml(html) {
      try {
        last = pools(JSON.parse(readFileSync('content/palettes.json', 'utf8')).palettes);
      } catch {} // half-edited file: keep the last good pools
      if (!last?.light.length || !last.dark.length) throw new Error('content/palettes.json needs palettes with pool: true, and some of them dark');
      return html.replace('__POOLS__', JSON.stringify(last));
    },
    configureServer(server) {
      const dir = resolve('content') + sep;
      let timer: NodeJS.Timeout;
      let busy = false;
      let again = false;
      const rebuild = async () => {
        if (busy) return void (again = true);
        busy = true;
        try {
          const env = { ...process.env, SITE_ENV: process.env.SITE_ENV ?? 'staging' }; // dev shows drafts
          for (const script of ['scripts/images.ts', 'scripts/join.ts']) await run(process.execPath, [script], { env });
        } catch (e) {
          const message = String((e as { stderr?: string }).stderr || e);
          server.config.logger.error(message);
          server.ws.send({ type: 'error', err: { message, stack: '' } });
        }
        busy = false;
        if (again) ((again = false), rebuild());
      };
      server.watcher.add(dir);
      server.watcher.on('all', (_event, file) => {
        if (!file.startsWith(dir)) return;
        clearTimeout(timer);
        timer = setTimeout(rebuild, 250);
      });
    },
  };
}

// `yarn export` only: from file:// Chrome refuses scripts, stylesheets and fonts loaded as files (CORS), so they all go inside index.html.
function inlineAll(): Plugin {
  const font = (f: string) => `url(data:font/woff2;base64,${readFileSync(`public/fonts/${f}`).toString('base64')})`;
  return {
    name: 'inline-all',
    enforce: 'post',
    generateBundle(_, bundle) {
      const html = bundle['index.html'];
      if (html?.type !== 'asset') return;
      let page = String(html.source).replace(/\s*<link rel="preload"[^>]*as="font"[^>]*>/g, '');
      for (const [name, file] of Object.entries(bundle)) {
        if (file.type === 'chunk' && file.isEntry) {
          const code = file.code.replaceAll('</script', '<\\/script');
          page = page.replace(/<script type="module"[^>]*><\/script>/, () => `<script type="module">${code}</script>`);
        } else if (file.type === 'asset' && name.endsWith('.css')) {
          const css = String(file.source).replace(/url\(\.\.\/fonts\/([^)]+)\)/g, (_, f: string) => font(f));
          page = page.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`);
        } else continue;
        delete bundle[name];
      }
      html.source = page;
    },
  };
}

export default defineConfig(({ mode }) => ({
  base: mode === 'export' ? './' : '/',
  plugins: [react(), tailwindcss(), content(), mode === 'export' && inlineAll()],
}));
