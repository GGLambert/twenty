import { Scope } from '@nestjs/common';

import { Process } from 'src/engine/core-modules/message-queue/decorators/process.decorator';
import { Processor } from 'src/engine/core-modules/message-queue/decorators/processor.decorator';
import { MessageQueue } from 'src/engine/core-modules/message-queue/message-queue.constants';
import { OnboardingRecentMessagesImportService } from 'src/modules/onboarding-recent-messages-import/services/onboarding-recent-messages-import.service';

export type OnboardingRecentMessagesImportJobData = {
  messageChannelId: string;
  workspaceId: string;
};

@Processor({
  queueName: MessageQueue.messagingQueue,
  scope: Scope.REQUEST,
})
export class OnboardingRecentMessagesImportJob {
  constructor(
    private readonly onboardingRecentMessagesImportService: OnboardingRecentMessagesImportService,
  ) {}

  @Process(OnboardingRecentMessagesImportJob.name)
  async handle({
    messageChannelId,
    workspaceId,
  }: OnboardingRecentMessagesImportJobData): Promise<void> {
    await this.onboardingRecentMessagesImportService.importRecentMessages({
      messageChannelId,
      workspaceId,
    });
  }
}
