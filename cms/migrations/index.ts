import * as migration_20261214_044129_initial from './20261214_044129_initial';

export const migrations = [
  {
    up: migration_20261214_044129_initial.up,
    down: migration_20261214_044129_initial.down,
    name: '20261214_044129_initial'
  },
];
