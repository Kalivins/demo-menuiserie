import * as migration_20260804_194607_initial from './20260804_194607_initial';
import * as migration_20260805_232704_textes from './20260805_232704_textes';
import * as migration_20260806_120412_photos_masquee from './20260806_120412_photos_masquee';
import * as migration_20260806_200958_images_du_site from './20260806_200958_images_du_site';
import * as migration_20260807_001720_palier_800 from './20260807_001720_palier_800';
import * as migration_20260807_175625_photos_couleur from './20260807_175625_photos_couleur';
import * as migration_20260808_200244_questions from './20260808_200244_questions';

export const migrations = [
  {
    up: migration_20260804_194607_initial.up,
    down: migration_20260804_194607_initial.down,
    name: '20260804_194607_initial',
  },
  {
    up: migration_20260805_232704_textes.up,
    down: migration_20260805_232704_textes.down,
    name: '20260805_232704_textes',
  },
  {
    up: migration_20260806_120412_photos_masquee.up,
    down: migration_20260806_120412_photos_masquee.down,
    name: '20260806_120412_photos_masquee',
  },
  {
    up: migration_20260806_200958_images_du_site.up,
    down: migration_20260806_200958_images_du_site.down,
    name: '20260806_200958_images_du_site',
  },
  {
    up: migration_20260807_001720_palier_800.up,
    down: migration_20260807_001720_palier_800.down,
    name: '20260807_001720_palier_800',
  },
  {
    up: migration_20260807_175625_photos_couleur.up,
    down: migration_20260807_175625_photos_couleur.down,
    name: '20260807_175625_photos_couleur',
  },
  {
    up: migration_20260808_200244_questions.up,
    down: migration_20260808_200244_questions.down,
    name: '20260808_200244_questions'
  },
];
