import Link from "next/link";
import {
  getFeatured,
  getLatest,
  getSeriesList,
  getWriting,
} from "@/lib/api";
import { CONTENT_TYPE_LABELS } from "@/lib/types";
import { formatShortDate } from "@/lib/format";
import { colorForCategory } from "@/lib/palette";
import PostRow from "@/components/PostRow";
import styles from "./page.module.css";

export const revalidate = 0;

export default async function HomePage() {
  const [featured, latest, recentForShelf, series] =
    await Promise.all([
      getFeatured(4).catch(() => []),
      getLatest(6).catch(() => []),
      getWriting({
        sort: "newest",
        limit: 14,
      }).catch(() => ({
        items: [] as any[],
      })),
      getSeriesList().catch(() => []),
    ]);

  const hero = featured[0];

  const secondaryFeatured = featured.slice(1, 4);

  const writingCount =
    recentForShelf?.items?.length || latest.length;

  return (
    <main className={styles.page}>

      {/* ================================================= */}
      {/* HERO                                              */}
      {/* ================================================= */}

      <section className={styles.hero}>

        <div className={styles.heroInner}>

          <div className={styles.heroEyebrow}>
            <span />
            PERSONAL WRITING · KNOCKING AROUND THE MIND
          </div>

          <h1 className={styles.heroTitle}>
            Stories for
            <br />
            <i>quiet moments.</i>
          </h1>

          <div className={styles.heroBottom}>

            <p className={styles.heroDescription}>
              Stories, poems, thoughts and essays about
              people, connection, loneliness and the
              small things that somehow become everything.
            </p>

            <div className={styles.heroActions}>

              <Link
                href="/writing"
                className={styles.primaryButton}
              >
                Explore writing
                <span>↗</span>
              </Link>

              <Link
                href="/about"
                className={styles.secondaryButton}
              >
                About me
              </Link>

            </div>

          </div>

        </div>

        <div className={styles.heroMark}>
          STORRY
        </div>

      </section>


      {/* ================================================= */}
      {/* FEATURED                                          */}
      {/* ================================================= */}

    {hero && (
  <section className={styles.featured}>
    <div className={styles.sectionIntro}>
      <h2>New writing</h2>
      <Link href="/writing" className={styles.textLink}>
        Browse everything
      </Link>
    </div>

    <div className={styles.featuredGrid}>
      {/* Main feature */}
      <Link
        href={`/writing/${hero.slug}`}
        className={styles.featuredMain}
        data-type={hero.type}
      >
        <span className={styles.tag}>{CONTENT_TYPE_LABELS[hero.type]}</span>
        <h3>{hero.title}</h3>
        {hero.excerpt && <p>{hero.excerpt}</p>}
        <div className={styles.meta}>
          <span>
            {hero.readingTimeMinutes ? `${hero.readingTimeMinutes} min read` : ""}
          </span>
          <span>{formatShortDate(hero.publishedAt)}</span>
        </div>
      </Link>

      {/* Secondary */}
      <div className={styles.featuredSide}>
        {secondaryFeatured.map((post) => (
          <Link
            key={post.id}
            href={`/writing/${post.slug}`}
            className={styles.card}
            data-type={post.type}
          >
            <span className={styles.tag}>{CONTENT_TYPE_LABELS[post.type]}</span>
            <h3>{post.title}</h3>
            {post.excerpt && <p>{post.excerpt}</p>}
            <div className={styles.meta}>
              <span>
                {post.readingTimeMinutes ? `${post.readingTimeMinutes} min read` : ""}
              </span>
              <span>{formatShortDate(post.publishedAt)}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
)}


      {/* ================================================= */}
      {/* LATEST                                           */}
      {/* ================================================= */}

      <section className={styles.latest}>

        <div className={styles.sectionIntro}>

          <div>
            <span className={styles.eyebrow}>
              02 · THE ARCHIVE
            </span>

            <h2>
              Latest
              <i> writing.</i>
            </h2>
          </div>

          <span className={styles.archiveCount}>
            {String(writingCount).padStart(2, "0")} pieces
          </span>

        </div>

        <div className={styles.latestList}>

          {latest.map((post, index) => (

            <Link
              key={post.id}
              href={`/writing/${post.slug}`}
              className={styles.latestItem}
            >

              <span className={styles.latestIndex}>
                {String(index + 1).padStart(2, "0")}
              </span>

              <span className={styles.latestType}>
                {CONTENT_TYPE_LABELS[post.type]}
              </span>

              <div className={styles.latestTitle}>
                <h3>{post.title}</h3>

                {post.excerpt && (
                  <p>{post.excerpt}</p>
                )}
              </div>

              <span className={styles.latestDate}>
                {formatShortDate(post.publishedAt)}
              </span>

              <span className={styles.latestArrow}>
                ↗
              </span>

            </Link>

          ))}

        </div>

      </section>


      {/* ================================================= */}
      {/* EXPLORE                                           */}
      {/* ================================================= */}

      <section className={styles.explore}>

        <div className={styles.exploreHeading}>

          <span className={styles.eyebrow}>
            03 · EXPLORE
          </span>

          <h2>
            Read by
            <br />
            <i>mood.</i>
          </h2>

        </div>


        <div className={styles.typeGrid}>

          {[
            ["Stories", "story", "01"],
            ["Poetry", "poetry", "02"],
            ["Thoughts", "thought", "03"],
            ["Essays", "essay", "04"],
            ["Quotes", "quote", "05"],
          ].map(([label, type, number]) => (

            <Link
              key={type}
              href={`/writing?type=${type}`}
              className={styles.typeItem}
            >

              <span>{number}</span>

              <div>
                <h3>{label}</h3>

                <p>
                  {type === "story" &&
                    "Characters, places and lives."}

                  {type === "poetry" &&
                    "A few words that carry more."}

                  {type === "thought" &&
                    "Things worth thinking about."}

                  {type === "essay" &&
                    "Longer thoughts, properly unpacked."}

                  {type === "quote" &&
                    "Small pieces worth keeping."}
                </p>
              </div>

              <b>↗</b>

            </Link>

          ))}

        </div>

      </section>


      {/* ================================================= */}
      {/* SERIES                                            */}
      {/* ================================================= */}

      {series.length > 0 && (
        <section className={styles.series}>

          <div className={styles.sectionIntro}>

            <div>
              <span className={styles.eyebrow}>
                04 · CONTINUING STORIES
              </span>

              <h2>
                Follow a
                <i> series.</i>
              </h2>
            </div>

            <Link
              href="/series"
              className={styles.textLink}
            >
              All series →
            </Link>

          </div>


          <div className={styles.seriesGrid}>

            {series.slice(0, 3).map((item: any, index) => (

              <Link
                key={item.id}
                href={`/series/${item.slug}`}
                className={styles.seriesCard}
              >

                <span className={styles.seriesNumber}>
                  0{index + 1}
                </span>

                <div>

                  <span className={styles.seriesStatus}>
                    {item.status || "ONGOING"}
                  </span>

                  <h3>
                    {item.title}
                  </h3>

                  {item.description && (
                    <p>
                      {item.description}
                    </p>
                  )}

                </div>

                <span className={styles.seriesArrow}>
                  ↗
                </span>

              </Link>

            ))}

          </div>

        </section>
      )}


      {/* ================================================= */}
      {/* ABOUT                                             */}
      {/* ================================================= */}

      <section className={styles.about}>

        <div className={styles.aboutNumber}>
          05
        </div>

        <div className={styles.aboutContent}>

          <span className={styles.eyebrow}>
            A LITTLE ABOUT THE PERSON
          </span>

          <h2>
            I write to understand
            <br />
            things I can't
            <i> otherwise.</i>
          </h2>

          <p>
            This is where stories, poems, half-formed
            thoughts and occasional essays live.
            No particular shape required.
          </p>

          <Link
            href="/about"
            className={styles.aboutLink}
          >
            Read the full story
            <span>↗</span>
          </Link>

        </div>

      </section>


      {/* ================================================= */}
      {/* FOOTER                                            */}
      {/* ================================================= */}

      <footer className={styles.footer}>

        <div className={styles.footerLogo}>
          Storry<span>.</span>
        </div>

        <p>
          Words for the things we feel.
        </p>

        <span>
          © {new Date().getFullYear()}
        </span>

      </footer>

    </main>
  );
}