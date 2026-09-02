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

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const dbType = config.get<string>('DB_TYPE', 'sqlite');
        const entities = [Post, Series, Category, Tag, Media, View, User];

        if (dbType === 'postgres') {
          return {
            type: 'postgres' as const,
            host: config.get<string>('DB_HOST', 'localhost'),
            port: Number(config.get<string>('DB_PORT', '5432')),
            username: config.get<string>('DB_USERNAME', 'postgres'),
            password: config.get<string>('DB_PASSWORD', 'postgres'),
            database: config.get<string>('DB_DATABASE', 'writing_platform'),
            entities,
            synchronize: true, // fine for this project's scale; swap for migrations in real prod
          };
        }

        return {
          type: 'better-sqlite3' as const,
          database: config.get<string>('DB_DATABASE', 'writing-platform.sqlite'),
          entities,
          synchronize: true,
        };
      },
    }),

    // Serves uploaded images/audio/video directly from disk at /media-files/*
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), process.env.MEDIA_DIR || 'media-storage'),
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
    // Every /admin/* route requires a valid JWT by default (see JwtAuthGuard);
    // public reading routes opt out with @Public().
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule {}
