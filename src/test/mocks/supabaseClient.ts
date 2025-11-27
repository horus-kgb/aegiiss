import { vi } from 'vitest';

export type QueryBuilderMock = {
  select: ReturnType<typeof vi.fn>;
  order: ReturnType<typeof vi.fn>;
  eq: ReturnType<typeof vi.fn>;
  single: ReturnType<typeof vi.fn>;
  insert: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
  limit: ReturnType<typeof vi.fn>;
};

export type SupabaseClientMock = {
  from: ReturnType<typeof vi.fn>;
  channel: ReturnType<typeof vi.fn>;
  removeChannel: ReturnType<typeof vi.fn>;
  storage: {
    from: ReturnType<typeof vi.fn>;
  };
};

export const createQueryBuilder = (): QueryBuilderMock => {
  const builder: QueryBuilderMock = {
    select: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({ data: null, error: null }),
    insert: vi.fn().mockResolvedValue({ data: null, error: null }),
    update: vi.fn().mockResolvedValue({ data: null, error: null }),
    limit: vi.fn().mockReturnThis(),
  };

  return builder;
};

const createChannelInstance = () => {
  const channel = {
    on: vi.fn().mockReturnThis(),
    subscribe: vi.fn(),
  };
  channel.subscribe.mockReturnValue(channel);
  return channel;
};

const createStorageBucket = () => ({
    upload: vi.fn(),
    getPublicUrl: vi.fn().mockReturnValue({ data: { publicUrl: '' } }),
  });

export const createSupabaseClientMock = () => {
  const channelInstance = createChannelInstance();
  const storageBucket = createStorageBucket();

  return {
    from: vi.fn(),
    channel: vi.fn().mockReturnValue(channelInstance),
    removeChannel: vi.fn(),
    storage: {
      from: vi.fn().mockReturnValue(storageBucket),
    },
  };
};

export const resetSupabaseClientMock = (mock: SupabaseClientMock) => {
  mock.from.mockReset();
  mock.channel.mockReset();
  mock.channel.mockReturnValue(createChannelInstance());
  mock.removeChannel.mockReset();
  mock.storage.from.mockReset();
  mock.storage.from.mockReturnValue(createStorageBucket());
};

