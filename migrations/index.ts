import * as migration_20260804_194607_initial from './20260804_194607_initial';

export const migrations = [
  {
    up: migration_20260804_194607_initial.up,
    down: migration_20260804_194607_initial.down,
    name: '20260804_194607_initial'
  },
];
