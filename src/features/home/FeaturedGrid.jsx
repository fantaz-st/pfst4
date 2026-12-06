"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { loadMoreFeatured } from "@/lib/wp/actions";
import { formatDate } from "@/lib/format";
import Photo from "@/components/ui/Photo";
import Button from "@/components/ui/Button";
import NewsCascadeMotion from "@/components/motion/NewsCascadeMotion";
import styles from "./FeaturedNewsGrid.module.css";

const COLUMNS = 5;
const GRID_ID = "home-featured-grid";

/**
 * The cards of FeaturedNewsGrid: "istaknuto" posts in five aligned
 * columns with "load more" below. Post i goes to column i % 5, so every
 * page of 15 adds three cards to each column. On desktop the columns
 * scroll in as a V and line up by the time the grid is centred
 * (NewsCascadeMotion). At 1080px and below the columns dissolve into one
 * horizontal scroll strip in post order (--order).
 *
 * @param {{ posts: object[], pageInfo: { hasNextPage: boolean, endCursor: string | null }, language: string, copy: { loadMore: string, loading: string } }} props
 */
export default function FeaturedGrid({ posts, pageInfo, language, copy }) {
  const [items, setItems] = useState(posts);
  const [page, setPage] = useState(pageInfo);
  const [pending, startTransition] = useTransition();

  const loadMore = () => {
    startTransition(async () => {
      const next = await loadMoreFeatured({ after: page?.endCursor, language });
      setItems((current) => {
        const seen = new Set(current.map((post) => post.id));
        return [...current, ...next.nodes.filter((post) => !seen.has(post.id))];
      });
      setPage(next.pageInfo);
    });
  };

  const columns = Array.from({ length: COLUMNS }, (_, column) =>
    items.map((post, order) => ({ post, order })).filter((_, index) => index % COLUMNS === column),
  );
  const centre = (COLUMNS - 1) / 2;

  return (
    <>
      <div id={GRID_ID} className={styles.grid}>
        {columns.map((column, index) => (
          <div
            key={index}
            className={styles.column}
            // Depth in the scroll-in V (NewsCascadeMotion): 0 for the
            // outer pair, 1 next to them, 2 for the centre.
            data-depth={centre - Math.abs(index - centre)}
          >
            <div className={styles.inner}>
              {column.map(({ post, order }) => (
                <GridCard key={post.id} post={post} language={language} order={order} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {page?.hasNextPage && (
        <div className={styles.more}>
          <Button variant="outline" onClick={loadMore} disabled={pending} aria-busy={pending}>
            {pending ? copy.loading : copy.loadMore}
          </Button>
        </div>
      )}

      <NewsCascadeMotion gridId={GRID_ID} count={items.length} />
    </>
  );
}

function GridCard({ post, language, order }) {
  const image = post.featuredImage?.node;

  return (
    <Link href={post.uri} className={styles.card} style={{ "--order": order }}>
      <Photo
        src={image?.sourceUrl}
        alt={image?.altText ?? ""}
        sizes="(max-width: 720px) 75vw, (max-width: 1080px) 42vw, 20vw"
        ratio="1/1"
        fallback="wall"
        seed={post.id}
        zoom
      />
      <span className={styles.caption}>
        <time dateTime={post.date} className={`num ${styles.date}`}>
          {formatDate(post.date, language)}
        </time>
        <span className={styles.cardTitle}>{post.title}</span>
      </span>
    </Link>
  );
}
