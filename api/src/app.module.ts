
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { APP_GUARD } from '@nestjs/core';
import { join } from 'path';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PostsModule } from './posts/posts.module';
import { SeriesModule } from './series/series.module';
import { CategoriesModule } from './categories/categories.module';
import { TagsModule } from './tags/tags.module';
import { MediaModule } from './media/media.module';
import { SearchModule } from './search/search.module';
import { DashboardModule } from './dashboard/dashboard.module';

import { Post } from './posts/entities/post.entity';
import { Series } from './series/entities/series.entity';
import { Category } from './categories/entities/category.entity';
import { Tag } from './tags/entities/tag.entity';
import { Media } from './media/entities/media.entity';
import { View } from './views/entities/view.entity';
import { User } from './users/user.entity';

import { JwtAuthGuard } from './common/guards/jwt-auth.guard';

const MEDIA_DIR = process.env.VERCEL
  ? '/tmp/media-storage'
  : process.env.MEDIA_DIR
    ? process.env.MEDIA_DIR.startsWith('/')
      ? process.env.MEDIA_DIR
      : join(process.cwd(), process.env.MEDIA_DIR)
    : join(process.cwd(), 'media-storage');

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

TypeOrmModule.forRootAsync({
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    type: 'postgres' as const,
    url: config.getOrThrow<string>('DATABASE_URL'),
    entities: [
      Post,
      Series,
      Category,
      Tag,
      Media,
      View,
      User,
    ],
    synchronize: false,
    ssl: {
      rejectUnauthorized: false,
    },
    retryAttempts: 5,
    retryDelay: 3000,
  }),
}),

<<<<<<< HEAD
        if (dbType === 'postgres') {
          return {
            type: 'postgres' as const,
            host: config.get<string>('DB_HOST'),
            port: Number(config.get<string>('DB_PORT', '6543')),
            username: config.get<string>('DB_USERNAME'),
            password: config.get<string>('DB_PASSWORD'),
            database: config.get<string>('DB_DATABASE', 'postgres'),
            entities,
            synchronize: true,
            ssl: { rejectUnauthorized: false },
            extra: {
              max: 1,
            },
          };
        }

        return {
          type: 'better-sqlite3' as const,
          database: config.get<string>(
            'DB_DATABASE',
            'writing-platform.sqlite',
          ),
          entities,
          synchronize: true,
        };
      },
    }),
=======
>>>>>>> 6235e69 (done)

    ServeStaticModule.forRoot({
      rootPath: MEDIA_DIR,
      serveRoot: '/media-files',
    }),

    AuthModule,
    UsersModule,
    PostsModule,
    SeriesModule,
    CategoriesModule,
    TagsModule,
    MediaModule,
    SearchModule,
    DashboardModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule {}
