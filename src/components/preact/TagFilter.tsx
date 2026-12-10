interface TagFilterProps {
  tags: string[];
  selected: string[];
  onChange: (selectedTags: string[]) => void;
}

export default function TagFilter({
  tags,
  selected,
  onChange,
}: TagFilterProps) {
  return (
    <div class="tag-filter" role="group" aria-label="按标签筛选">
      {tags.map((tag: string) => {
        const on = selected.includes(tag);
        return (
          <button
            key={tag}
            type="button"
            aria-pressed={on}
            class={on ? "tag-chip is-on" : "tag-chip"}
            onClick={() => {
              onChange(
                on ? selected.filter((t) => t !== tag) : [...selected, tag],
              );
            }}
          >
            {tag}
          </button>
        );
      })}
    </div>
  );
}
