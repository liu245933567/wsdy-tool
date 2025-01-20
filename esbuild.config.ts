import fs from 'node:fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as esbuild from 'esbuild';
import esbuildPluginPino from 'esbuild-plugin-pino';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * 打包结束后，根据 external 的配置，生成 新的 package.json
 */
const createExternalPackageJsonPlugin = (options: {
  external?: string[];
  outdir?: string;
}) => {
  return {
    name: 'external-package-json',
    setup(build) {
      build.onEnd((result) => {
        const { external, outdir } = options;
        if (!external || external.length === 0 || !outdir) {
          return;
        }
        for (const key in result.metafile?.inputs) {
          const inputItem = result.metafile?.inputs[key];

          if (!inputItem) {
            continue;
          }

          const { imports } = inputItem;

          const isExternalPath = imports.some((item) => {
            if (item.external) {
              return external.includes(item.path);
            }
          });

          if (!isExternalPath) {
            continue;
          }

          const packagePathSplit = key.split('/');
          const nodeModulesIndex = packagePathSplit.indexOf('node_modules');

          let packagePathEndIndex = nodeModulesIndex + 2;

          if (packagePathSplit[packagePathEndIndex]?.startsWith('@')) {
            packagePathEndIndex++;
          }

          const packagePath = packagePathSplit
            .slice(0, packagePathEndIndex)
            .join('/');

          const jsonInfo = fs.readFileSync(
            path.resolve(__dirname, packagePath, 'package.json'),
            'utf-8',
          );

          const jsonInfoObj = JSON.parse(jsonInfo);

          const dependencies: Record<string, string> = {};

          Object.entries(jsonInfoObj.dependencies ?? {}).forEach(
            ([dep, value]) => {
              if (external.includes(dep)) {
                dependencies[dep] = value as string;
              }
            },
          );

          const newPkg = {
            type: 'module',
            dependencies,
          };

          fs.writeFileSync(
            path.resolve(__dirname, `./${outdir}`, 'package.json'),
            JSON.stringify(newPkg, null, 2),
          );
        }
      });
    },
  } satisfies esbuild.Plugin;
};

/**
 * 将 client-web 的 build 结果 dist 目录 ，复制到 client-server 的 dist 目录下并命名为 static
 */
const copyStaticPlugin = ({ outdir }: { outdir?: string }) => {
  return {
    name: 'copy-static',
    setup(build) {
      build.onEnd(() => {
        const originDist = path.resolve(__dirname, './dist');
        const targetDist = path.join(outdir ?? 'dist-server', 'static');

        fs.cpSync(originDist, targetDist, { recursive: true });
      });
    },
  } satisfies esbuild.Plugin;
};

const buildOptions: esbuild.BuildOptions = {
  entryPoints: ['server/main.ts'],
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
  external: ['knex', 'mysql2'],
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  banner: {
    js: `import { fileURLToPath } from 'url';import { createRequire as topLevelCreateRequire } from 'module';import path from 'path';const require = topLevelCreateRequire(import.meta.url);const __filename = fileURLToPath(import.meta.url);const __dirname = path.dirname(__filename);`,
  },
};

const result = await esbuild.build({
  ...buildOptions,
  plugins: [
    // nodeExternalsPlugin(),
    esbuildPluginPino({
      transports: ['pino-pretty'],
    }),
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
