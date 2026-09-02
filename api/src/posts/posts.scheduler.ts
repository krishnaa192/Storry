import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PostsService } from './posts.service';

// Flips any "scheduled" post to "published" once its scheduledFor time has
// passed. Runs every minute - cheap, and precise enough for a personal
// writing site (nobody needs second-level publish precision).
@Injectable()
export class PostsScheduler {
  private readonly logger = new Logger(PostsScheduler.name);

  constructor(private readonly postsService: PostsService) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async handlePublishDue() {
    const count = await this.postsService.publishDuePosts();
    if (count > 0) this.logger.log(`Published ${count} scheduled post(s)`);
  }
}
