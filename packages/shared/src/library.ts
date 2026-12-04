import type { LibraryItem } from './types'

/** Mirror of supabase/migrations/*_category_library.sql — used for offline search and onboarding. */
export const CATEGORY_LIBRARY: readonly LibraryItem[] = [
  {
    id: 'lunch',
    label: 'Lunch',
    icon: 'lunch',
    default_amount: 8,
    keywords: 'meal dreke dreka',
    sort: 1,
  },
  {
    id: 'fuel',
    label: 'Fuel',
    icon: 'fuel',
    default_amount: 20,
    keywords: 'gas petrol benzin nafte diesel',
    sort: 2,
  },
  {
    id: 'coffee',
    label: 'Coffee',
    icon: 'coffee',
    default_amount: 2,
    keywords: 'kafe espresso cafe',
    sort: 3,
  },
  {
    id: 'tools',
    label: 'Tools',
    icon: 'tools',
    default_amount: 15,
    keywords: 'hardware vegla',
    sort: 4,
  },
  {
    id: 'snacks',
    label: 'Snacks',
    icon: 'snacks',
    default_amount: 3,
    keywords: 'chips sweets',
    sort: 5,
  },
  {
    id: 'ride',
    label: 'Bus',
    icon: 'ride',
    default_amount: 2,
    keywords: 'transport taxi tram autobus',
    sort: 6,
  },
  {
    id: 'food',
    label: 'Eating out',
    icon: 'food',
    default_amount: 12,
    keywords: 'restaurant dinner pizza ushqim',
    sort: 7,
  },
  {
    id: 'groceries',
    label: 'Groceries',
    icon: 'groceries',
    default_amount: 30,
    keywords: 'market supermarket',
    sort: 8,
  },
  {
    id: 'cigarettes',
    label: 'Cigarettes',
    icon: 'cigarettes',
    default_amount: 4,
    keywords: 'cigarette cigar cigars smoke smoking tobacco vape duhan cigare',
    sort: 9,
  },
  {
    id: 'drinks',
    label: 'Drinks',
    icon: 'drinks',
    default_amount: 5,
    keywords: 'beer bar alcohol pije birre',
    sort: 10,
  },
  {
    id: 'gym',
    label: 'Gym',
    icon: 'gym',
    default_amount: 25,
    keywords: 'fitness sport palester',
    sort: 11,
  },
  {
    id: 'phone',
    label: 'Phone top-up',
    icon: 'phone',
    default_amount: 10,
    keywords: 'mobile credit telefon',
    sort: 12,
  },
  {
    id: 'pets',
    label: 'Pets',
    icon: 'pets',
    default_amount: 12,
    keywords: 'dog cat vet qen mace',
    sort: 13,
  },
  {
    id: 'gift',
    label: 'Gifts',
    icon: 'gift',
    default_amount: 20,
    keywords: 'present dhurate birthday',
    sort: 14,
  },
  {
    id: 'haircut',
    label: 'Haircut',
    icon: 'haircut',
    default_amount: 8,
    keywords: 'barber berber salon',
    sort: 15,
  },
  {
    id: 'medicine',
    label: 'Pharmacy',
    icon: 'medicine',
    default_amount: 8,
    keywords: 'medicine farmaci pills',
    sort: 16,
  },
  {
    id: 'clothes',
    label: 'Clothes',
    icon: 'clothes',
    default_amount: 30,
    keywords: 'shirt shoes rroba',
    sort: 17,
  },
  {
    id: 'parking',
    label: 'Parking',
    icon: 'parking',
    default_amount: 2,
    keywords: 'park garage',
    sort: 18,
  },
  {
    id: 'rent',
    label: 'Rent',
    icon: 'rent',
    default_amount: 300,
    keywords: 'house apartment qira',
    sort: 19,
  },
  {
    id: 'books',
    label: 'Books',
    icon: 'books',
    default_amount: 12,
    keywords: 'school study libra',
    sort: 20,
  },
  {
    id: 'fun',
    label: 'Fun',
    icon: 'fun',
    default_amount: 10,
    keywords: 'cinema games party',
    sort: 21,
  },
  {
    id: 'kids',
    label: 'Kids',
    icon: 'kids',
    default_amount: 10,
    keywords: 'children femije',
    sort: 22,
  },
  {
    id: 'bills',
    label: 'Bills',
    icon: 'bills',
    default_amount: 40,
    keywords: 'electricity water internet fatura',
    sort: 23,
  },
  {
    id: 'laptop',
    label: 'Software',
    icon: 'laptop',
    default_amount: 20,
    keywords: 'apps subscription',
    sort: 24,
  },
  {
    id: 'gear',
    label: 'Gear',
    icon: 'gear',
    default_amount: 50,
    keywords: 'camera equipment',
    sort: 25,
  },
  {
    id: 'bag',
    label: 'Client meal',
    icon: 'bag',
    default_amount: 15,
    keywords: 'business work',
    sort: 26,
  },
]

export const CUSTOM_CATEGORY_ICON = 'tag'
export const CUSTOM_CATEGORY_AMOUNT = 5

/** "drekë" → "dreke": lower-case and strip accents so Albanian search works without diacritics. */
export const normalize = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

/** Inactive library items matching the query by label or EN/SQ keywords. */
export function searchLibrary(
  query: string,
  library: readonly LibraryItem[],
  activeIds: ReadonlySet<string>,
): LibraryItem[] {
  const q = normalize(query.trim())
  return library.filter(
    (l) => !activeIds.has(l.id) && (!q || normalize(`${l.label} ${l.keywords}`).includes(q)),
  )
}

/** Usual-amount stepper: 1 under 20, 5 under 100, 10 above. */
export const amountStep = (amount: number): number => (amount < 20 ? 1 : amount < 100 ? 5 : 10)
