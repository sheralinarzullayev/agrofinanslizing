import * as migration_20261214_044129_initial from './20261214_044129_initial';
import * as migration_20261214_053420_shareholders from './20261214_053420_shareholders';
import * as migration_20261214_064353_site_photos from './20261214_064353_site_photos';
import * as migration_20261214_085917_remove_calculator from './20261214_085917_remove_calculator';
import * as migration_20261214_090731_remove_fuel_compare from './20261214_090731_remove_fuel_compare';
import * as migration_20261214_123123_legacy_files from './20261214_123123_legacy_files';
import * as migration_20261214_144240_site_texts from './20261214_144240_site_texts';
import * as migration_20261215_040316_partners from './20261215_040316_partners';
import * as migration_20261215_041859_partners_speed from './20261215_041859_partners_speed';
import * as migration_20261215_114604_tr_fields from './20261215_114604_tr_fields';
import * as migration_20261215_131930_openinfo_docs from './20261215_131930_openinfo_docs';
import * as migration_20261215_143711_decorations from './20261215_143711_decorations';
import * as migration_20261216_060012_progress_bar from './20261216_060012_progress_bar';
import * as migration_20261216_062146_license_file from './20261216_062146_license_file';
import * as migration_20261224_200824_alphabet from './20261224_200824_alphabet';
import * as migration_20261224_202144_home_blocks from './20261224_202144_home_blocks';
import * as migration_20261224_202603_page_blocks from './20261224_202603_page_blocks';
import * as migration_20261224_211918_site_extras from './20261224_211918_site_extras';
import * as migration_20261224_212656_hayit from './20261224_212656_hayit';
import * as migration_20261224_214821_managers_health from './20261224_214821_managers_health';
import * as migration_20261225_083058_audit_glossary from './20261225_083058_audit_glossary';
import * as migration_20261225_084747_dividends_org from './20261225_084747_dividends_org';
import * as migration_20261225_090354_fun_preview_audit from './20261225_090354_fun_preview_audit';
import * as migration_20261225_093140_lights_progress from './20261225_093140_lights_progress';
import * as migration_20261225_094350_sun_season_tilt from './20261225_094350_sun_season_tilt';
import * as migration_20261225_095128_drive_car_photo from './20261225_095128_drive_car_photo';
import * as migration_20261225_102015_down_percent from './20261225_102015_down_percent';
import * as migration_20261225_102453_lease_term from './20261225_102453_lease_term';
import * as migration_20261225_104335_remove_agro from './20261225_104335_remove_agro';
import * as migration_20261228_143909_sh_zip_archive from './20261228_143909_sh_zip_archive';
import * as migration_20261228_151605_batch_quarters_results from './20261228_151605_batch_quarters_results';
import * as migration_20261229_065825_did_you_know from './20261229_065825_did_you_know';
import * as migration_20261229_071148_howto_jubilee_export from './20261229_071148_howto_jubilee_export';
import * as migration_20261229_111028_pwa_texts from './20261229_111028_pwa_texts';
import * as migration_20261229_113514_publish_at_csp from './20261229_113514_publish_at_csp';

export const migrations = [
  {
    up: migration_20261214_044129_initial.up,
    down: migration_20261214_044129_initial.down,
    name: '20261214_044129_initial',
  },
  {
    up: migration_20261214_053420_shareholders.up,
    down: migration_20261214_053420_shareholders.down,
    name: '20261214_053420_shareholders',
  },
  {
    up: migration_20261214_064353_site_photos.up,
    down: migration_20261214_064353_site_photos.down,
    name: '20261214_064353_site_photos',
  },
  {
    up: migration_20261214_085917_remove_calculator.up,
    down: migration_20261214_085917_remove_calculator.down,
    name: '20261214_085917_remove_calculator',
  },
  {
    up: migration_20261214_090731_remove_fuel_compare.up,
    down: migration_20261214_090731_remove_fuel_compare.down,
    name: '20261214_090731_remove_fuel_compare',
  },
  {
    up: migration_20261214_123123_legacy_files.up,
    down: migration_20261214_123123_legacy_files.down,
    name: '20261214_123123_legacy_files',
  },
  {
    up: migration_20261214_144240_site_texts.up,
    down: migration_20261214_144240_site_texts.down,
    name: '20261214_144240_site_texts',
  },
  {
    up: migration_20261215_040316_partners.up,
    down: migration_20261215_040316_partners.down,
    name: '20261215_040316_partners',
  },
  {
    up: migration_20261215_041859_partners_speed.up,
    down: migration_20261215_041859_partners_speed.down,
    name: '20261215_041859_partners_speed',
  },
  {
    up: migration_20261215_114604_tr_fields.up,
    down: migration_20261215_114604_tr_fields.down,
    name: '20261215_114604_tr_fields',
  },
  {
    up: migration_20261215_131930_openinfo_docs.up,
    down: migration_20261215_131930_openinfo_docs.down,
    name: '20261215_131930_openinfo_docs',
  },
  {
    up: migration_20261215_143711_decorations.up,
    down: migration_20261215_143711_decorations.down,
    name: '20261215_143711_decorations',
  },
  {
    up: migration_20261216_060012_progress_bar.up,
    down: migration_20261216_060012_progress_bar.down,
    name: '20261216_060012_progress_bar',
  },
  {
    up: migration_20261216_062146_license_file.up,
    down: migration_20261216_062146_license_file.down,
    name: '20261216_062146_license_file',
  },
  {
    up: migration_20261224_200824_alphabet.up,
    down: migration_20261224_200824_alphabet.down,
    name: '20261224_200824_alphabet',
  },
  {
    up: migration_20261224_202144_home_blocks.up,
    down: migration_20261224_202144_home_blocks.down,
    name: '20261224_202144_home_blocks',
  },
  {
    up: migration_20261224_202603_page_blocks.up,
    down: migration_20261224_202603_page_blocks.down,
    name: '20261224_202603_page_blocks',
  },
  {
    up: migration_20261224_211918_site_extras.up,
    down: migration_20261224_211918_site_extras.down,
    name: '20261224_211918_site_extras',
  },
  {
    up: migration_20261224_212656_hayit.up,
    down: migration_20261224_212656_hayit.down,
    name: '20261224_212656_hayit',
  },
  {
    up: migration_20261224_214821_managers_health.up,
    down: migration_20261224_214821_managers_health.down,
    name: '20261224_214821_managers_health',
  },
  {
    up: migration_20261225_083058_audit_glossary.up,
    down: migration_20261225_083058_audit_glossary.down,
    name: '20261225_083058_audit_glossary',
  },
  {
    up: migration_20261225_084747_dividends_org.up,
    down: migration_20261225_084747_dividends_org.down,
    name: '20261225_084747_dividends_org',
  },
  {
    up: migration_20261225_090354_fun_preview_audit.up,
    down: migration_20261225_090354_fun_preview_audit.down,
    name: '20261225_090354_fun_preview_audit',
  },
  {
    up: migration_20261225_093140_lights_progress.up,
    down: migration_20261225_093140_lights_progress.down,
    name: '20261225_093140_lights_progress',
  },
  {
    up: migration_20261225_094350_sun_season_tilt.up,
    down: migration_20261225_094350_sun_season_tilt.down,
    name: '20261225_094350_sun_season_tilt',
  },
  {
    up: migration_20261225_095128_drive_car_photo.up,
    down: migration_20261225_095128_drive_car_photo.down,
    name: '20261225_095128_drive_car_photo',
  },
  {
    up: migration_20261225_102015_down_percent.up,
    down: migration_20261225_102015_down_percent.down,
    name: '20261225_102015_down_percent',
  },
  {
    up: migration_20261225_102453_lease_term.up,
    down: migration_20261225_102453_lease_term.down,
    name: '20261225_102453_lease_term',
  },
  {
    up: migration_20261225_104335_remove_agro.up,
    down: migration_20261225_104335_remove_agro.down,
    name: '20261225_104335_remove_agro',
  },
  {
    up: migration_20261228_143909_sh_zip_archive.up,
    down: migration_20261228_143909_sh_zip_archive.down,
    name: '20261228_143909_sh_zip_archive',
  },
  {
    up: migration_20261228_151605_batch_quarters_results.up,
    down: migration_20261228_151605_batch_quarters_results.down,
    name: '20261228_151605_batch_quarters_results',
  },
  {
    up: migration_20261229_065825_did_you_know.up,
    down: migration_20261229_065825_did_you_know.down,
    name: '20261229_065825_did_you_know',
  },
  {
    up: migration_20261229_071148_howto_jubilee_export.up,
    down: migration_20261229_071148_howto_jubilee_export.down,
    name: '20261229_071148_howto_jubilee_export',
  },
  {
    up: migration_20261229_111028_pwa_texts.up,
    down: migration_20261229_111028_pwa_texts.down,
    name: '20261229_111028_pwa_texts',
  },
  {
    up: migration_20261229_113514_publish_at_csp.up,
    down: migration_20261229_113514_publish_at_csp.down,
    name: '20261229_113514_publish_at_csp'
  },
];
