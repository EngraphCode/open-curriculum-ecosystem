/**
 * Unit tests for rate limit configuration.
 *
 * Tests PURE functions only - no IO, no side effects, no mocks.
 */

import { describe, it, expect } from 'vitest';
import {
  createRateLimitConfig,
  calculateDelay,
  DEFAULT_RATE_LIMIT_CONFIG,
  type RateLimitConfig,
} from './rate-limit-config';

const now = (): number => 1000;

describe('rate-limit-config', () => {
  describe('DEFAULT_RATE_LIMIT_CONFIG', () => {
    it('should have sensible defaults', () => {
      expect(DEFAULT_RATE_LIMIT_CONFIG.enabled).toBe(true);
      expect(DEFAULT_RATE_LIMIT_CONFIG.minRequestInterval).toBe(100);
      expect(DEFAULT_RATE_LIMIT_CONFIG.maxRequestsPerSecond).toBe(10);
    });

    it('should be readonly', () => {
      expect(Object.isFrozen(DEFAULT_RATE_LIMIT_CONFIG)).toBe(true);
    });
  });

  describe('createRateLimitConfig', () => {
    it('should return default config when no overrides provided', () => {
      const config = createRateLimitConfig();
      expect(config).toEqual(DEFAULT_RATE_LIMIT_CONFIG);
    });

    it('should override enabled flag', () => {
      const config = createRateLimitConfig({ enabled: false });
      expect(config.enabled).toBe(false);
      expect(config.minRequestInterval).toBe(100);
      expect(config.maxRequestsPerSecond).toBe(10);
    });

    it('should override minRequestInterval', () => {
      const config = createRateLimitConfig({ minRequestInterval: 200 });
      expect(config.enabled).toBe(true);
      expect(config.minRequestInterval).toBe(200);
      expect(config.maxRequestsPerSecond).toBe(10);
    });

    it('should override maxRequestsPerSecond', () => {
      const config = createRateLimitConfig({ maxRequestsPerSecond: 5 });
      expect(config.enabled).toBe(true);
      expect(config.minRequestInterval).toBe(100);
      expect(config.maxRequestsPerSecond).toBe(5);
    });

    it('should override multiple properties', () => {
      const config = createRateLimitConfig({
        enabled: false,
        minRequestInterval: 500,
        maxRequestsPerSecond: 2,
      });
      expect(config.enabled).toBe(false);
      expect(config.minRequestInterval).toBe(500);
      expect(config.maxRequestsPerSecond).toBe(2);
    });

    it('should not mutate the defaults', () => {
      const before = { ...DEFAULT_RATE_LIMIT_CONFIG };
      createRateLimitConfig({ enabled: false });
      expect(DEFAULT_RATE_LIMIT_CONFIG).toEqual(before);
    });
  });

  describe('calculateDelay', () => {
    const config: RateLimitConfig = {
      enabled: true,
      minRequestInterval: 100,
      maxRequestsPerSecond: 10,
    };

    it('should return 0 when rate limiting is disabled', () => {
      const disabledConfig = { ...config, enabled: false };
      const delay = calculateDelay(950, disabledConfig, now);
      expect(delay).toBe(0);
    });

    it('should return 0 when enough time has elapsed', () => {
      const delay = calculateDelay(900, config, now);
      expect(delay).toBe(0);
    });

    it('should return 0 when more than enough time has elapsed', () => {
      const delay = calculateDelay(800, config, now);
      expect(delay).toBe(0);
    });

    it('should calculate delay when not enough time has elapsed', () => {
      const delay = calculateDelay(970, config, now);
      expect(delay).toBe(70);
    });

    it('should calculate delay correctly at various time points', () => {
      expect(calculateDelay(999, config, now)).toBe(99);
      expect(calculateDelay(950, config, now)).toBe(50);
      expect(calculateDelay(901, config, now)).toBe(1);
    });

    it('should handle lastRequestTime of 0 (no previous request)', () => {
      const delay = calculateDelay(0, config, now);
      expect(delay).toBe(0);
    });

    it('should respect different minRequestInterval values', () => {
      const slowConfig = { ...config, minRequestInterval: 500 };
      const lastRequest = now() - 100;
      const delay = calculateDelay(lastRequest, slowConfig, now);
      expect(delay).toBe(400); // need 400ms more (500 - 100)
    });
  });
});
