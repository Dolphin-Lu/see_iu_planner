import 'server-only';
import { Redis } from '@upstash/redis';
import type { KeyValueStore, SetOptions } from './KeyValueStore';

export class RedisStore implements KeyValueStore {
  private readonly redis: Redis;

  constructor(url: string, token: string) {
    this.redis = new Redis({ url, token });
  }

  async get<T>(key: string): Promise<T | null> {
    const value = await this.redis.get<T>(key);
    return value;
  }

  async set(key: string, value: unknown, options?: SetOptions): Promise<void> {
    if (options && options.ex) {
      await this.redis.set(key, value, { ex: options.ex });
      return;
    }
    await this.redis.set(key, value);
  }

  async del(key: string): Promise<void> {
    await this.redis.del(key);
  }

  async sadd(key: string, member: string): Promise<void> {
    await this.redis.sadd(key, member);
  }

  async srem(key: string, member: string): Promise<void> {
    await this.redis.srem(key, member);
  }

  async smembers(key: string): Promise<string[]> {
    const members = await this.redis.smembers(key);
    return members;
  }
}
