/**
 * 月份名跟随访问者的浏览器 locale。
 * key 形如 `blog-2025-03`，只用数字年月，与 locale 无关；
 * locale 传访问者的 navigator.languages[0]，SSR 阶段没有 navigator 时退回 `default`。
 */
export const monthNameOfKey = (key: string, locale?: string) => {
  const [, year, month] = key.split("-");
  return new Date(Number(year), Number(month) - 1, 1).toLocaleString(
    locale ?? "default",
    { month: "long" },
  );
};
