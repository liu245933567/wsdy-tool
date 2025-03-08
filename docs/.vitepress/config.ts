import path from 'path';
import type { DefaultTheme, HeadConfig } from 'vitepress';
import fs from 'fs-extra';
import { glob } from 'glob';
// @ts-expect-error no types available for markdown-it-custom-attrs
import mdItCustomAttrs from 'markdown-it-custom-attrs';
import { defineConfig } from 'vitepress';

import { version } from '../../package.json';

const head: HeadConfig[] = [
  ['link', { rel: 'icon', href: '/favicon.ico' }],
  ['link', { rel: 'icon', href: '/logo.png' }],
  ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: '/logo.png' }], // 全局控制图片放大样式
  [
    'meta',
    {
      name: 'viewport',
      content:
        'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no',
    },
  ],
  ['meta', { property: 'og:image', content: '/logo.png' }],
  ['meta', { name: 'referrer', content: 'no-referrer' }],
  [
    'link',
    {
      rel: 'stylesheet',
      href: 'https://cdn.jsdelivr.net/npm/@fancyapps/ui/dist/fancybox.css',
    }, //全局控制图片放大样式
  ],
  [
    'script',
    {
      src: 'https://cdn.jsdelivr.net/npm/@fancyapps/ui@4.0/dist/fancybox.umd.js',
    },
  ], //全局控制图片放大交互
];

// https://vitepress.dev/reference/site-config
export default defineConfig({
  lang: 'zh-Hans',
  title: '山有扶苏 WDT',
  head,
  outDir: path.resolve(__dirname, '../../dist-docs'),
  buildEnd: async (_siteConfig) => {
    const sourceDir = path.resolve(__dirname, `../../release/${version}`);
    const targetDir = path.resolve(
      __dirname,
      '../../dist-docs/app/releases/download/latest',
    );

    // 确保目标目录存在
    await fs.ensureDir(targetDir);

    // 获取源目录下的所有文件（不包含文件夹）
    const files = glob.sync('*', {
      cwd: sourceDir,
      nodir: true,
    });

    // 复制所有文件到目标目录
    for (const file of files) {
      const sourcePath = path.join(sourceDir, file);
      const targetPath = path.join(targetDir, file);
      await fs.copy(sourcePath, targetPath);
    }

    console.log('Files copied successfully to latest release directory');
  },
  transformPageData(pageData) {
    pageData.frontmatter.version = version;
    return pageData;
  },
  markdown: {
    config: (md) => {
      // use more markdown-it plugins!
      md.use(mdItCustomAttrs, 'image', {
        'data-fancybox': 'gallery',
      });
    }, 
  },
  description: '一款专注于维护游戏数据的工具',
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    nav: [
      {
        text: '指南',
        link: '/guide',
        activeMatch: '/guide/setting',
      },
      { text: '更新日志', link: '/changelog' },
    ],

    sidebar: {
      '/guide/': {
        base: '/guide/',
        items: sidebarGuide(),
      },
    },

    footer: {
      message: '基于 MIT 许可发布',
      copyright: `版权所有 © 2019-${new Date().getFullYear()} 山有扶苏`,
    },

    docFooter: {
      prev: '上一页',
      next: '下一页',
    },

    outline: {
      label: '页面导航',
    },

    lastUpdated: {
      text: '最后更新于',
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'medium',
      },
    },

    langMenuLabel: '多语言',
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',

    socialLinks: [
      { icon: 'github', link: 'https://github.com/liu245933567/wdsy-tool' },
    ],
  },
  vite: {
    server: {
      port: 7777,
    },
  },
});

function sidebarGuide(): DefaultTheme.SidebarItem[] {
  return [
    {
      text: '应用使用',
      collapsed: false,
      items: [
        { text: '开始使用', link: 'use' },
        { text: '应用设置', link: 'setting' },
      ],
    },
    {
      text: '管理面板',
      collapsed: false,
      items: [
        { text: '角色管理', link: 'roles' },
        { text: '虚拟终端', link: 'dummy' },
      ],
    },
    {
      text: '角色管理',
      collapsed: false,
      items: [{ text: '角色信息', link: 'role-info' }],
    },
  ];
}
