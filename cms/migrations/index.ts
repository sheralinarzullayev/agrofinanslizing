import * as migration_20261214_044129_initial from './20261214_044129_initial';
import * as migration_20261214_053420_shareholders from './20261214_053420_shareholders';

export const migrations = [
  {
    up: migration_20261214_044129_initial.up,
    down: migration_20261214_044129_initial.down,
    name: '20261214_044129_initial',
  },
  {
    up: migration_20261214_053420_shareholders.up,
    down: migration_20261214_053420_shareholders.down,
    name: '20261214_053420_shareholders'
  },
];
