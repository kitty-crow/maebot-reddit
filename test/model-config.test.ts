import { expect, test } from 'bun:test';
import { redditDmConfig, redditModerationConfig } from '../src/env.ts';

test('Reddit defaults to Luna and migrates legacy model settings', () => {
  const keys = [
    'OPENAI_API_KEY', 'REDDIT_MAE_PERSONA', 'REDDIT_DM_ENABLED',
    'REDDIT_MODERATION_ENABLED', 'REDDIT_DM_MODEL', 'REDDIT_DM_EFFORT',
    'REDDIT_MODERATION_MODEL', 'REDDIT_MODERATION_EFFORT',
  ];
  const saved = keys.map(key => [key, process.env[key]] as const);
  try {
    for (const key of keys) delete process.env[key];
    process.env['OPENAI_API_KEY'] = 'test';
    process.env['REDDIT_MAE_PERSONA'] = 'Mae';
    process.env['REDDIT_DM_ENABLED'] = 'true';
    process.env['REDDIT_MODERATION_ENABLED'] = 'true';
    expect(redditDmConfig()?.replyAi).toEqual({ key: 'test', model: 'gpt-6-luna', effort: 'low' });
    expect(redditModerationConfig()?.ai).toEqual({ key: 'test', model: 'gpt-6-luna', effort: 'low' });
    process.env['REDDIT_DM_MODEL'] = 'gpt-5.6-luna';
    process.env['REDDIT_DM_EFFORT'] = 'high';
    process.env['REDDIT_MODERATION_MODEL'] = 'gpt-5-nano';
    process.env['REDDIT_MODERATION_EFFORT'] = 'low';
    expect(redditDmConfig()?.replyAi).toEqual({ key: 'test', model: 'gpt-6-luna', effort: 'high' });
    expect(redditModerationConfig()?.ai).toEqual({ key: 'test', model: 'gpt-6-luna', effort: 'none' });
    process.env['REDDIT_MODERATION_MODEL'] = 'gpt-6-luna';
    process.env['REDDIT_MODERATION_EFFORT'] = 'minimal';
    expect(redditModerationConfig()?.ai.effort).toBe('none');
  } finally {
    for (const [key, value] of saved) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
