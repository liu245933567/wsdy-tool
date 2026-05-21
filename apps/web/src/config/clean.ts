import { TableCleanParamSchema } from '@wdt/schema';

export const EQU_RANK_LIST: TableCleanParamSchema[] = [
  {
    databaseTag: 'mdb',
    tableName: 'rank_item_info',
  },
  {
    databaseTag: 'gddb',
    tableName: 'rank_item_info',
  },
];

export const PET_RANK_LIST: TableCleanParamSchema[] = [
  {
    databaseTag: 'mdb',
    tableName: 'rank_pet_info',
  },
  {
    databaseTag: 'gddb',
    tableName: 'rank_pet_info',
  },
];

export const CHAR_RANK_LIST: TableCleanParamSchema[] = [
  {
    databaseTag: 'mdb',
    tableName: 'rank_char_info',
  },
  {
    databaseTag: 'gddb',
    tableName: 'rank_char_info',
  },
];

export const LOG_TABLE_LIST: TableCleanParamSchema[] = [
  {
    databaseTag: 'adb',
    tableName: 'cost_log',
  },
  {
    databaseTag: 'adb',
    tableName: 'credit_log',
  },
  {
    databaseTag: 'ldb',
    tableName: '*',
  },
  {
    databaseTag: 'sldb',
    tableName: '*',
  },
];

/**
 * 删档
 */
export const CLEAN_ALL: TableCleanParamSchema[] = [
  { databaseTag: 'sdk', tableName: '*' },
  { databaseTag: 'ddb', tableName: '*' },
  { databaseTag: 'gddb', tableName: '*' },
  { databaseTag: 'gsdb', tableName: '*' },
  { databaseTag: 'ldb', tableName: '*' },
  { databaseTag: 'mdb', tableName: '*' },
  { databaseTag: 'sdb', tableName: '*' },
  { databaseTag: 'sldb', tableName: '*' },
  { databaseTag: 'tdb', tableName: '*' },
  { databaseTag: 'adb', tableName: 'account' },
  { databaseTag: 'adb', tableName: 'charge_order' },
  { databaseTag: 'adb', tableName: 'cost_log' },
  { databaseTag: 'adb', tableName: 'credit_log' },
];
