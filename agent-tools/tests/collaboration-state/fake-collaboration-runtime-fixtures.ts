import { type CoordinationHomeResolver } from '../../src/collaboration-state/cli-runtime';

/** Resolver fake that exposes every invocation cwd to its test. */
export function createCapturingCoordinationHomeResolver(result: string): {
  readonly calls: string[];
  readonly resolve: CoordinationHomeResolver;
} {
  const calls: string[] = [];
  return {
    calls,
    resolve: (cwd) => {
      calls.push(cwd);
      return result;
    },
  };
}
