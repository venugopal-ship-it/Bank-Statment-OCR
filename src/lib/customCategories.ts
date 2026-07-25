import { CustomCategory } from '../types';

export const INITIAL_CUSTOM_CATEGORIES: CustomCategory[] = [
  {
    id: 'cat_custom_1',
    name: 'SaaS & Cloud Infrastructure',
    taxCode: 'SCH-C-27a',
    schedule: 'Schedule C',
    description: 'Cloud hosting, domain renewals, API subscriptions, developer tools',
    color: 'purple',
    isCustom: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cat_custom_2',
    name: 'Client Perks & Team Hospitality',
    taxCode: 'SCH-C-24b',
    schedule: 'Schedule C',
    description: 'Client coffee meetings, catered lunches, team dinners, gift cards',
    color: 'amber',
    isCustom: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cat_custom_3',
    name: 'Hardware & Workstation Gear',
    taxCode: 'SCH-C-22',
    schedule: 'Schedule C',
    description: 'Laptops, monitors, ergonomic desks, peripheral cables',
    color: 'indigo',
    isCustom: true,
    createdAt: new Date().toISOString(),
  },
];
