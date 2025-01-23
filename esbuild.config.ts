import fs from 'node:fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// import esbuildPluginPino from 'esbuild-plugin-pino';

const buildOptions: esbuild.BuildOptions = {
  entryPoints: ['server/server.ts'],
  bundle: true,
  outdir: 'dist-server',
  format: 'esm',
  target: 'esnext',
  platform: 'node',
  minify: true,
  minifyIdentifiers: true,
  minifySyntax: true,
  legalComments: 'none',
  metafile: true,
  external: ['knex', 'mysql2', 'pino', 'better-sqlite3'],
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  banner: {
    js: `import { fileURLToPath } from 'url';import { createRequire as topLevelCreateRequire } from 'module';import path from 'path';const require = topLevelCreateRequire(import.meta.url);const __filename = fileURLToPath(import.meta.url);const __dirname = path.dirname(__filename);`,
  },
};

fs.rmSync('dist-server', { recursive: true, force: true });

const result = await esbuild.build({
  ...buildOptions,
  plugins: [
    // nodeExternalsPlugin(),
    // esbuildPluginPino({
    //   transports: ['pino-pretty'],
    // }),
    // createExternalPackageJsonPlugin(buildOptions),
    // copyStaticPlugin(buildOptions),
  ],
});

/** 计算大小 */
const computeSize = (bytes: number) => {
  if (bytes < 1024) {
    return `${bytes}B`;
  } else if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)}KB`;
  } else {
    return `${(bytes / 1024 / 1024).toFixed(2)}MB`;
  }
};

Object.entries(result.metafile?.outputs ?? {}).forEach(([key, value]) => {
  console.log(key, computeSize(value.bytes));
});

const newPkg = {
  type: 'module',
  dependencies: {
    'better-sqlite3': '^11.7.2',
    knex: '^3.1.0',
    mysql2: '^3.12.0',
    pino: '^9.6.0',
  },
};

fs.writeFileSync(
  path.resolve(__dirname, `./${buildOptions.outdir}`, 'package.json'),
  JSON.stringify(newPkg, null, 2),
);
