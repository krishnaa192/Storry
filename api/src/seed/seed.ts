import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import { User } from '../users/user.entity';
import { Post } from '../posts/entities/post.entity';
import { Series } from '../series/entities/series.entity';
import { Category } from '../categories/entities/category.entity';
import { Tag } from '../tags/entities/tag.entity';
import { Media } from '../media/entities/media.entity';
import { View } from '../views/entities/view.entity';
import { ContentType } from '../common/enums/content-type.enum';
import { PostStatus } from '../common/enums/post-status.enum';
import { SeriesStatus } from '../common/enums/series-status.enum';
import { toSlug } from '../common/utils/slugify';
import { estimateReadingTime } from '../common/utils/reading-time';

dotenv.config();

// Creates the admin account (idempotent) and, on first run only, a small
// set of clearly-labeled example pieces so the empty site isn't literally
// blank. Safe to re-run - it won't duplicate the admin or the samples.
async function seed() {
  const dataSource = new DataSource({
    type: 'better-sqlite3',
    database: process.env.DB_DATABASE || 'writing-platform.sqlite',
    entities: [User, Post, Series, Category, Tag, Media, View],
    synchronize: true,
  });
  await dataSource.initialize();

  const userRepo = dataSource.getRepository(User);
  const categoryRepo = dataSource.getRepository(Category);
  const tagRepo = dataSource.getRepository(Tag);
  const seriesRepo = dataSource.getRepository(Series);
  const postRepo = dataSource.getRepository(Post);

  // --- Admin user ---------------------------------------------------------
  const email = process.env.ADMIN_EMAIL || 'admin@example.com';
  let admin = await userRepo.findOne({ where: { email } });
  if (!admin) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'change-me-please', 10);
    admin = await userRepo.save(
      userRepo.create({
        email,
        passwordHash,
        name: process.env.ADMIN_NAME || 'Krishna Upadhyay',
        role: 'admin',
      }),
    );
    console.log(`Created admin user: ${email}`);
  } else {
    console.log(`Admin user already exists: ${email}`);
  }

  // --- Sample content (only if the site is otherwise empty) --------------
  const existingPosts = await postRepo.count();
  if (existingPosts > 0) {
    console.log('Posts already exist - skipping sample content.');
    await dataSource.destroy();
    return;
  }

  const category = await categoryRepo.save(
    categoryRepo.create({ name: 'Reflections', slug: toSlug('Reflections') }),
  );
  const tagLoneliness = await tagRepo.save(tagRepo.create({ name: 'loneliness', slug: 'loneliness' }));
  const tagConnection = await tagRepo.save(tagRepo.create({ name: 'connection', slug: 'connection' }));

  const series = await seriesRepo.save(
    seriesRepo.create({
      title: 'The Last Resort',
      slug: toSlug('The Last Resort'),
      description: '[Sample series] A man who had people, but nobody to talk to.',
      status: SeriesStatus.ONGOING,
    }),
  );

  const chapters = [
    { title: 'The Last Resort', num: 1 },
    { title: "I'm Fine", num: 2 },
    { title: "The People I Don't Call", num: 3 },
    { title: 'Being Needed', num: 4 },
  ];

  for (const chapter of chapters) {
    const content = `<p>[Sample chapter content — replace me from the admin dashboard.]</p><p>This is chapter ${chapter.num} of "The Last Resort," a sample series demonstrating chapter ordering and navigation.</p>`;
    await postRepo.save(
      postRepo.create({
        title: chapter.title,
        slug: toSlug(`the-last-resort-${chapter.title}`),
        type: ContentType.STORY,
        content,
        excerpt: 'A story about a man who had people, but nobody to talk to.',
        status: PostStatus.PUBLISHED,
        publishedAt: new Date(Date.now() - (chapters.length - chapter.num) * 86400000),
        featured: chapter.num === 1,
        categoryId: category.id,
        tags: [tagLoneliness, tagConnection],
        seriesId: series.id,
        chapterNumber: chapter.num,
        authorId: admin.id,
        readingTimeMinutes: estimateReadingTime(content, ContentType.STORY),
      }),
    );
  }

  const poemContent = `<p>[Sample poem — replace me.]</p><p>Line one, quiet as dust.<br/>Line two, waiting to be read.<br/>Line breaks preserved, exactly as written.</p>`;
  await postRepo.save(
    postRepo.create({
      title: 'Untitled',
      slug: toSlug('untitled-poem-sample'),
      type: ContentType.POETRY,
      content: poemContent,
      excerpt: 'A short sample poem demonstrating preserved line breaks.',
      status: PostStatus.PUBLISHED,
      publishedAt: new Date(),
      categoryId: category.id,
      authorId: admin.id,
      readingTimeMinutes: estimateReadingTime(poemContent, ContentType.POETRY),
    }),
  );

  const thoughtContent = `<p>Sometimes you don't need advice. You just need someone to stay on the phone.</p>`;
  await postRepo.save(
    postRepo.create({
      title: 'Staying on the phone',
      slug: toSlug('staying-on-the-phone'),
      type: ContentType.THOUGHT,
      content: thoughtContent,
      excerpt: "Sometimes you don't need advice. You just need someone to stay on the phone.",
      status: PostStatus.PUBLISHED,
      publishedAt: new Date(),
      featured: true,
      tags: [tagConnection],
      authorId: admin.id,
      readingTimeMinutes: estimateReadingTime(thoughtContent, ContentType.THOUGHT),
    }),
  );

  console.log('Seeded sample category, tags, series, chapters, a poem, and a thought.');
  console.log('These are all clearly sample entries - edit or delete them from /admin/posts.');
  await dataSource.destroy();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
