import fs from 'node:fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type * as esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * 打包结束后，根据 external 的配置，生成 新的 package.json
 */
export const createExternalPackageJsonPlugin = (options: {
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
export const copyStaticPlugin = ({ outdir }: { outdir?: string }) => {
  return {
    name: 'copy-static',
    setup(build) {
      build.onEnd(() => {
        const originDist = path.resolve(__dirname, '../../../apps/web/dist');
        const targetDist = path.join(outdir ?? 'dist-server', 'static');

        fs.cpSync(originDist, targetDist, { recursive: true });
      });
    },
  } satisfies esbuild.Plugin;
};
