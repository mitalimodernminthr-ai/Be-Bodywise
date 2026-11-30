import type { GoalId, ProductId, SkinType } from '../data/products';

export type Outdoors = 'rarely' | 'sometimes' | 'daily';
export type ShowerTime = 'morning' | 'night';
export type RoutineStyle = 'never-forget' | 'forget-rushed' | 'when-needed';
export type Mood = 1 | 2 | 3 | 4 | 5;
export type Stress = 'low' | 'medium' | 'high';
export type Sun = 'none' | 'some' | 'lots';

/** One product in her routine. */
export interface RoutineItem {
  id: ProductId;
  sizeIndex: number; // index into product.sizes
  bottleFill: number; // 1 = brand new, 0.75, 0.5
  startDate?: string; // when she started this product (added later = its own week 1)
}

export interface Profile {
  /** Main product (first one she picked). Kept for older saved data. */
  productId: ProductId;
  /** Every product she uses for this goal. Older saved data won't have it. */
  products?: RoutineItem[];
  goalId: GoalId; // main goal (first picked)
  goalIds?: GoalId[]; // every goal she picked. Older saved data won't have it.
  skinType: SkinType;
  outdoors: Outdoors;
  showerTime: ShowerTime;
  routineStyle: RoutineStyle;
  startDate: string; // YYYY-MM-DD
  sizeIndex: number; // index into product.sizes
  bottleFill: number; // 1 = brand new, 0.75, 0.5
  createdAt: string;
}

export interface DayLog {
  date: string;
  used?: boolean; // did any part of her routine today
  usedIds?: ProductId[]; // which products (older data: missing = all)
  water?: number; // glasses 0–10
  sleep?: number; // hours
  mood?: Mood;
  stress?: Stress;
  sun?: Sun;
  period?: boolean;
}

export interface WeekCheckin {
  week: number; // 0 = baseline
  rating: number; // 1–5, for the main goal
  ratings?: Partial<Record<GoalId, number>>; // one rating per goal
  date: string;
  sample?: boolean;
}

export interface AppState {
  profile: Profile | null;
  logs: Record<string, DayLog>;
  checkins: WeekCheckin[];
  isDemo: boolean;
  demoBannerDismissed: boolean;
  sampleRequested: boolean;
  reorders: number;
  refills?: Partial<Record<ProductId, number>>; // mock refills per product
  celebrated: number[]; // streak milestones already celebrated
  tourDone?: boolean; // the 3-step demo tour has been seen
}

export const EMPTY_STATE: AppState = {
  profile: null,
  logs: {},
  checkins: [],
  isDemo: false,
  demoBannerDismissed: false,
  sampleRequested: false,
  reorders: 0,
  celebrated: [],
};
