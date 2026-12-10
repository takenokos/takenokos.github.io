import { useEffect, useState } from "preact/hooks";
import type { CollectionEntry } from "astro:content";
import TagFilter from "./TagFilter";
import YearMonthMinimap from "./YearMonthMinimap";
import { monthNameOfKey } from "@/utils/monthName";

export type GroupedPosts = {
  [year: string]: {
    [key: string]: CollectionEntry<"blog">[];
  };
};

interface BlogContainerProps {
  allPosts: CollectionEntry<"blog">[];
}

const pad = (n: number) => String(n).padStart(2, "0");
const stamp = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export default function BlogContainer({ allPosts }: BlogContainerProps) {
  const groupPostsByYearMonth = (
    posts: CollectionEntry<"blog">[],
  ): GroupedPosts => {
    const grouped: GroupedPosts = {};
    [...posts]
      .sort(
        (a, b) =>
          new Date(b.data.pubDate).getTime() -
          new Date(a.data.pubDate).getTime(),
      )
      .forEach((post) => {
        const date = new Date(post.data.pubDate);
        const year = date.getFullYear().toString();
        const key = `blog-${year}-${pad(date.getMonth() + 1)}`;
        if (!grouped[year]) grouped[year] = {};
        if (!grouped[year][key]) grouped[year][key] = [];
        grouped[year][key].push(post);
      });
    return grouped;
  };

  const groupedPosts: GroupedPosts = groupPostsByYearMonth(allPosts);
  const allTags: string[] = [
    ...new Set(allPosts.flatMap((post) => post.data.tags || [])),
  ];
  const [selectedTags, setSelectTags] = useState<string[]>([]);
  const [locale, setLocale] = useState<string | undefined>(undefined);

  useEffect(() => {
    setLocale(navigator.languages?.[0] || navigator.language);
  }, []);

  const visibleCount = Object.values(groupedPosts).reduce(
    (total, months) =>
      total +
      Object.values(months).reduce(
        (sum, list) =>
          sum +
          list.filter(
            (post) =>
              selectedTags.length === 0 ||
              selectedTags.every((tag) => post.data.tags?.includes(tag)),
          ).length,
        0,
      ),
    0,
  );

  // 多选是「同时带这些标签」，与空状态的文案一致
  const matches = (post: CollectionEntry<"blog">) =>
    selectedTags.length === 0 ||
    selectedTags.every((tag) => post.data.tags?.includes(tag));

  // 只保留筛选后还有文章的年份和月份，避免空分组留在页面上
  const filteredPosts: GroupedPosts = {};
  for (const year of Object.keys(groupedPosts)) {
    for (const key of Object.keys(groupedPosts[year])) {
      const list = groupedPosts[year][key].filter(matches);
      if (list.length === 0) continue;
      filteredPosts[year] ??= {};
      filteredPosts[year][key] = list;
    }
  }
  const filteredYears = Object.keys(filteredPosts).sort(
    (a, b) => Number(b) - Number(a),
  );

  return (
    <>
      <header class="page-head">
        <h1 class="page-head__title">文章</h1>
        <p class="page-head__count mono" aria-live="polite">
          {selectedTags.length === 0
            ? `${allPosts.length} 篇`
            : `${visibleCount} / ${allPosts.length} 篇`}
        </p>
      </header>

      <div class="blog">
        <aside class="blog__side">
          <section class="blog__panel" aria-label="按标签筛选">
            <p class="blog__panel-title">按标签筛选</p>
            <TagFilter
              tags={allTags}
              selected={selectedTags}
              onChange={(tags: string[]) => setSelectTags(tags)}
            />
          </section>
          <section class="blog__panel" aria-label="年月">
            <p class="blog__panel-title">年月</p>
            <YearMonthMinimap
              groupedPosts={filteredPosts}
              locale={locale}
            />
          </section>
        </aside>

        <section class="blog__list">
          {selectedTags.length > 0 && (
            <p class="blog__status mono">
              <span>筛选中：{selectedTags.join("、")}</span>
              <button
                type="button"
                class="link blog__reset"
                onClick={() => setSelectTags([])}
              >
                清除筛选
              </button>
            </p>
          )}
          {visibleCount === 0 ? (
            <p class="blog__empty">
              没有同时带这些标签的文章。
              <button
                type="button"
                class="link blog__reset"
                onClick={() => setSelectTags([])}
              >
                清除筛选
              </button>
            </p>
          ) : (
            filteredYears.map((year: string) => (
              <div id={`year-${year}`} class="blog__year">
                <h2 class="blog__year-title">{year}</h2>
                {Object.keys(filteredPosts[year])
                  .sort()
                  .map((key: string) => (
                    <div id={key} class="blog__month">
                      <h3 class="blog__month-title">
                        {monthNameOfKey(key, locale)} {year}
                      </h3>
                      <ul class="post-rows">
                        {filteredPosts[year][key].map(
                          (post: CollectionEntry<"blog">) => (
                            <li key={post.id} class="post-row">
                              <a
                                class="post-row__title"
                                href={`/posts/${post.id}`}
                              >
                                {post.data.title}
                              </a>
                              <time
                                class="post-row__date"
                                datetime={stamp(new Date(post.data.pubDate))}
                              >
                                {stamp(new Date(post.data.pubDate))}
                              </time>
                              <ul class="post-row__tags">
                                {post.data.tags?.map((tag: string) => (
                                  <li key={tag}>
                                    <a href={`/tags/${tag}`}>{tag}</a>
                                  </li>
                                ))}
                              </ul>
                            </li>
                          ),
                        )}
                      </ul>
                    </div>
                  ))}
              </div>
            ))
          )}
        </section>
      </div>
    </>
  );
}
