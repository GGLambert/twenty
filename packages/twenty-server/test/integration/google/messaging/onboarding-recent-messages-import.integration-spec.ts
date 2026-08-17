import {
  ConnectedAccountProvider,
  MessageChannelSyncStage,
} from 'twenty-shared/types';

import { type CacheStorageService } from 'src/engine/core-modules/cache-storage/services/cache-storage.service';
import { CacheStorageNamespace } from 'src/engine/core-modules/cache-storage/types/cache-storage-namespace.enum';
import { MessageChannelEntity } from 'src/engine/metadata-modules/message-channel/entities/message-channel.entity';
import { type MessageChannelSyncStatusService } from 'src/modules/messaging/common/services/message-channel-sync-status.service';
import { type OnboardingRecentMessagesImportService } from 'src/modules/onboarding-recent-messages-import/services/onboarding-recent-messages-import.service';

import { getGmailMessageSubject } from 'test/integration/google/mocks/gmail-message-subject.util';
import { gmailMessage } from 'test/integration/google/mocks/gmail-message.util';
import { setupGoogleMock } from 'test/integration/google/mocks/setup-google-mock.util';
import { connectMessagingAccount } from 'test/integration/utils/connect-messaging-account.util';
import { expectEventually } from 'test/integration/utils/expect-eventually.util';
import { findImportedMessageSubjects } from 'test/integration/utils/find-imported-records.util';
import { getAppProviderByClassName } from 'test/integration/utils/get-app-provider-by-class-name.util';
import { getCoreRepository } from 'test/integration/utils/get-core-repository.util';
import { queryMessageChannels } from 'test/integration/utils/query-messaging.util';
import { runMessageChannelSync } from 'test/integration/utils/run-message-channel-sync.util';

const HANDLE = 'gmail-onboarding-recent-messages-import@apple.dev';

const findChannel = async (channelId: string) => {
  const channels = await queryMessageChannels();

  return channels.find((channel) => channel.id === channelId);
};

describe('Gmail onboarding recent messages import (integration)', () => {
  const sentMessages = [
    gmailMessage({ labelIds: ['SENT'] }),
    gmailMessage({ labelIds: ['SENT'] }),
  ];
  const expectedSubjects = sentMessages.map(getGmailMessageSubject).sort();

  const gmail = setupGoogleMock({ handle: HANDLE, inbox: sentMessages });

  let channel: Awaited<ReturnType<typeof connectMessagingAccount>>;

  beforeAll(async () => {
    channel = await connectMessagingAccount({
      provider: ConnectedAccountProvider.GOOGLE,
      handle: HANDLE,
    });
  }, 60000);

  afterAll(async () => {
    await channel?.cleanup().catch(() => undefined);
  });

  it('imports the recent sent messages during connect, before any sync job runs', async () => {
    await expectEventually(
      async () => {
        expect(await findImportedMessageSubjects(expectedSubjects)).toEqual(
          expectedSubjects,
        );
      },
      { timeoutMs: 30_000 },
    );
  }, 60000);

  it('leaves the channel awaiting the full message list fetch', async () => {
    await expectEventually(
      async () => {
        expect((await findChannel(channel.channelId))?.syncStage).toEqual(
          MessageChannelSyncStage.MESSAGE_LIST_FETCH_PENDING,
        );
      },
      { timeoutMs: 30_000 },
    );
  }, 60000);

  it('lets the full sync complete afterwards without duplicating the imported messages', async () => {
    await runMessageChannelSync(channel.channelId);

    expect(await findImportedMessageSubjects(expectedSubjects)).toEqual(
      expectedSubjects,
    );
  }, 60000);

  it('keeps the channel in the import cycle when messages are still queued for import', async () => {
    const messageChannelRepository =
      getCoreRepository<MessageChannelEntity>(MessageChannelEntity);

    const { workspaceId } = await messageChannelRepository.findOneByOrFail({
      id: channel.channelId,
    });

    await messageChannelRepository.update(
      { id: channel.channelId },
      {
        syncStage: MessageChannelSyncStage.MESSAGE_LIST_FETCH_PENDING,
        syncedAt: null,
      },
    );

    gmail.serveMessageList([sentMessages[0]]);

    await global.app
      .get<CacheStorageService>(CacheStorageNamespace.ModuleMessaging, {
        strict: false,
      })
      .setAdd(`messages-to-import:${workspaceId}:${channel.channelId}`, [
        sentMessages[1].id as string,
      ]);

    await getAppProviderByClassName<OnboardingRecentMessagesImportService>(
      'OnboardingRecentMessagesImportService',
    ).importRecentMessages({
      messageChannelId: channel.channelId,
      workspaceId,
    });

    const { syncStage } = await messageChannelRepository.findOneByOrFail({
      id: channel.channelId,
    });

    expect(syncStage).toEqual(MessageChannelSyncStage.MESSAGES_IMPORT_PENDING);
  }, 60000);

  it('does not hand the channel back while another writer owns the sync stage', async () => {
    const messageChannelRepository =
      getCoreRepository<MessageChannelEntity>(MessageChannelEntity);

    const { workspaceId } = await messageChannelRepository.findOneByOrFail({
      id: channel.channelId,
    });

    await messageChannelRepository.update(
      { id: channel.channelId },
      { syncStage: MessageChannelSyncStage.MESSAGE_LIST_FETCH_SCHEDULED },
    );

    await getAppProviderByClassName<MessageChannelSyncStatusService>(
      'MessageChannelSyncStatusService',
    ).markAsMessagesListFetchPending(
      [channel.channelId],
      workspaceId,
      false,
      MessageChannelSyncStage.MESSAGES_IMPORT_PENDING,
    );

    const { syncStage } = await messageChannelRepository.findOneByOrFail({
      id: channel.channelId,
    });

    expect(syncStage).toEqual(
      MessageChannelSyncStage.MESSAGE_LIST_FETCH_SCHEDULED,
    );
  }, 60000);
});
