"use client";

import Link from "next/link";
import { Fragment, useEffect, useMemo, useState } from "react";
import type { BlogArticleMeta } from "./blog-data";

// Shown first; the rest open with the "More tags" button. The active tag always shows.
const FIRST_TAGS = ["how-to", "creator", "writer", "mcp", "agent-dev", "launch"];

export function BlogIndexClient({ articles, tags }: { articles: BlogArticleMeta[]; tags: string[] }) {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState("all");
  const [showAllTags, setShowAllTags] = useState(false);
  const firstTags = FIRST_TAGS.filter((tag) => tags.includes(tag));
  const moreTags = tags.filter((tag) => !firstTags.includes(tag));

  useEffect(() => {
    const tag = new URLSearchParams(window.location.search).get("tag");
    if (tag && tags.includes(tag)) setActiveTag(tag);
  }, [tags]);

  const filteredArticles = useMemo(() => {
    const cleanQuery = query.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesTag = activeTag === "all" || article.tags.includes(activeTag);
      const searchable = `${article.title} ${article.dek} ${article.tags.join(" ")}`.toLowerCase();
      const matchesQuery = !cleanQuery || searchable.includes(cleanQuery);
      return matchesTag && matchesQuery;
    });
  }, [activeTag, articles, query]);

  const unfiltered = activeTag === "all" && !query.trim();
  const tagButton = (tag: string, label = tag) => (
    <button key={tag} type="button" className={activeTag === tag ? "active" : ""} aria-pressed={activeTag === tag} onClick={() => setActiveTag(tag)}>
      {label}
    </button>
  );

  return (
    <section className="section flush" data-screen-label="blog / index">
      <div className="container">
        <div className="doc">
          <div className="blog-tools" aria-label="Blog filters">
            <label className="blog-search">
              <span>Search the field notes</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="hooks, MCP, local-first..."
              />
            </label>
            <div className="blog-tag-row" role="group" aria-label="Filter by tag">
              {tagButton("all", "All")}
              {firstTags.map((tag) => tagButton(tag))}
              {moreTags.length ? (
                <button type="button" aria-expanded={showAllTags} onClick={() => setShowAllTags(!showAllTags)}>
                  {showAllTags ? "Fewer tags" : "More tags"}
                </button>
              ) : null}
              {moreTags.filter((tag) => showAllTags || tag === activeTag).map((tag) => tagButton(tag))}
            </div>
          </div>

          <ul className="doc-list linked blog-list" aria-live="polite">
            {filteredArticles.map((article, index) => (
              <Fragment key={article.slug}>
                <li>
                  <Link className="doc-row" href={`/blog/${article.slug}`}>
                    <span className="eyebrow">{article.tags.slice(0, 2).join(" / ")}</span>
                    <h2>{article.title}</h2>
                    <p>{article.dek}</p>
                    <span className="doc-meta">
                      <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
                      <span>{article.readingMinutes} min read</span>
                    </span>
                  </Link>
                </li>
                {unfiltered && index === 2 ? (
                  <li>
                    <aside className="callout" aria-label="Image editing cost comparison" style={{ margin: "24px 0" }}>
                      <span className="eyebrow">OpenRouter cost comparison</span>
                      <p>Which cost less for the same edit, MAI-Image-2.7 or GPT Image? Compare the results against the original and check the price of each run.</p>
                      <Link className="arr-link" href="/cookbook/openrouter">Compare the image edits {"→"}</Link>
                    </aside>
                  </li>
                ) : null}
              </Fragment>
            ))}
          </ul>

          {!filteredArticles.length ? (
            <div className="empty-state">
              <span className="eyebrow">no match</span>
              <p>Try another keyword or clear the tag filter.</p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${value}T00:00:00`));
}
