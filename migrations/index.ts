import * as migration_20261209_181456_initial from './20261209_181456_initial'
import * as migration_20261209_181500_seed_categories from './20261209_181500_seed_categories'
import * as migration_20261209_182259_media from './20261209_182259_media'
import * as migration_20261209_184717_posts from './20261209_184717_posts'
import * as migration_20261210_021516_forms from './20261210_021516_forms'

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
  {
    up: migration_20261209_182259_media.up,
    down: migration_20261209_182259_media.down,
    name: '20261209_182259_media',
  },
  {
    up: migration_20261209_184717_posts.up,
    down: migration_20261209_184717_posts.down,
    name: '20261209_184717_posts',
  },
  {
    up: migration_20261210_021516_forms.up,
    down: migration_20261210_021516_forms.down,
    name: '20261210_021516_forms',
  },
]
