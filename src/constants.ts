import type { Props } from "astro";
import IconMail from "@/assets/icons/IconMail.svg";
import IconRss from "@/assets/icons/IconRss.svg";
import { SITE } from "@/config";

interface Social {
  name: string;
  href: string;
  linkTitle: string;
  icon: (_props: Props) => Element;
}

export const SOCIALS: Social[] = [
  {
    name: "Mail",
    href: "mailto:miu@miuarc.com",
    linkTitle: "发送邮件",
    icon: IconMail,
  },
  {
    name: "RSS",
    href: "/rss.xml",
    linkTitle: "RSS 订阅",
    icon: IconRss,
  },
] as const;

export type NavLabelKey =
  | "home"
  | "archives"
  | "anime"
  | "friends"
  | "tools"
  | "about";

export interface NavItem {
  /** 路由路径，实际渲染时会走 localizePath */
  path: string;
  /** 对应 i18n 里 nav 下的文案键名 */
  labelKey: NavLabelKey;
  /** 为 true 时不在导航中渲染（如关闭归档入口） */
  hidden?: boolean;
}

/**
 * 站点主导航的唯一数据源。
 * 桌面标签栏（HomeTabs）与移动端下拉菜单都从这里渲染，新增栏目只需改这一处。
 */
export const NAV_ITEMS: NavItem[] = [
  { path: "/", labelKey: "home" },
  {
    path: "/archives",
    labelKey: "archives",
    hidden: !SITE.showArchives,
  },
  { path: "/anime", labelKey: "anime" },
  { path: "/friends", labelKey: "friends" },
  { path: "/tools", labelKey: "tools" },
  { path: "/about", labelKey: "about" },
];

/** 过滤掉关闭的栏目，桌面标签栏和移动端下拉菜单都走这个。 */
export const getNavItems = (): NavItem[] =>
  NAV_ITEMS.filter(item => !item.hidden);


