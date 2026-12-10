// Import the glob loader
import { glob } from "astro/loaders";
// Import utilities from `astro:content`
import { z, defineCollection } from "astro:content";
// Define a `loader` and `schema` for each collection
const blog = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: "./src/blog" }),
  schema: z.object({
    title: z.string(),
    pubDate: z.date(),
    description: z.string(),
    author: z.string(),
    image: z.object({
      url: z.string(),
      alt: z.string(),
    }),
    tags: z.array(z.string()),
    // 文章语言：zh-Hans（默认）、en、ja，用来决定 html lang 和中日文字形
    lang: z.enum(["zh-Hans", "en", "ja"]).optional(),
  }),
});
// Export a single `collections` object to register your collection(s)
export const collections = { blog };
