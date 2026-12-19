"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Calendar, Clock, ArrowRight, BookOpen } from "lucide-react";
import type { BlogPost } from "@/lib/mdx";
import { formatDate } from "@/lib/utils";
import { useConsent } from "@/components/consent/consent-provider";
import { PREF_KEYS, getPreference, setPreference } from "@/lib/consent";

interface BlogListViewProps {
  initialPosts: BlogPost[];
  categories: string[];
  tags: string[];
}

export function BlogListView({ initialPosts, categories, tags }: BlogListViewProps) {
  const { hydrated, consent } = useConsent();
  const [override, setOverride] = React.useState<{
    category: string;
    tag: string | null;
  } | null>(null);

  const saved = React.useMemo(() => {
    if (!hydrated || !consent?.preferences) return null;
    return getPreference<{ category: string; tag: string | null }>(
      PREF_KEYS.blogFilter,
      { category: "All", tag: null }
    );
  }, [hydrated, consent?.preferences]);

  const selectedCategory =
    override?.category ??
    (saved && (saved.category === "All" || categories.includes(saved.category))
      ? saved.category
      : "All");
  const selectedTag =
    override !== null
      ? override.tag
      : saved && (saved.tag === null || tags.includes(saved.tag))
      ? saved.tag
      : null;

  const updateFilters = (nextCategory: string, nextTag: string | null) => {
    setOverride({ category: nextCategory, tag: nextTag });
    if (consent?.preferences) {
      setPreference(PREF_KEYS.blogFilter, {
        category: nextCategory,
        tag: nextTag,
      });
    }
  };

  const filteredPosts = React.useMemo(() => {
    return initialPosts.filter((post) => {
      const matchesCategory =
        selectedCategory === "All" || post.frontmatter.category === selectedCategory;

      const matchesTag = !selectedTag || post.frontmatter.tags.includes(selectedTag);

      return matchesCategory && matchesTag;
    });
  }, [initialPosts, selectedCategory, selectedTag]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      {/* Main Post Stream */}
      <div className="lg:col-span-8 space-y-6">
        {/* Active Tag filter indicator */}
        {selectedTag && (
          <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-mono text-accent">
            <span>Filtered by tag: #{selectedTag}</span>
            <button
              type="button"
              onClick={() => updateFilters(selectedCategory, null)}
              className="hover:underline font-bold"
            >
              ×
            </button>
          </div>
        )}

        {filteredPosts.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-border rounded-xl">
            <BookOpen className="w-10 h-10 text-muted mx-auto mb-3" />
            <h3 className="text-base font-bold text-text">No articles found</h3>
            <p className="text-xs text-muted mt-1">Try selecting a different category or tag filter.</p>
            <button
              type="button"
              onClick={() => updateFilters("All", null)}
              className="mt-4 text-xs font-mono text-accent hover:underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredPosts.map((post) => (
              <article
                key={post.slug}
                className="group rounded-xl border border-border bg-surface p-5 sm:p-6 shadow-xs hover:border-accent/60 transition-colors"
              >
                <div className="flex flex-col sm:flex-row gap-5 items-start">
                  {post.coverImage && (
                    <Link
                      href={`/blog/${post.slug}`}
                      className="relative w-full sm:w-52 shrink-0 aspect-[16/9] rounded-lg overflow-hidden border border-border/80 bg-surface-2 group-hover:border-accent/40 transition-colors"
                    >
                      <Image
                        src={post.coverImage}
                        alt={post.frontmatter.title}
                        title={post.frontmatter.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 208px"
                        loading="lazy"
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </Link>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-muted mb-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-accent/10 px-2.5 py-0.5 text-accent font-semibold">
                          {post.frontmatter.category}
                        </span>
                        {post.frontmatter.draft && (
                          <span className="rounded-md bg-amber-500/10 px-2 py-0.5 text-amber-800 dark:text-amber-300 font-semibold">
                            Draft
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <span>By {post.frontmatter.authors?.[0] || "Sunny Sahsi"}</span>
                        <span>•</span>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <time dateTime={post.frontmatter.date}>
                            {formatDate(post.frontmatter.date)}
                          </time>
                        </div>
                        <span>•</span>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{post.readingTime}</span>
                        </div>
                      </div>
                    </div>

                    <h2 className="text-lg sm:text-xl font-bold text-text group-hover:text-accent transition-colors leading-snug">
                      <Link href={`/blog/${post.slug}`}>
                        {post.frontmatter.title}
                      </Link>
                    </h2>

                    <p className="mt-2 text-sm text-muted leading-relaxed line-clamp-2">
                      {post.frontmatter.summary}
                    </p>

                    <div className="mt-4 pt-3 border-t border-border/50 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5">
                        {post.frontmatter.tags.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => updateFilters(selectedCategory, t)}
                            className="rounded bg-surface-2 px-2 py-0.5 text-[11px] font-mono text-muted hover:text-accent hover:border-accent border border-border transition-colors"
                          >
                            #{t}
                          </button>
                        ))}
                      </div>

                      <Link
                        href={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                      >
                        <span>Read Article</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Sidebar: Categories & Tags */}
      <aside className="lg:col-span-4 space-y-6">
        {/* Categories */}
        <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
          <h3 className="text-xs font-mono uppercase tracking-wider text-muted font-bold mb-4">
            Categories
          </h3>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => updateFilters("All", selectedTag)}
              className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-xs font-mono transition-colors ${
                selectedCategory === "All"
                  ? "bg-accent text-accent-contrast font-bold"
                  : "text-muted hover:bg-surface-2 hover:text-text"
              }`}
            >
              <span>All Categories</span>
              <span>{initialPosts.length}</span>
            </button>
            {categories.map((cat) => {
              const count = initialPosts.filter((p) => p.frontmatter.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => updateFilters(cat, selectedTag)}
                  className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-xs font-mono transition-colors ${
                    selectedCategory === cat
                      ? "bg-accent text-accent-contrast font-bold"
                      : "text-muted hover:bg-surface-2 hover:text-text"
                  }`}
                >
                  <span>{cat}</span>
                  <span>{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tags cloud */}
        <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
          <h3 className="text-xs font-mono uppercase tracking-wider text-muted font-bold mb-4">
            Popular Tags
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => updateFilters(selectedCategory, selectedTag === tag ? null : tag)}
                className={`rounded-md px-2.5 py-1 text-xs font-mono transition-colors border ${
                  selectedTag === tag
                    ? "bg-accent text-accent-contrast border-accent font-semibold"
                    : "bg-surface-2/60 text-muted border-border hover:border-accent hover:text-text"
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>

        {/* RSS Feed banner */}
        <div className="rounded-xl border border-border bg-surface-2/60 p-5 text-xs text-muted space-y-2 font-mono">
          <span className="font-bold text-text block">Subscribe via RSS</span>
          <p className="leading-relaxed">
            Stay updated with articles on Go, Next.js, AI agent patterns, and motorcycle tours.
          </p>
          <a
            href="/rss.xml"
            target="_blank"
            className="inline-flex items-center gap-1 text-accent font-semibold hover:underline pt-1"
          >
            <span>Open RSS Feed</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </aside>
    </div>
  );
}
