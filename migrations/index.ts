import * as migration_20261209_181456_initial from './20261209_181456_initial'
import * as migration_20261209_181500_seed_categories from './20261209_181500_seed_categories'

export const migrations = [
  {
    up: migration_20261209_181456_initial.up,
    down: migration_20261209_181456_initial.down,
    name: '20261209_181456_initial',
  },
  {
    up: migration_20261209_181500_seed_categories.up,
    down: migration_20261209_181500_seed_categories.down,
    name: '20261209_181500_seed_categories',
  },
]
