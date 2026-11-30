// =====================================================================
// ALL PRODUCT CONTENT LIVES HERE — edit copy, timelines, tips & FAQs here.
// Timelines are typical ranges based on how these ingredients work.
// They are not promises — results vary from person to person.
// =====================================================================

export type CategoryId = 'hair' | 'body' | 'underarm' | 'face' | 'nutrition' | 'pcos';

export type ProductId =
  // Hair care
  | 'biotin' | 'rosemarySerum' | 'advancedSerum' | 'hairCombo' | 'postPregnancy' | 'dandruffSerum' | 'ketoShampoo' | 'keratinShampoo'
  // Body care
  | 'bodywash' | 'bodywashCeramide' | 'ahaWash' | 'lotion' | 'scrub'
  // Underarm care
  | 'rollon' | 'rollon6'
  // Face & sun care
  | 'toneSerum' | 'wrinkleSerum' | 'lipCare' | 'faceSunscreen' | 'sunscreen'
  // Nutrition gummies
  | 'glutathione' | 'skinHealth' | 'multivitamin' | 'magnesium'
  // PCOS / hormonal
  | 'pcos';

export type GoalId =
  | 'pigmentation' | 'odour' | 'tan' | 'dryness' | 'acne' | 'strawberry' | 'uneven'
  | 'hairfall' | 'hairgrowth' | 'dandruff' | 'postpartum' | 'breakage'
  | 'glow' | 'wrinkles' | 'lips' | 'sleep' | 'stress' | 'nutrition' | 'cycle';

export type SkinType = 'dry' | 'oily' | 'combination' | 'sensitive' | 'acne';
export type Shape = 'rollon' | 'tube' | 'pump' | 'jar' | 'bottle' | 'dropper' | 'gummies' | 'capsules' | 'stick';
/** What the "Is this normal?" checker and the photo check-in are tuned for. */
export type Kind = 'skin' | 'scalp' | 'supplement';
export type SymptomId =
  | 'tingling' | 'dryness' | 'redness' | 'itching' | 'darkening' | 'nochange'
  | 'shedding' | 'greasy' | 'stomach' | 'breakouts' | 'allergy';

export interface Phase {
  from: number; // week (1-based, inclusive)
  to: number;
  title: string;
  expected: string;
  normal: string[];
  notNormal: string[];
}

export interface BottleSize {
  label: string;
  uses: number; // approx. uses / servings per pack
}

export interface Nudge {
  question: string;
  yesLabel: string;
  noLabel: string;
  yesReply: string;
  noReply: string;
}

export interface Category {
  id: CategoryId;
  label: string;
  emoji: string;
  blurb: string;
  tint: string;
}

export interface Product {
  id: ProductId;
  category: CategoryId;
  name: string;
  short: string;
  shape: Shape;
  tint: string;
  oneLiner: string;
  goals: GoalId[];
  kind: Kind;
  /** Target uses per week. 7 = daily. Consistency is measured against this. */
  perWeek: number;
  /** "I used it today" vs "I took it today". */
  action: 'used' | 'took';
  container: string; // "bottle", "pack", "jar"…
  totalWeeks: number;
  keyIngredient: string;
  science: string;
  howToUse: string;
  sizes: BottleSize[];
  isAcid: boolean;
  nudge: Nudge;
  phases: Phase[];
  pairsWith: ProductId;
  pairWhy: string;
  /** Hint shown on the photo check-in. null = photos don't make sense, rating only. */
  photoHint: string | null;
  note?: string; // extra honest note shown on the product
}

export interface Goal {
  id: GoalId;
  label: string;
  emoji: string;
  ratingQuestion: string; // 1–5 self-rating, 5 = best
  ratingLow: string;
  ratingHigh: string;
  visibleFrom: number; // week when changes typically start showing
  visibleTo: number; // week when the bigger changes usually show by
}

// ---------------------------------------------------------------------
// CATEGORIES (the first thing she picks)
// ---------------------------------------------------------------------
export const CATEGORIES: Category[] = [
  { id: 'hair', label: 'Hair care', emoji: '💇‍♀️', blurb: 'Hair fall, growth, dandruff', tint: '#F3E3D3' },
  { id: 'body', label: 'Body care', emoji: '🧴', blurb: 'Body acne, texture, dryness', tint: '#DCEBDF' },
  { id: 'underarm', label: 'Underarm care', emoji: '🌸', blurb: 'Dark underarms, odour', tint: '#F6D5D0' },
  { id: 'face', label: 'Face & sun care', emoji: '☀️', blurb: 'Tone, lines, lips, SPF', tint: '#FBE3C8' },
  { id: 'nutrition', label: 'Nutrition gummies', emoji: '🍬', blurb: 'Glow, sleep, daily nutrition', tint: '#EFE1F0' },
  { id: 'pcos', label: 'PCOS / hormonal', emoji: '🌙', blurb: 'Cycle & hormonal balance', tint: '#E4EEF2' },
];

// ---------------------------------------------------------------------
// GOALS
// ---------------------------------------------------------------------
export const GOALS: Record<GoalId, Goal> = {
  pigmentation: { id: 'pigmentation', label: 'Dark patches / pigmentation', emoji: '🌗', ratingQuestion: 'How even does the area look this week?', ratingLow: 'Very patchy', ratingHigh: 'Really even', visibleFrom: 6, visibleTo: 12 },
  odour: { id: 'odour', label: 'Body odour', emoji: '🌿', ratingQuestion: 'How fresh do you feel by the end of the day?', ratingLow: 'Not fresh', ratingHigh: 'Fresh all day', visibleFrom: 1, visibleTo: 3 },
  tan: { id: 'tan', label: 'Tan', emoji: '☀️', ratingQuestion: 'How visible is your tan this week?', ratingLow: 'Very visible', ratingHigh: 'Barely there', visibleFrom: 4, visibleTo: 10 },
  dryness: { id: 'dryness', label: 'Dry / flaky skin', emoji: '💧', ratingQuestion: 'How soft and comfortable does your skin feel?', ratingLow: 'Rough & tight', ratingHigh: 'Soft & smooth', visibleFrom: 1, visibleTo: 4 },
  acne: { id: 'acne', label: 'Body acne', emoji: '🫧', ratingQuestion: 'How clear does the area look this week?', ratingLow: 'Lots of bumps', ratingHigh: 'Mostly clear', visibleFrom: 4, visibleTo: 8 },
  strawberry: { id: 'strawberry', label: 'Strawberry skin / bumpy texture', emoji: '🍓', ratingQuestion: 'How smooth does the skin feel to touch?', ratingLow: 'Very bumpy', ratingHigh: 'Smooth', visibleFrom: 3, visibleTo: 8 },
  uneven: { id: 'uneven', label: 'Uneven tone', emoji: '🎨', ratingQuestion: 'How even does your skin tone look this week?', ratingLow: 'Very uneven', ratingHigh: 'Even', visibleFrom: 6, visibleTo: 12 },
  hairfall: { id: 'hairfall', label: 'Hair fall', emoji: '🪮', ratingQuestion: 'How much hair are you losing (comb, pillow, shower)?', ratingLow: 'A lot', ratingHigh: 'Very little', visibleFrom: 6, visibleTo: 12 },
  hairgrowth: { id: 'hairgrowth', label: 'Hair growth / thinning', emoji: '🌱', ratingQuestion: 'How full does your hair (parting, hairline) look?', ratingLow: 'Thin', ratingHigh: 'Full', visibleFrom: 10, visibleTo: 16 },
  dandruff: { id: 'dandruff', label: 'Dandruff / itchy scalp', emoji: '❄️', ratingQuestion: 'How flake-free and comfortable is your scalp?', ratingLow: 'Lots of flakes', ratingHigh: 'Clear & calm', visibleFrom: 1, visibleTo: 4 },
  postpartum: { id: 'postpartum', label: 'Post-pregnancy hair fall', emoji: '🤱', ratingQuestion: 'How much hair are you losing this week?', ratingLow: 'A lot', ratingHigh: 'Very little', visibleFrom: 8, visibleTo: 16 },
  breakage: { id: 'breakage', label: 'Breakage / frizz', emoji: '✂️', ratingQuestion: 'How smooth and strong does your hair feel?', ratingLow: 'Frizzy, snapping', ratingHigh: 'Smooth & strong', visibleFrom: 1, visibleTo: 6 },
  glow: { id: 'glow', label: 'Skin glow', emoji: '✨', ratingQuestion: 'How bright and healthy does your skin look?', ratingLow: 'Dull', ratingHigh: 'Glowing', visibleFrom: 6, visibleTo: 12 },
  wrinkles: { id: 'wrinkles', label: 'Fine lines / wrinkles', emoji: '🪞', ratingQuestion: 'How smooth do your fine lines look?', ratingLow: 'Very visible', ratingHigh: 'Softened', visibleFrom: 8, visibleTo: 16 },
  lips: { id: 'lips', label: 'Dry / dark lips', emoji: '💋', ratingQuestion: 'How soft and even do your lips look?', ratingLow: 'Dry & dark', ratingHigh: 'Soft & even', visibleFrom: 1, visibleTo: 6 },
  sleep: { id: 'sleep', label: 'Better sleep', emoji: '😴', ratingQuestion: 'How rested do you feel when you wake up?', ratingLow: 'Exhausted', ratingHigh: 'Well rested', visibleFrom: 1, visibleTo: 4 },
  stress: { id: 'stress', label: 'Stress & muscle recovery', emoji: '🧘‍♀️', ratingQuestion: 'How calm and relaxed have you felt this week?', ratingLow: 'Very tense', ratingHigh: 'Calm', visibleFrom: 1, visibleTo: 4 },
  nutrition: { id: 'nutrition', label: 'Daily nutrition & energy', emoji: '🍊', ratingQuestion: 'How is your overall energy this week?', ratingLow: 'Drained', ratingHigh: 'Energetic', visibleFrom: 4, visibleTo: 8 },
  cycle: { id: 'cycle', label: 'Cycle & hormonal balance', emoji: '🌙', ratingQuestion: 'How balanced have you felt this week (cycle, mood, skin)?', ratingLow: 'Very off', ratingHigh: 'Balanced', visibleFrom: 8, visibleTo: 12 },
};

// ---------------------------------------------------------------------
// TIMELINE TEMPLATES (shared by products that work the same way)
// ---------------------------------------------------------------------
const T = {
  acidLeaveOn: (area: string): Phase[] => [
    { from: 1, to: 2, title: 'Getting started', expected: `No visible change yet — totally normal. The acids are starting to loosen dead skin on your ${area}, but one full skin cycle takes about 28 days.`, normal: ['Mild tingling for a few seconds', 'Slight dryness the first few days'], notNormal: ['Burning that doesn’t fade', 'Rash or swelling', 'Freshly shaved skin stinging badly'] },
    { from: 3, to: 5, title: 'Turnover begins', expected: 'You’ve been through roughly one skin cycle. Texture may feel smoother. Tone changes are usually still subtle — this is where many people give up too early.', normal: ['Smoother feel', 'Tingling getting milder'], notNormal: ['Persistent redness', 'Itchy rash', 'Peeling that hurts'] },
    { from: 6, to: 9, title: 'Visible shifts', expected: 'Many people first notice the area looking a little brighter or more even around now — especially if they’ve been consistent. Photos help, because daily changes are hard to see in a mirror.', normal: ['Gradual lightening of patchy areas', 'Less odour build-up'], notNormal: ['Darkening alongside irritation', 'Any burning'] },
    { from: 10, to: 12, title: 'Settling in', expected: 'The bigger tone changes usually show up around here. Results build with consistency — this is the stretch where repeat buyers say they finally “saw it”.', normal: ['Steady, gradual improvement', 'Some weeks look the same as last — that’s fine'], notNormal: ['New irritation after weeks of no issues'] },
  ],
  salicylicWash: (): Phase[] => [
    { from: 1, to: 2, title: 'Clean start', expected: 'Skin feels cleaner and less oily. Bumps and breakouts usually haven’t changed yet.', normal: ['Clean, fresh feel', 'Slight dryness — follow with a moisturiser'], notNormal: ['Burning or rash'] },
    { from: 3, to: 5, title: 'Pores clearing', expected: 'New breakouts often slow down. Acne-prone skin may purge briefly as clogged pores clear.', normal: ['Fewer new bumps', 'Brief purging'], notNormal: ['Painful, spreading breakouts'] },
    { from: 6, to: 8, title: 'Smoother skin', expected: 'Body acne and rough bumps are typically visibly calmer by now if you’ve used it most days.', normal: ['Smoother back/arms', 'Fewer marks forming'], notNormal: ['New irritation after weeks of use'] },
  ],
  moisturiser: (): Phase[] => [
    { from: 1, to: 1, title: 'Instant comfort', expected: 'Most people feel softer, less tight skin within the first week. That’s the moisture part working.', normal: ['Softer skin within days', 'Mild tingling on very dry or cracked spots'], notNormal: ['Stinging on healthy skin', 'Rash or hives'] },
    { from: 2, to: 4, title: 'Smoothing', expected: 'Flakiness should be clearly reducing. Rough patches on elbows and knees begin to soften.', normal: ['Less flaking', 'Smoother elbows/knees'], notNormal: ['Persistent redness', 'Itching that grows'] },
    { from: 5, to: 8, title: 'Texture improving', expected: 'If you’re working on bumpy “strawberry” skin, texture changes usually start showing around here. Keep going — it builds.', normal: ['Fewer rough bumps', 'Skin stays soft longer'], notNormal: ['New irritation after weeks of no issues'] },
  ],
  scrub: (): Phase[] => [
    { from: 1, to: 2, title: 'Instant smoothness', expected: 'Skin feels smoother right after each scrub — that’s the dead skin coming off. Lasting change takes a few weeks of regular (not daily) use.', normal: ['Smooth feel after use', 'Slight pinkness for a few minutes'], notNormal: ['Scratches or raw patches', 'Stinging that lasts'] },
    { from: 3, to: 4, title: 'Texture evening out', expected: 'With 2–3 scrubs a week, rough patches and dullness usually start to improve. Scrubbing more often doesn’t speed it up — it can irritate.', normal: ['Softer elbows and knees', 'Fewer ingrown hairs'], notNormal: ['Redness or bumps after scrubbing'] },
    { from: 5, to: 6, title: 'Brighter, smoother', expected: 'Skin generally looks brighter and feels smoother between scrubs. Keep moisturising after each one.', normal: ['Steady smoothness'], notNormal: ['Any new irritation'] },
  ],
  sunscreen: (): Phase[] => [
    { from: 1, to: 2, title: 'Protection starts now', expected: 'From day one, skin is protected from new tanning. You won’t see the old tan fade yet — that’s expected.', normal: ['Light feel after a few minutes', 'No visible change in tan'], notNormal: ['Rash or bumps where applied', 'Stinging on healthy skin'] },
    { from: 3, to: 5, title: 'No new tan', expected: 'If you’ve applied on outdoor days, tan shouldn’t be getting deeper. Skin is slowly shedding older tanned cells.', normal: ['Tan holding steady'], notNormal: ['Clogged bumps where you apply', 'Itching that lasts'] },
    { from: 6, to: 8, title: 'Fading begins', expected: 'With steady protection, many people see tan soften around now. Missed outdoor days can set this back.', normal: ['Softer tan lines', 'More even tone'], notNormal: ['Any new irritation'] },
    { from: 9, to: 10, title: 'Evener tone', expected: 'Bigger evening-out usually shows up here — as long as protection stayed consistent on sunny days.', normal: ['Gradual, steady change'], notNormal: ['Sudden reactions after weeks of use'] },
  ],
  faceTone: (): Phase[] => [
    { from: 1, to: 3, title: 'Settling in', expected: 'Skin may look a little fresher, but spots and uneven tone don’t change this fast. Patch-test and use sunscreen in the day.', normal: ['Slight tingle', 'Skin feels smoother'], notNormal: ['Burning', 'Rash or swelling'] },
    { from: 4, to: 7, title: 'First cycle done', expected: 'After about one skin cycle, some people notice a slightly brighter look. Dark spots usually take longer.', normal: ['Brighter look', 'Smoother texture'], notNormal: ['Persistent redness', 'New breakouts that hurt'] },
    { from: 8, to: 12, title: 'Visible evening', expected: 'Spots and patches typically look softer in this window — as long as sunscreen is protecting your progress.', normal: ['Gradual fading', 'More even photos'], notNormal: ['Darkening with irritation'] },
  ],
  wrinkle: (): Phase[] => [
    { from: 1, to: 4, title: 'Hydration first', expected: 'Skin can look plumper and smoother quickly — that’s hydration. Real changes in fine lines take months, not weeks.', normal: ['Plumper look', 'Mild dryness if it’s an active serum'], notNormal: ['Burning', 'Peeling that hurts', 'Rash'] },
    { from: 5, to: 10, title: 'Texture improving', expected: 'Texture usually looks a little smoother and more even. Lines may not look different yet — that’s normal.', normal: ['Smoother texture'], notNormal: ['Ongoing irritation'] },
    { from: 11, to: 16, title: 'Softer lines', expected: 'This is the window where fine lines typically look softer — especially with daily sunscreen.', normal: ['Gradual softening', 'Photos show more than the mirror'], notNormal: ['New reactions after weeks of use'] },
  ],
  lips: (): Phase[] => [
    { from: 1, to: 1, title: 'Softer fast', expected: 'Lips usually feel softer and less flaky within days.', normal: ['Softer lips', 'Less peeling'], notNormal: ['Swelling', 'Burning or rash around the mouth'] },
    { from: 2, to: 4, title: 'Smoother', expected: 'Cracks and flakes should be clearly reducing if you apply often, especially before bed.', normal: ['Smooth, comfortable lips'], notNormal: ['Cracks getting worse'] },
    { from: 5, to: 6, title: 'More even look', expected: 'Darkness from dryness and peeling can look more even by now. Darkness from sun or smoking changes more slowly.', normal: ['Gradual evening of tone'], notNormal: ['Any new irritation'] },
  ],
  hairTopical: (): Phase[] => [
    { from: 1, to: 4, title: 'Building the routine', expected: 'No visible change yet — hair grows about 1 cm a month and goes through long growth cycles. Right now your job is just to apply it consistently.', normal: ['Scalp feels fresher', 'Some people notice a short, temporary increase in shedding'], notNormal: ['Itchy rash on the scalp', 'Burning', 'Sudden patchy hair loss'] },
    { from: 5, to: 8, title: 'Less fall', expected: 'Many people first notice less hair on the comb or pillow in this stretch. Changes are gradual — compare weeks, not days.', normal: ['Slowly reducing hair fall'], notNormal: ['Scalp redness or flaking that keeps getting worse'] },
    { from: 9, to: 12, title: 'Baby hairs', expected: 'Look along your hairline and parting — small new “baby hairs” often start to show around now.', normal: ['Short new hairs at hairline/parting'], notNormal: ['Any new irritation'] },
    { from: 13, to: 16, title: 'Fuller look', expected: 'Density changes usually show up here. Photos of the same parting, in the same light, show this best.', normal: ['Gradually fuller parting'], notNormal: ['Hair loss getting clearly worse — see a dermatologist'] },
  ],
  hairGummies: (): Phase[] => [
    { from: 1, to: 4, title: 'Filling the gaps', expected: 'Nothing visible yet. Nutrients support hair that is still forming under the scalp, so changes show up weeks later.', normal: ['No change yet', 'Mild tummy upset in the first days'], notNormal: ['Rash, swelling or trouble breathing', 'Ongoing stomach pain'] },
    { from: 5, to: 8, title: 'Early signs', expected: 'Some people notice a little less hair fall. Hair nutrients help most if your diet was short of them — results vary a lot.', normal: ['Slightly less fall', 'Nails may feel stronger'], notNormal: ['New breakouts that keep spreading'] },
    { from: 9, to: 16, title: 'New growth', expected: 'New hair growing in usually becomes visible in this window. Keep taking it daily — consistency is what counts.', normal: ['Baby hairs at the hairline', 'Steady, gradual change'], notNormal: ['Hair loss getting clearly worse — see a doctor'] },
  ],
  dandruff: (): Phase[] => [
    { from: 1, to: 2, title: 'Fewer flakes', expected: 'Many people see fewer flakes and less itch within the first couple of weeks of regular use.', normal: ['Less itch', 'Scalp feels cleaner', 'Hair a little drier'], notNormal: ['Burning or rash', 'Scalp blisters'] },
    { from: 3, to: 4, title: 'Calmer scalp', expected: 'Flakes and itch are usually clearly better by now. If not, keep going for 2 more weeks before deciding.', normal: ['Mostly clear scalp'], notNormal: ['Redness that spreads', 'Hair breaking a lot'] },
    { from: 5, to: 6, title: 'Keeping it away', expected: 'Dandruff tends to come back if you stop completely. Most people keep using it once or twice a week to maintain.', normal: ['Clear scalp with maintenance use'], notNormal: ['Flakes returning even with regular use — see a dermatologist'] },
  ],
  keratin: (): Phase[] => [
    { from: 1, to: 1, title: 'Smoother feel', expected: 'Hair usually feels smoother and easier to comb from the first few washes.', normal: ['Softer, smoother hair'], notNormal: ['Scalp itch or rash'] },
    { from: 2, to: 4, title: 'Less breakage', expected: 'You may notice fewer broken bits when you comb. This helps hair that snaps — it doesn’t change hair falling from the root.', normal: ['Fewer short broken strands'], notNormal: ['Itchy, flaky scalp that’s getting worse'] },
    { from: 5, to: 8, title: 'Stronger lengths', expected: 'Lengths usually look healthier and frizz is calmer. For root hair fall, pair with a scalp serum or gummies.', normal: ['Healthier-looking ends'], notNormal: ['Hair fall getting clearly worse — see a dermatologist'] },
  ],
  skinGummies: (): Phase[] => [
    { from: 1, to: 4, title: 'Building up', expected: 'No visible change yet — skin renews over about 28 days, and supplements work from the inside, slowly.', normal: ['No change yet', 'Mild tummy upset at first'], notNormal: ['Rash, swelling or trouble breathing'] },
    { from: 5, to: 8, title: 'Subtle shifts', expected: 'Some people notice skin looking a little brighter or more hydrated. Effects from supplements are usually subtle — sleep, water and sunscreen matter a lot too.', normal: ['Slightly fresher look'], notNormal: ['Ongoing stomach issues'] },
    { from: 9, to: 12, title: 'Steady glow', expected: 'If it’s helping, the change is usually clearest in this window. Compare your week 0 photo to now.', normal: ['Gradual, steady change'], notNormal: ['Any new reaction'] },
  ],
  multivitamin: (): Phase[] => [
    { from: 1, to: 3, title: 'Filling gaps', expected: 'A multivitamin fills small gaps in your diet. Most people don’t feel a dramatic change — that’s normal.', normal: ['No big change', 'Mild tummy upset if taken on an empty stomach'], notNormal: ['Rash or swelling'] },
    { from: 4, to: 8, title: 'Steady support', expected: 'If you were low in something, energy may feel a little steadier by now. If you feel very tired, a blood test with your doctor is the best next step.', normal: ['Steadier energy for some'], notNormal: ['Ongoing stomach pain'] },
  ],
  magnesium: (): Phase[] => [
    { from: 1, to: 1, title: 'Winding down', expected: 'Some people feel a little calmer at bedtime within the first week. Others take longer.', normal: ['Easier wind-down', 'Mild tummy changes'], notNormal: ['Ongoing diarrhoea', 'Rash'] },
    { from: 2, to: 4, title: 'Steadier nights', expected: 'Sleep often feels a bit more settled and muscles less tight. Pair it with a regular bedtime for the best chance.', normal: ['More rested mornings'], notNormal: ['Dizziness or unusual weakness — stop and ask a doctor'] },
  ],
  pcos: (): Phase[] => [
    { from: 1, to: 4, title: 'Starting gently', expected: 'Herbal support works slowly. In the first month, the main job is taking it daily and tracking your cycle.', normal: ['No change yet', 'Mild tummy changes'], notNormal: ['Heavy or very painful bleeding', 'Rash or swelling'] },
    { from: 5, to: 8, title: 'Watching patterns', expected: 'Some people notice mood or skin feeling a bit steadier. Cycle changes are judged over a few cycles, not weeks.', normal: ['Small shifts in mood or skin'], notNormal: ['Missed periods with pain — see a gynaecologist'] },
    { from: 9, to: 12, title: 'Three cycles in', expected: 'Around 3 months is a fair point to look back at your cycle dates with your doctor and decide what’s next.', normal: ['Gradual, steady change'], notNormal: ['Symptoms getting worse — see a gynaecologist'] },
  ],
};

const NUDGE = {
  shower: (thing: string): Nudge => ({ question: 'In the shower soon?', yesLabel: 'Yes', noLabel: 'Later', yesReply: `Perfect — ${thing}`, noReply: 'All good. Keep it at eye level in the shower so it’s the first thing you see.' }),
  gummy: (when: string): Nudge => ({ question: 'Had your breakfast yet?', yesLabel: 'Yes', noLabel: 'Not yet', yesReply: `Great time to take it — ${when}`, noReply: 'Keep the pack next to your toothbrush or water bottle so it catches your eye.' }),
  bedtime: (yes: string): Nudge => ({ question: 'Getting ready for bed?', yesLabel: 'Yes', noLabel: 'Not yet', yesReply: yes, noReply: 'A good cue: right after you brush your teeth at night.' }),
};

// ---------------------------------------------------------------------
// PRODUCTS
// ---------------------------------------------------------------------
export const PRODUCTS: Record<ProductId, Product> = {
  // ============================== HAIR CARE ==============================
  biotin: {
    id: 'biotin', category: 'hair', name: 'Biotin Hair Gummies', short: 'Biotin Hair Gummies', shape: 'gummies', tint: '#F3E3D3',
    oneLiner: 'Daily gummies for hair from within', goals: ['hairfall', 'hairgrowth'], kind: 'supplement', perWeek: 7, action: 'took', container: 'pack', totalWeeks: 16,
    keyIngredient: 'Biotin (vitamin B7)',
    science: 'Biotin is a B-vitamin your body uses to make keratin, the protein hair is built from. It helps most when your diet is short of it. Because hair grows slowly from under the scalp, changes show months later, not days.',
    howToUse: 'Take daily as directed on your pack, ideally after a meal at the same time each day.',
    sizes: [{ label: '30 count', uses: 30 }, { label: '60 count', uses: 60 }, { label: '90 count', uses: 90 }],
    isAcid: false, nudge: NUDGE.gummy('with food is gentle on the tummy. 🍬'), phases: T.hairGummies(),
    pairsWith: 'rosemarySerum', pairWhy: 'Gummies work from the inside; a rosemary scalp serum works on the scalp itself. Many people use both together for hair fall.',
    photoHint: 'Same parting · same light · from above',
    note: 'Biotin can affect some blood test results — tell your doctor you’re taking it before any tests.',
  },
  rosemarySerum: {
    id: 'rosemarySerum', category: 'hair', name: '3% Rosemary Hair Growth Serum (Roll-On)', short: 'Rosemary Serum Roll-On', shape: 'rollon', tint: '#DCEBDF',
    oneLiner: 'Roll-on scalp serum for hair fall & growth', goals: ['hairfall', 'hairgrowth'], kind: 'scalp', perWeek: 7, action: 'used', container: 'bottle', totalWeeks: 16,
    keyIngredient: '3% Rosemary',
    science: 'Rosemary is applied straight to the scalp, where hair grows. Hair moves through long growth cycles, so a scalp serum needs months of steady use before fuller hair becomes visible.',
    howToUse: 'Roll directly onto the scalp along partings and massage gently for a minute. Use as directed on the pack.',
    sizes: [{ label: 'Standard bottle (~6 weeks daily)', uses: 45 }],
    isAcid: false, nudge: NUDGE.bedtime('Lovely time for a 1-minute scalp massage with your serum. 💆‍♀️'),
    phases: T.hairTopical(), pairsWith: 'biotin', pairWhy: 'Biotin gummies support hair from the inside while the serum works on the scalp — a common two-step routine for hair fall.',
    photoHint: 'Same parting · same light · from above',
  },
  advancedSerum: {
    id: 'advancedSerum', category: 'hair', name: 'Advanced Hair Growth Serum (25 ml)', short: 'Advanced Hair Serum', shape: 'dropper', tint: '#E4EEF2',
    oneLiner: 'Concentrated scalp serum for thinning hair', goals: ['hairgrowth', 'hairfall'], kind: 'scalp', perWeek: 7, action: 'used', container: 'bottle', totalWeeks: 16,
    keyIngredient: 'Scalp-active serum (see your pack for actives)',
    science: 'Hair growth serums act on the scalp, where the hair root sits. Hair grows only about 1 cm a month and growth cycles last months, so visible density changes need patience and daily use.',
    howToUse: 'Apply to a dry scalp along partings and massage in. Use as directed on the pack.',
    sizes: [{ label: '25 ml (~4–5 weeks daily)', uses: 32 }],
    isAcid: false, nudge: NUDGE.bedtime('Part your hair, apply, massage for a minute — done. 💆‍♀️'),
    phases: T.hairTopical(), pairsWith: 'biotin', pairWhy: 'Supporting hair from the inside with biotin gummies complements a scalp serum that works from the outside.',
    photoHint: 'Same parting · same light · from above',
  },
  hairCombo: {
    id: 'hairCombo', category: 'hair', name: 'Hair Growth Pack (Serum + Gummies)', short: 'Hair Growth Pack', shape: 'gummies', tint: '#F3E3D3',
    oneLiner: 'Serum outside + gummies inside, together', goals: ['hairfall', 'hairgrowth'], kind: 'scalp', perWeek: 7, action: 'used', container: 'pack', totalWeeks: 16,
    keyIngredient: 'Scalp serum + hair gummies',
    science: 'The serum works on the scalp, the gummies support hair from within. Hair grows slowly in long cycles, so the combination still needs months of daily use — tap once a day when you’ve done both.',
    howToUse: 'Each day: take your gummies after a meal, and apply the serum to your scalp. Tap “I used it today” once you’ve done both.',
    sizes: [{ label: '1-month pack', uses: 30 }, { label: '2-month pack', uses: 60 }, { label: '3-month pack', uses: 90 }],
    isAcid: false, nudge: { question: 'Done both steps today?', yesLabel: 'Yes', noLabel: 'Not yet', yesReply: 'Amazing — tap “I used it today” to log it. 🌱', noReply: 'Gummies with breakfast, serum before bed — two small cues, one routine.' },
    phases: T.hairTopical(), pairsWith: 'keratinShampoo', pairWhy: 'A keratin shampoo reduces breakage along the lengths, so the new growth you’re working on stays strong.',
    photoHint: 'Same parting · same light · from above',
  },
  postPregnancy: {
    id: 'postPregnancy', category: 'hair', name: 'Hair Gummies for Post-Pregnancy Hair Fall', short: 'Post-Pregnancy Hair Gummies', shape: 'gummies', tint: '#F6D5D0',
    oneLiner: 'Support for hair fall after pregnancy', goals: ['postpartum', 'hairfall'], kind: 'supplement', perWeek: 7, action: 'took', container: 'pack', totalWeeks: 16,
    keyIngredient: 'Hair-support nutrients (see your pack)',
    science: 'After pregnancy, many hairs that were “held” in the growth phase shed together, usually 2–4 months after birth. This shedding is common and usually temporary. Nutritional support helps new hair grow in while your body recovers.',
    howToUse: 'Take daily as directed on the pack, after a meal.',
    sizes: [{ label: '30 count', uses: 30 }, { label: '60 count', uses: 60 }],
    isAcid: false, nudge: NUDGE.gummy('after a meal is easiest. 🤱'), phases: T.hairGummies(),
    pairsWith: 'rosemarySerum', pairWhy: 'A scalp serum works on the scalp while the gummies support from within. If you’re breastfeeding, check any new product with your doctor first.',
    photoHint: 'Same parting · same light · from above',
    note: 'If you’re breastfeeding, please check with your doctor before starting any supplement.',
  },
  dandruffSerum: {
    id: 'dandruffSerum', category: 'hair', name: 'Anti-Dandruff Serum', short: 'Anti-Dandruff Serum', shape: 'dropper', tint: '#E4EEF2',
    oneLiner: 'Leave-on scalp care for flakes & itch', goals: ['dandruff'], kind: 'scalp', perWeek: 3, action: 'used', container: 'bottle', totalWeeks: 6,
    keyIngredient: 'Anti-dandruff scalp actives (see your pack)',
    science: 'Dandruff is linked to a yeast that lives on the scalp and fast skin turnover there. Anti-dandruff actives calm that cycle, so flakes and itch usually improve within weeks — and come back if you stop completely.',
    howToUse: 'Apply on the scalp along partings and massage in. Use as often as your pack says (often a few times a week).',
    sizes: [{ label: 'Standard bottle', uses: 30 }],
    isAcid: false, nudge: { question: 'Is it a scalp-serum day?', yesLabel: 'Yes', noLabel: 'Not today', yesReply: 'Part, apply, massage. Your scalp will thank you. ❄️', noReply: 'No problem — just aim for your target days this week.' },
    phases: T.dandruff(), pairsWith: 'ketoShampoo', pairWhy: 'A ketoconazole shampoo washes away flakes and targets the dandruff yeast; the serum keeps working between washes.',
    photoHint: 'Same parting · same light · scalp close-up',
  },
  ketoShampoo: {
    id: 'ketoShampoo', category: 'hair', name: '1% Ketoconazole Dandruff Shampoo', short: 'Ketoconazole Shampoo', shape: 'bottle', tint: '#DCEBDF',
    oneLiner: 'Medicated shampoo for stubborn dandruff', goals: ['dandruff'], kind: 'scalp', perWeek: 2, action: 'used', container: 'bottle', totalWeeks: 6,
    keyIngredient: '1% Ketoconazole',
    science: 'Ketoconazole is an antifungal that reduces the yeast linked to dandruff. Leaving the lather on the scalp for a few minutes gives it time to work before you rinse.',
    howToUse: 'Lather into a wet scalp, leave for 3–5 minutes, rinse. Usually twice a week — follow your pack.',
    sizes: [{ label: 'Standard bottle', uses: 16 }],
    isAcid: false, nudge: NUDGE.shower('lather, wait 3–5 minutes, then rinse. ⏱️'), phases: T.dandruff(),
    pairsWith: 'dandruffSerum', pairWhy: 'The shampoo works on wash days; a leave-on anti-dandruff serum keeps the scalp calm in between.',
    photoHint: 'Same parting · same light · scalp close-up',
    note: 'Ketoconazole is a medicated ingredient. If you have a scalp condition or are pregnant, check with a doctor first.',
  },
  keratinShampoo: {
    id: 'keratinShampoo', category: 'hair', name: 'Keratin Shampoo for Hair Fall', short: 'Keratin Shampoo', shape: 'bottle', tint: '#F3E3D3',
    oneLiner: 'Gentle shampoo for breakage-led hair fall', goals: ['breakage', 'hairfall'], kind: 'scalp', perWeek: 3, action: 'used', container: 'bottle', totalWeeks: 8,
    keyIngredient: 'Keratin',
    science: 'Keratin is the protein hair is made of. It helps smooth and strengthen the hair you already have, so less of it snaps during combing — that “hair fall” is often breakage, not hair falling from the root.',
    howToUse: 'Use on wash days: massage into a wet scalp, work through lengths, rinse.',
    sizes: [{ label: 'Standard bottle', uses: 25 }],
    isAcid: false, nudge: NUDGE.shower('massage the scalp and let the lather run through the lengths. 🫧'), phases: T.keratin(),
    pairsWith: 'biotin', pairWhy: 'Keratin shampoo protects the hair you have; biotin gummies support new hair from within.',
    photoHint: 'Same light · hair down · from behind',
  },

  // ============================== BODY CARE ==============================
  bodywash: {
    id: 'bodywash', category: 'body', name: '1% Salicylic Acid Body Wash', short: 'Salicylic Body Wash', shape: 'bottle', tint: '#DCEBDF',
    oneLiner: 'Pore-clearing everyday body wash', goals: ['acne', 'strawberry', 'odour'], kind: 'skin', perWeek: 7, action: 'used', container: 'bottle', totalWeeks: 8,
    keyIngredient: '1% Salicylic Acid (BHA)',
    science: 'Salicylic acid is oil-soluble, so it gets inside pores and loosens the oil and dead skin that cause bumps and body acne. Leaving the lather on for about a minute gives it time to work.',
    howToUse: 'Lather on damp skin, leave for 60 seconds, then rinse. Follow with a moisturiser.',
    sizes: [{ label: '200 ml (~5 weeks daily)', uses: 35 }, { label: '400 ml (~10 weeks daily)', uses: 70 }],
    isAcid: true, nudge: NUDGE.shower('lather and count to 60 before rinsing — that minute is when salicylic acid works. 🫧'), phases: T.salicylicWash(),
    pairsWith: 'lotion', pairWhy: 'Salicylic washes can leave skin a little dry. A urea lotion after your shower keeps skin soft while pores stay clear.',
    photoHint: 'Same light · same angle · area inside the oval',
  },
  bodywashCeramide: {
    id: 'bodywashCeramide', category: 'body', name: 'Salicylic + Ceramide Body Wash', short: 'Salicylic + Ceramide Wash', shape: 'bottle', tint: '#E4EEF2',
    oneLiner: 'Pore-clearing, with a gentler barrier-friendly feel', goals: ['acne', 'strawberry', 'dryness'], kind: 'skin', perWeek: 7, action: 'used', container: 'bottle', totalWeeks: 8,
    keyIngredient: 'Salicylic Acid + Ceramides',
    science: 'Salicylic acid clears inside pores; ceramides are the natural “mortar” of your skin barrier, helping skin hold on to moisture. Together they clear bumps with less dryness.',
    howToUse: 'Lather on damp skin, leave for 60 seconds, then rinse.',
    sizes: [{ label: 'Standard bottle (~5 weeks daily)', uses: 35 }],
    isAcid: true, nudge: NUDGE.shower('lather and count to 60 before rinsing. 🫧'), phases: T.salicylicWash(),
    pairsWith: 'lotion', pairWhy: 'Add a urea lotion after showering for extra softness, especially on dry areas like legs and elbows.',
    photoHint: 'Same light · same angle · area inside the oval',
  },
  ahaWash: {
    id: 'ahaWash', category: 'body', name: '5% AHA BHA Exfoliating Body Wash', short: 'AHA BHA Body Wash', shape: 'bottle', tint: '#FBE3C8',
    oneLiner: 'For body acne, strawberry skin & de-tan', goals: ['acne', 'strawberry', 'tan'], kind: 'skin', perWeek: 7, action: 'used', container: 'bottle', totalWeeks: 8,
    keyIngredient: '5% AHA + BHA',
    science: 'AHAs loosen dead, tanned surface cells; BHA (salicylic acid) clears inside pores. Together they smooth bumpy texture and help tan fade faster as skin renews.',
    howToUse: 'Lather on damp skin, leave for 60 seconds, rinse. Use sunscreen on exposed areas during the day.',
    sizes: [{ label: 'Standard bottle (~5 weeks daily)', uses: 35 }],
    isAcid: true, nudge: NUDGE.shower('lather, count to 60, rinse — and sunscreen if you’re heading out. 🫧'), phases: T.salicylicWash(),
    pairsWith: 'sunscreen', pairWhy: 'Acids leave fresh skin more sun-sensitive. A body sunscreen protects the progress — and stops new tan undoing it.',
    photoHint: 'Same light · same angle · area inside the oval',
  },
  lotion: {
    id: 'lotion', category: 'body', name: '10% Urea Body Lotion', short: 'Urea Body Lotion', shape: 'pump', tint: '#E4EEF2',
    oneLiner: 'Deep moisture for dry, rough skin', goals: ['dryness', 'strawberry'], kind: 'skin', perWeek: 7, action: 'used', container: 'bottle', totalWeeks: 8,
    keyIngredient: '10% Urea',
    science: 'Urea is naturally found in skin. It pulls water into the top layer and, at 10%, also gently softens rough, built-up skin. That’s why dryness improves quickly, while bumpy texture takes a few skin cycles.',
    howToUse: 'Apply on damp skin after your shower, focusing on rough spots like elbows, knees and legs.',
    sizes: [{ label: '100 ml (~4 weeks daily)', uses: 28 }, { label: '200 ml (~7 weeks daily)', uses: 50 }],
    isAcid: false,
    nudge: { question: 'Wearing something sleeveless or short today?', yesLabel: 'Yes', noLabel: 'Not today', yesReply: 'Lovely — apply on arms and legs after your shower so skin looks soft and even. 🌸', noReply: 'Covered-up days count too! Dry skin needs moisture every day, not just when it shows.' },
    phases: T.moisturiser(), pairsWith: 'bodywash', pairWhy: 'A 1% salicylic body wash gently clears the pores behind bumpy texture, and your urea lotion softens afterwards — a classic pairing for smooth skin.',
    photoHint: 'Same light · same angle · area inside the oval',
  },
  scrub: {
    id: 'scrub', category: 'body', name: 'Body Scrub', short: 'Body Scrub', shape: 'jar', tint: '#EFE1F0',
    oneLiner: 'Weekly polish for smoother, brighter skin', goals: ['dryness', 'strawberry', 'tan'], kind: 'skin', perWeek: 2, action: 'used', container: 'jar', totalWeeks: 6,
    keyIngredient: 'Physical exfoliant',
    science: 'Scrubs physically buff away dead surface skin, so skin feels smoother straight away. Doing it 2–3 times a week is enough — scrubbing daily can irritate and set progress back.',
    howToUse: 'On damp skin, massage gently in circles, rinse. 2–3 times a week. Moisturise after.',
    sizes: [{ label: 'Standard jar (~10 weeks at 2/week)', uses: 20 }],
    isAcid: false, nudge: { question: 'Is today a scrub day?', yesLabel: 'Yes', noLabel: 'Not today', yesReply: 'Gentle circles on damp skin, then moisturise — no need to scrub hard. ✨', noReply: 'Perfect — rest days matter for scrubs. 2–3 a week is the sweet spot.' },
    phases: T.scrub(), pairsWith: 'lotion', pairWhy: 'Freshly scrubbed skin soaks up moisture well — a urea lotion right after locks in the smoothness.',
    photoHint: 'Same light · same angle · area inside the oval',
  },

  // ============================== UNDERARM CARE ==============================
  rollon: {
    id: 'rollon', category: 'underarm', name: '4% AHA BHA Underarm Roll-On (Aqua)', short: 'Underarm Roll-On (Aqua)', shape: 'rollon', tint: '#F6D5D0',
    oneLiner: 'Gentle exfoliating acids for underarms', goals: ['pigmentation', 'odour', 'uneven'], kind: 'skin', perWeek: 7, action: 'used', container: 'bottle', totalWeeks: 12,
    keyIngredient: '4% AHA + BHA (exfoliating acids)',
    science: 'AHAs loosen the “glue” between dead skin cells on the surface, and BHA (salicylic acid) gets into pores. Together they speed up skin turnover — so older, darker surface cells shed sooner. One full skin cycle takes about 28 days, which is why tone changes take weeks, not days.',
    howToUse: 'Apply on clean, dry underarms — right after your shower works best.',
    sizes: [{ label: '50 ml (~2 months daily)', uses: 60 }],
    isAcid: true,
    nudge: { question: 'Just out of the shower?', yesLabel: 'Yes, now', noLabel: 'Later', yesReply: 'Perfect timing — skin is clean and dry. Swipe it on now and tap “I used it today”. ✨', noReply: 'No worries! Tip: keep the roll-on next to your towel, so the shower reminds you.' },
    phases: T.acidLeaveOn('underarms'), pairsWith: 'bodywash',
    pairWhy: 'A salicylic body wash cleanses underarms gently without fighting your roll-on — it helps keep pores clear while your roll-on works on tone.',
    photoHint: 'Same light · same angle · arm raised',
  },
  rollon6: {
    id: 'rollon6', category: 'underarm', name: '6% AHA BHA Underarm Roll-On (Flora)', short: 'Underarm Roll-On (Flora)', shape: 'rollon', tint: '#EFE1F0',
    oneLiner: 'Stronger exfoliating roll-on for underarms', goals: ['pigmentation', 'odour', 'uneven'], kind: 'skin', perWeek: 7, action: 'used', container: 'bottle', totalWeeks: 12,
    keyIngredient: '6% AHA + BHA (exfoliating acids)',
    science: 'A higher acid percentage exfoliates a little more strongly than the 4% version. It works on the same ~28-day skin cycle, so it isn’t “instant” — and it can tingle more, so patch-test and ease in.',
    howToUse: 'Apply on clean, dry underarms. Avoid right after shaving. Ease in every other day for the first week.',
    sizes: [{ label: '50 ml (~2 months daily)', uses: 60 }],
    isAcid: true,
    nudge: { question: 'Just out of the shower?', yesLabel: 'Yes, now', noLabel: 'Later', yesReply: 'Pat dry first, then swipe — dry skin means less tingle. ✨', noReply: 'Tip: keep the roll-on next to your towel, so the shower reminds you.' },
    phases: T.acidLeaveOn('underarms'), pairsWith: 'bodywashCeramide',
    pairWhy: 'A stronger roll-on pairs well with a gentler, ceramide-containing salicylic wash that supports your skin barrier.',
    photoHint: 'Same light · same angle · arm raised',
    note: 'Stronger than the 4% version — patch-test first and skip freshly shaved skin.',
  },

  // ============================== FACE & SUN CARE ==============================
  toneSerum: {
    id: 'toneSerum', category: 'face', name: 'Face Serum for Skin Tone', short: 'Skin Tone Serum', shape: 'dropper', tint: '#FBE3C8',
    oneLiner: 'Targets dark spots & uneven tone', goals: ['pigmentation', 'uneven', 'glow'], kind: 'skin', perWeek: 7, action: 'used', container: 'bottle', totalWeeks: 12,
    keyIngredient: 'Tone-evening actives (see your pack)',
    science: 'Tone serums typically slow down excess pigment and help skin renew more evenly. Because pigment sits in layers that renew over ~28 days, spots fade over 2–3 months — and only if sunscreen stops new pigment forming.',
    howToUse: 'A few drops on clean skin, usually at night. Sunscreen every morning.',
    sizes: [{ label: 'Standard bottle (~6 weeks daily)', uses: 45 }],
    isAcid: false,
    nudge: { question: 'Doing your night routine?', yesLabel: 'Yes', noLabel: 'Not yet', yesReply: 'Cleanse, a few drops, done. And sunscreen tomorrow morning protects it. 🌙', noReply: 'A good cue: right after you brush your teeth at night.' },
    phases: T.faceTone(), pairsWith: 'faceSunscreen', pairWhy: 'Without sunscreen, new pigment keeps forming and undoes what the serum fades. Sunscreen is the other half of any tone routine.',
    photoHint: 'Same light · face straight on · no makeup',
  },
  wrinkleSerum: {
    id: 'wrinkleSerum', category: 'face', name: 'Face Serum for Wrinkles', short: 'Anti-Wrinkle Serum', shape: 'dropper', tint: '#EFE1F0',
    oneLiner: 'For fine lines & firmer-looking skin', goals: ['wrinkles', 'glow'], kind: 'skin', perWeek: 7, action: 'used', container: 'bottle', totalWeeks: 16,
    keyIngredient: 'Anti-ageing actives (see your pack)',
    science: 'Anti-wrinkle serums typically support collagen — the springy structure under your skin — which rebuilds over months. Hydration makes skin look smoother quickly; real line changes take 3–4 months.',
    howToUse: 'Apply on clean skin at night. Start a few nights a week if your skin is sensitive. Sunscreen daily.',
    sizes: [{ label: 'Standard bottle (~6 weeks daily)', uses: 45 }],
    isAcid: false,
    nudge: { question: 'Doing your night routine?', yesLabel: 'Yes', noLabel: 'Not yet', yesReply: 'A thin layer on clean skin — and moisturiser on top if it feels dry. 🌙', noReply: 'Cue idea: right after you take off your makeup.' },
    phases: T.wrinkle(), pairsWith: 'faceSunscreen', pairWhy: 'Sun is the biggest driver of fine lines. Daily sunscreen protects the collagen your serum is supporting.',
    photoHint: 'Same light · face straight on · relaxed expression',
  },
  lipCare: {
    id: 'lipCare', category: 'face', name: 'Lip Care Treatment', short: 'Lip Care', shape: 'stick', tint: '#F6D5D0',
    oneLiner: 'For dry, flaky or dark lips', goals: ['lips'], kind: 'skin', perWeek: 7, action: 'used', container: 'tube', totalWeeks: 6,
    keyIngredient: 'Lip-nourishing actives (see your pack)',
    science: 'Lip skin is thin and has no oil glands, so it dries out fast. Keeping lips moisturised stops flaking and peeling — and darkness caused by dryness evens out as lips heal.',
    howToUse: 'Apply generously before bed and whenever lips feel dry.',
    sizes: [{ label: 'Standard tube (~6 weeks)', uses: 45 }],
    isAcid: false,
    nudge: NUDGE.bedtime('A generous layer before sleep is the best time — lips repair overnight. 💋'),
    phases: T.lips(), pairsWith: 'faceSunscreen', pairWhy: 'Sun can darken lips over time. Pair with a face sunscreen (and a lip product with SPF when outdoors).',
    photoHint: 'Same light · lips relaxed · close-up',
  },
  faceSunscreen: {
    id: 'faceSunscreen', category: 'face', name: 'Face Sunscreen', short: 'Face Sunscreen', shape: 'tube', tint: '#FBE3C8',
    oneLiner: 'Daily sun protection for your face', goals: ['tan', 'pigmentation', 'uneven'], kind: 'skin', perWeek: 7, action: 'used', container: 'tube', totalWeeks: 10,
    keyIngredient: 'Broad-spectrum UV filters',
    science: 'Sunscreen stops new tan and dark spots from forming. Your skin sheds old tanned cells over weeks; daily protection means it isn’t re-tanned while that happens.',
    howToUse: 'Two finger-lengths for face and neck, every morning — even indoors near windows. Reapply when outdoors.',
    sizes: [{ label: 'Standard tube (~6 weeks daily)', uses: 45 }],
    isAcid: false,
    nudge: { question: 'Stepping out today?', yesLabel: 'Yes', noLabel: 'Staying in', yesReply: 'Two finger-lengths for face and neck, 15 min before you go. Reapply after 2–3 hours outside. ☀️', noReply: 'UV comes through windows too — a light layer still helps if you sit near one.' },
    phases: T.sunscreen(), pairsWith: 'toneSerum', pairWhy: 'With sunscreen preventing new pigment, a tone serum can work on fading what’s already there.',
    photoHint: 'Same light · face straight on · no makeup',
  },
  sunscreen: {
    id: 'sunscreen', category: 'face', name: 'Body Sunscreen SPF 50', short: 'Body Sunscreen', shape: 'tube', tint: '#FBE3C8',
    oneLiner: 'Lightweight, everyday body sun protection', goals: ['tan', 'uneven', 'pigmentation'], kind: 'skin', perWeek: 7, action: 'used', container: 'tube', totalWeeks: 10,
    keyIngredient: 'Broad-spectrum UV filters (SPF 50)',
    science: 'Sunscreen doesn’t “remove” tan — it stops new tan and darkening from forming. Skin naturally sheds tanned cells over weeks; daily protection means it isn’t re-tanned while that happens.',
    howToUse: 'Apply generously 15 minutes before stepping out. Reapply every 2–3 hours outdoors.',
    sizes: [{ label: '50 ml (~3 weeks daily)', uses: 22 }, { label: '100 ml (~6 weeks daily)', uses: 45 }],
    isAcid: false,
    nudge: { question: 'Stepping out today?', yesLabel: 'Yes', noLabel: 'Staying in', yesReply: 'Apply 15 min before you go, on arms, neck and any open skin. Reapply if you’re out 2+ hours. ☀️', noReply: 'UV comes through windows too — if you sit by one, a light layer still helps.' },
    phases: T.sunscreen(), pairsWith: 'lotion', pairWhy: 'Sun and outdoor days can leave skin dry. A urea body lotion at night restores moisture, and hydrated skin tends to look more even.',
    photoHint: 'Same light · same angle · area inside the oval',
  },

  // ============================== NUTRITION GUMMIES ==============================
  glutathione: {
    id: 'glutathione', category: 'nutrition', name: 'Glutathione Gummies', short: 'Glutathione Gummies', shape: 'gummies', tint: '#FBE3C8',
    oneLiner: 'For a brighter-looking glow', goals: ['glow', 'uneven'], kind: 'supplement', perWeek: 7, action: 'took', container: 'pack', totalWeeks: 12,
    keyIngredient: 'Glutathione',
    science: 'Glutathione is an antioxidant your body already makes. As a supplement it is used for skin brightness; effects are gradual and vary from person to person. Sunscreen, sleep and water still do a lot of the work.',
    howToUse: 'Take daily as directed on the pack, at the same time each day.',
    sizes: [{ label: '30 count', uses: 30 }, { label: '60 count', uses: 60 }],
    isAcid: false, nudge: NUDGE.gummy('same time every day builds the habit. ✨'), phases: T.skinGummies(),
    pairsWith: 'faceSunscreen', pairWhy: 'Whatever you do for glow from the inside, the sun can undo from the outside. Daily sunscreen protects it.',
    photoHint: 'Same light · face straight on · no makeup',
  },
  skinHealth: {
    id: 'skinHealth', category: 'nutrition', name: 'Skin Health Gummies', short: 'Skin Health Gummies', shape: 'gummies', tint: '#EFE1F0',
    oneLiner: 'Hyaluronic acid, curcumin, vitamins C & E', goals: ['glow', 'dryness'], kind: 'supplement', perWeek: 7, action: 'took', container: 'pack', totalWeeks: 12,
    keyIngredient: 'Hyaluronic acid, curcumin, vitamin C, vitamin E',
    science: 'Hyaluronic acid is linked to skin hydration; vitamins C and E and curcumin are antioxidants. Together they support skin from the inside — changes are gentle and build over a couple of skin cycles.',
    howToUse: 'Take daily as directed on the pack.',
    sizes: [{ label: '30 count', uses: 30 }, { label: '60 count', uses: 60 }],
    isAcid: false, nudge: NUDGE.gummy('with breakfast is a great anchor. 🍬'), phases: T.skinGummies(),
    pairsWith: 'faceSunscreen', pairWhy: 'Antioxidants from within plus daily sunscreen outside is a simple, strong combo for healthy-looking skin.',
    photoHint: 'Same light · face straight on · no makeup',
  },
  multivitamin: {
    id: 'multivitamin', category: 'nutrition', name: 'Multivitamin Gummies', short: 'Multivitamin Gummies', shape: 'gummies', tint: '#FBE3C8',
    oneLiner: 'Everyday nutrition, in a gummy', goals: ['nutrition'], kind: 'supplement', perWeek: 7, action: 'took', container: 'pack', totalWeeks: 8,
    keyIngredient: 'Multivitamins & minerals',
    science: 'A multivitamin fills small gaps in your diet. If you weren’t low in anything, you may not feel a difference — and that’s okay. If you feel very tired, a blood test is the best way to know why.',
    howToUse: 'Take daily as directed on the pack, with food.',
    sizes: [{ label: '30 count', uses: 30 }, { label: '60 count', uses: 60 }],
    isAcid: false, nudge: NUDGE.gummy('with food helps your body absorb it. 🍊'), phases: T.multivitamin(),
    pairsWith: 'magnesium', pairWhy: 'Daily nutrition by day, magnesium to wind down at night. Check both labels so you don’t double up on the same nutrients.',
    photoHint: null,
  },
  magnesium: {
    id: 'magnesium', category: 'nutrition', name: 'Magnesium Gummies', short: 'Magnesium Gummies', shape: 'gummies', tint: '#E4EEF2',
    oneLiner: 'For sleep, stress & muscle recovery', goals: ['sleep', 'stress'], kind: 'supplement', perWeek: 7, action: 'took', container: 'pack', totalWeeks: 4,
    keyIngredient: 'Magnesium',
    science: 'Magnesium is involved in how muscles and nerves relax. Many people don’t get enough from food. Some notice calmer evenings and steadier sleep within a few weeks.',
    howToUse: 'Take as directed on the pack — many people prefer the evening.',
    sizes: [{ label: '30 count', uses: 30 }, { label: '60 count', uses: 60 }],
    isAcid: false,
    nudge: { question: 'Winding down for the night?', yesLabel: 'Yes', noLabel: 'Not yet', yesReply: 'Take it now, dim the lights, and put your phone down a little earlier tonight. 🌙', noReply: 'Set a cue: when you brush your teeth at night.' },
    phases: T.magnesium(), pairsWith: 'multivitamin', pairWhy: 'Magnesium for evenings, a multivitamin for daily nutrition. Check both labels so you don’t double up.',
    photoHint: null,
  },

  // ============================== PCOS / HORMONAL ==============================
  pcos: {
    id: 'pcos', category: 'pcos', name: 'PCOS Balance Capsules', short: 'PCOS Balance Capsules', shape: 'capsules', tint: '#E4EEF2',
    oneLiner: '18 Ayurvedic herbs incl. Shatavari, Ashoka & Lodhra', goals: ['cycle'], kind: 'supplement', perWeek: 7, action: 'took', container: 'pack', totalWeeks: 12,
    keyIngredient: '18 Ayurvedic herbs incl. Shatavari, Ashoka, Lodhra',
    science: 'These herbs are traditionally used in Ayurveda for women’s cycle and hormonal health. Herbal support works slowly and is judged over a few cycles. It isn’t a replacement for medical care for PCOS.',
    howToUse: 'Take daily as directed on the pack. Note your period start dates so you can look back over 2–3 cycles.',
    sizes: [{ label: '30-day pack', uses: 30 }, { label: '60-day pack', uses: 60 }],
    isAcid: false, nudge: NUDGE.gummy('a steady daily time makes it easier to judge over cycles. 🌙'), phases: T.pcos(),
    pairsWith: 'magnesium', pairWhy: 'Stress and sleep play a big role in how hormonal health feels. Magnesium gummies support calmer evenings — check with your doctor before combining supplements.',
    photoHint: null,
    note: 'May no longer be on the Bodywise website — some marketplaces may still sell it. Please talk to a gynaecologist about PCOS, especially if you take other medicines or are trying to conceive.',
  },
};

export const PRODUCT_LIST: Product[] = Object.values(PRODUCTS);
export const productsIn = (c: CategoryId) => PRODUCT_LIST.filter((p) => p.category === c);
export const categoryOf = (c: CategoryId) => CATEGORIES.find((x) => x.id === c)!;

// ---------------------------------------------------------------------
// SKIN TYPE QUIZ (skipped for gummies / capsules)
// ---------------------------------------------------------------------
export interface QuizQuestion {
  q: string;
  options: { label: string; scores: Partial<Record<SkinType, number>> }[];
}

export const SKIN_QUIZ: QuizQuestion[] = [
  {
    q: 'A few hours after a shower, your skin feels…',
    options: [
      { label: 'Tight or itchy', scores: { dry: 2 } },
      { label: 'A bit oily', scores: { oily: 2, acne: 1 } },
      { label: 'Oily in some spots, dry in others', scores: { combination: 2 } },
      { label: 'Comfortable', scores: { combination: 1 } },
    ],
  },
  {
    q: 'When you try a new product, your skin (or scalp)…',
    options: [
      { label: 'Often reacts — redness or itch', scores: { sensitive: 3 } },
      { label: 'Sometimes breaks out', scores: { acne: 2 } },
      { label: 'Is usually fine', scores: { oily: 1, combination: 1 } },
    ],
  },
  {
    q: 'Bumps or breakouts on your face, back, chest or arms?',
    options: [
      { label: 'Often', scores: { acne: 3 } },
      { label: 'Sometimes', scores: { acne: 1, oily: 1 } },
      { label: 'Rarely — more flaky than bumpy', scores: { dry: 2 } },
    ],
  },
];

export const SKIN_TYPES: Record<SkinType, { label: string; emoji: string; blurb: string; timelineNote: string }> = {
  dry: { label: 'Dry', emoji: '🌾', blurb: 'Your skin holds less moisture, so it can feel tight or flaky. Moisturising after showers will be your best friend.', timelineNote: 'Dry skin can need a slower start with active products — try every other day for the first week if you feel any sting.' },
  oily: { label: 'Oily', emoji: '✨', blurb: 'Your skin makes a bit more oil. Lightweight textures and gentle exfoliation tend to suit you well.', timelineNote: 'Oily skin usually tolerates actives well — consistency is your main job.' },
  combination: { label: 'Combination', emoji: '🌗', blurb: 'Some areas are oilier, others drier. You can follow the standard routine and adjust spot by spot.', timelineNote: 'Your timeline follows the typical range.' },
  sensitive: { label: 'Sensitive', emoji: '🌸', blurb: 'Your skin reacts more easily. Patch-testing and a slower start help you get results without irritation.', timelineNote: 'Sensitive skin: patch-test first and ease in (every other day in week 1). Your timeline may start ~1 week slower — that’s fine.' },
  acne: { label: 'Acne-prone', emoji: '🫧', blurb: 'Your pores clog more easily, leading to bumps. Salicylic acid is especially helpful for you.', timelineNote: 'Acne-prone skin may “purge” briefly (a few extra bumps) in weeks 2–6 with acids, as pores clear. It should settle.' },
};

// ---------------------------------------------------------------------
// "IS THIS NORMAL?" CHECKER — symptom list depends on the product kind
// ---------------------------------------------------------------------
export const SYMPTOMS: Record<Kind, { id: SymptomId; label: string; emoji: string }[]> = {
  skin: [
    { id: 'tingling', label: 'Tingling', emoji: '✨' },
    { id: 'dryness', label: 'Dryness', emoji: '🏜️' },
    { id: 'redness', label: 'Redness', emoji: '🔴' },
    { id: 'itching', label: 'Itching', emoji: '🤚' },
    { id: 'darkening', label: 'Darkening', emoji: '🌑' },
    { id: 'nochange', label: 'No change yet', emoji: '⏳' },
  ],
  scalp: [
    { id: 'shedding', label: 'More shedding', emoji: '🪮' },
    { id: 'itching', label: 'Itchy scalp', emoji: '🤚' },
    { id: 'dryness', label: 'Dry hair/scalp', emoji: '🏜️' },
    { id: 'greasy', label: 'Greasy scalp', emoji: '💧' },
    { id: 'redness', label: 'Redness / rash', emoji: '🔴' },
    { id: 'nochange', label: 'No change yet', emoji: '⏳' },
  ],
  supplement: [
    { id: 'stomach', label: 'Upset stomach', emoji: '🤢' },
    { id: 'breakouts', label: 'Breakouts', emoji: '🫧' },
    { id: 'allergy', label: 'Rash / swelling', emoji: '🔴' },
    { id: 'nochange', label: 'No change yet', emoji: '⏳' },
  ],
};

export type Verdict = 'normal' | 'watch' | 'stop';

export function checkSymptom(symptom: SymptomId, product: Product, goal: Goal, week: number, skin: SkinType): { verdict: Verdict; title: string; body: string } {
  const sensitive = skin === 'sensitive' || skin === 'dry';
  switch (symptom) {
    case 'tingling':
      if (product.isAcid)
        return { verdict: 'normal', title: 'Usually normal', body: `A mild tingle that fades within a minute is common with acids, especially in the first weeks.${sensitive ? ' With your skin type, try every other day until it settles.' : ''} If it turns into burning or doesn’t fade, stop and consult a dermatologist.` };
      return { verdict: 'watch', title: 'Keep an eye on it', body: 'This product isn’t an acid, so tingling isn’t expected on healthy skin (very dry or cracked spots can sting briefly). If it continues, pause and consult a dermatologist.' };
    case 'dryness':
      if (product.kind === 'scalp')
        return { verdict: 'normal', title: 'Common, and fixable', body: 'Some scalp products (especially anti-dandruff ones) can leave hair a little drier. Use a gentle conditioner on the lengths only. If your scalp cracks, burns or flakes more, pause and consult a dermatologist.' };
      return {
        verdict: week <= 3 ? 'normal' : 'watch',
        title: week <= 3 ? 'Common early on' : 'Worth adjusting',
        body: week <= 3 ? 'Some dryness in the first few weeks is common while skin adjusts. A plain moisturiser afterwards usually helps.' : 'Dryness this far in may mean you need more moisture. Add a moisturiser and try using it every other day for a week. If skin cracks or hurts, consult a dermatologist.',
      };
    case 'redness':
      return { verdict: 'stop', title: 'Pause and check', body: 'Redness that lasts more than a few minutes isn’t something to push through. Stop using it for now. If it doesn’t settle within a day or two, or you see a rash or swelling, please consult a dermatologist.' };
    case 'itching':
      if (product.goals.includes('dandruff') && week <= 2)
        return { verdict: 'watch', title: 'Give it a little time', body: 'An itchy scalp is often the dandruff itself, and usually calms within 1–2 weeks of regular use. If itching gets worse, or you see a rash, stop and consult a dermatologist.' };
      return { verdict: 'stop', title: 'Pause and check', body: 'Ongoing itching can be a sign of irritation or allergy. Stop for now and let your skin calm. If there’s a rash, hives or swelling, consult a dermatologist before using it again.' };
    case 'darkening':
      if (product.isAcid && week <= 4)
        return { verdict: 'watch', title: 'Watch closely', body: 'Skin can look slightly darker for a short while if it’s irritated, or as surface cells shed. If it comes with burning, redness or itching, stop and consult a dermatologist. Use sunscreen on exposed areas while using acids.' };
      return { verdict: 'watch', title: 'Worth checking', body: 'Darkening isn’t expected at this stage. Check for irritation, friction (tight clothes, shaving) or sun exposure. If it continues for 2+ weeks or comes with irritation, consult a dermatologist.' };
    case 'shedding':
      if (week <= 6)
        return { verdict: 'watch', title: 'Can be temporary', body: 'Some people notice a short, temporary rise in shedding when starting a scalp routine. It should settle within a few weeks. If it’s heavy, patchy, or still rising after week 6, see a dermatologist.' };
      return { verdict: 'stop', title: 'Worth a check-up', body: 'Increasing hair fall this far in isn’t expected. Hair fall has many possible causes (iron, thyroid, stress, hormones). Please see a dermatologist — a simple blood test often helps find the reason.' };
    case 'greasy':
      return { verdict: 'normal', title: 'Usually just the formula', body: 'Some scalp serums can make roots look a bit greasy. Applying at night and washing as usual is fine. If it causes itch, bumps or flakes, cut back and see how your scalp responds.' };
    case 'stomach':
      return { verdict: 'watch', title: 'Usually settles', body: 'Mild tummy upset can happen in the first days. Taking it after a meal often helps. If it lasts more than a week, or you have pain, vomiting or diarrhoea, stop and check with your doctor.' };
    case 'breakouts':
      return { verdict: 'watch', title: 'Worth watching', body: 'Some people notice a few breakouts with certain supplements (for example, high-dose biotin). If they keep spreading after 2–3 weeks, pause and see whether they calm — and check with a dermatologist.' };
    case 'allergy':
      return { verdict: 'stop', title: 'Stop and get help', body: 'A rash, swelling, or trouble breathing can be an allergic reaction. Stop taking it. If you have swelling of the face or lips, or trouble breathing, get medical help right away.' };
    case 'nochange': {
      const early = week < goal.visibleFrom;
      return {
        verdict: 'normal',
        title: early ? 'Completely normal' : 'Still within range',
        body: early
          ? `You’re in week ${week}. For ${goal.label.toLowerCase()}, changes usually start around week ${goal.visibleFrom}–${goal.visibleTo}. It’s working on it — it just isn’t visible yet.`
          : `You’re in week ${week}. Changes for ${goal.label.toLowerCase()} usually show between weeks ${goal.visibleFrom}–${goal.visibleTo}${product.photoHint ? ', and are easier to see in photos than in the mirror. Compare your week 0 and latest photos in Progress' : ', and often feel subtle — check your rating trend in Progress'}. If you’ve been consistent past week ${goal.visibleTo + 2} with no change, a doctor or dermatologist can help you choose next steps.`,
      };
    }
  }
}

// ---------------------------------------------------------------------
// TODAY'S TIPS (linking wellness to the goal)
// ---------------------------------------------------------------------
export const TIPS: { goals: GoalId[] | 'all'; text: string; tag: string }[] = [
  { goals: ['pigmentation', 'uneven', 'tan', 'glow', 'wrinkles'], tag: 'Sleep', text: 'Sleep is when skin does most of its repair work — 7+ hours supports a more even tone.' },
  { goals: 'all', tag: 'Water', text: 'Well-hydrated skin reflects light better. Aim for 6–8 glasses today.' },
  { goals: ['dryness', 'strawberry'], tag: 'Shower', text: 'Very hot showers strip natural oils. Lukewarm water + moisturiser on damp skin locks in more hydration.' },
  { goals: ['odour'], tag: 'Fabric', text: 'Breathable cotton lets underarms stay drier, which helps keep odour-causing bacteria down.' },
  { goals: ['acne'], tag: 'Sweat', text: 'After a workout, rinse off sweat soon — sitting in damp clothes can clog body pores.' },
  { goals: ['pigmentation', 'uneven'], tag: 'Friction', text: 'Tight clothing and dry shaving cause friction, which can darken skin over time. Softer fabrics help.' },
  { goals: ['tan', 'pigmentation', 'uneven', 'wrinkles', 'glow', 'lips'], tag: 'Sun', text: 'Even short daily sun exposure adds up. Protecting skin keeps your progress from being undone.' },
  { goals: 'all', tag: 'Stress', text: 'Stress hormones can show up on skin and hair. A 5-minute walk or a few slow breaths genuinely count.' },
  { goals: 'all', tag: 'Consistency', text: 'Most care works on a ~28-day skin cycle (and hair on even longer ones). Small daily habits beat big occasional efforts.' },
  { goals: ['acne', 'strawberry'], tag: 'Bedding', text: 'Changing pillowcases and towels often reduces the oil and bacteria that reach your skin.' },
  { goals: ['dryness', 'lips'], tag: 'Water', text: 'Dry skin and lips benefit from both sides: drink water, and seal moisture in from the outside.' },
  { goals: ['hairfall', 'hairgrowth', 'postpartum'], tag: 'Protein', text: 'Hair is made of protein. Dal, eggs, paneer, curd or sprouts in your meals give it building blocks.' },
  { goals: ['hairfall', 'hairgrowth', 'postpartum', 'breakage'], tag: 'Gentle', text: 'Wet hair breaks easily. Pat dry, detangle from the ends up, and skip tight buns on wet hair.' },
  { goals: ['hairfall', 'postpartum'], tag: 'Iron', text: 'Low iron is a common cause of hair fall in women. If it’s heavy, ask your doctor about a simple blood test.' },
  { goals: ['dandruff'], tag: 'Wash', text: 'Sweat and oil feed dandruff yeast. Washing after workouts or sweaty days helps keep flakes away.' },
  { goals: ['breakage'], tag: 'Heat', text: 'Heat tools weaken hair over time. Use the lowest heat that works and a protectant spray.' },
  { goals: ['sleep', 'stress'], tag: 'Screens', text: 'Dim screens 30 minutes before bed. Your body’s sleep signal rises in low light.' },
  { goals: ['sleep', 'stress'], tag: 'Routine', text: 'Waking at the same time every day — even weekends — steadies your sleep more than anything else.' },
  { goals: ['nutrition'], tag: 'Plate', text: 'A colourful plate (greens, fruit, dal, curd) covers more nutrients than any single supplement.' },
  { goals: ['cycle'], tag: 'Track', text: 'Note your period start dates. Over 2–3 months, they tell you (and your doctor) far more than memory.' },
  { goals: ['cycle'], tag: 'Move', text: 'Regular movement — even a daily 20-minute walk — supports hormonal health and mood.' },
  { goals: ['wrinkles'], tag: 'Patience', text: 'Collagen rebuilds over months. Hydration makes skin look smoother this week; lines change over seasons.' },
  { goals: ['lips'], tag: 'Habit', text: 'Licking lips dries them out faster. Keep your lip care where you can reach it.' },
];

// ---------------------------------------------------------------------
// FAQ (switching / combining worries)
// ---------------------------------------------------------------------
export const FAQ: { q: string; a: string }[] = [
  { q: 'Can I use two acids together?', a: 'Usually yes, if they’re on different areas or at different times (e.g. a salicylic body wash in the shower and an acid roll-on on underarms). Avoid layering two leave-on acids on the same spot until you know how your skin reacts. If you feel stinging or see redness, cut back to one.' },
  { q: 'Will switching products cause a reaction?', a: 'Not usually — but any new product can. Patch-test on a small area for 24–48 hours first, and introduce one new product at a time so you know what’s working (or not).' },
  { q: 'Can I take two different gummies together?', a: 'Often yes, but check both labels so you don’t double up on the same vitamin or mineral. If you take medicines, are pregnant or breastfeeding, ask your doctor first.' },
  { q: 'Do I have to start my timeline again if I switch?', a: 'For the same goal, you keep the progress you’ve made. A new product with a different active may take its own few weeks to show results, so expect a fresh, shorter wait.' },
  { q: 'What if I take a break?', a: 'Short breaks are fine. Results like even tone or fuller hair build slowly and can fade slowly too, so getting back on track sooner helps you keep what you’ve gained.' },
];

export const DISCLAIMER = 'Not medical advice. Consult a dermatologist or doctor for concerns.';
export const TIMELINE_LABEL = 'Typical ranges based on how these ingredients work. Results vary.';

// ---------------------------------------------------------------------
// AFTER THE TIMELINE ENDS — how to continue, why, and the advantage
// ---------------------------------------------------------------------
export interface Maintenance {
  title: string;
  expected: string;
  normal: string[];
  notNormal: string[];
  why: string;
  how: string[];
  advantage: string[];
}

export const MAINTENANCE: Record<Kind, Maintenance> = {
  skin: {
    title: 'Keeping your results',
    expected: 'You’ve finished the typical timeline. From here, the goal is to hold on to what you’ve gained — and keep improving slowly.',
    normal: ['Results holding steady', 'Small, slow improvements'],
    notNormal: ['New irritation after months of no issues'],
    why: 'Your skin renews itself every ~28 days. New dark cells, tan and clogged pores keep forming, so if you stop completely, results usually fade back over a few weeks to months.',
    how: [
      'Keep using it. With exfoliating acids, many people drop to every other day once they’re happy.',
      'Sunscreen stays every day — it protects what you’ve gained.',
      'Keep tapping on Today and do a photo check-in once a month.',
      'When you’re running low, your Report shows your proof before you buy again.',
    ],
    advantage: [
      'You keep the results you waited months for.',
      'Your photos and ratings keep building your own proof.',
      'You’ll notice early if things start slipping.',
    ],
  },
  scalp: {
    title: 'Keeping your hair gains',
    expected: 'You’ve finished the typical timeline. Hair keeps cycling — new hairs grow while old ones rest and shed — so the routine keeps the balance on your side.',
    normal: ['Hair fall staying lower', 'Continued slow thickening'],
    notNormal: ['Hair fall clearly rising again — see a dermatologist'],
    why: 'Each hair grows for years, then rests and sheds. If you stop scalp care, the old pattern (more fall, or dandruff) usually comes back slowly over a few months.',
    how: [
      'Keep your routine going. For dandruff products, many people drop to once or twice a week to maintain.',
      'Do a parting photo once a month in the same light.',
      'If hair fall returns, check sleep, stress and iron — and see a dermatologist if needed.',
    ],
    advantage: [
      'New growth has time to thicken and lengthen.',
      'You keep the lower hair fall you’ve reached.',
      'Monthly photos show slow changes your mirror misses.',
    ],
  },
  supplement: {
    title: 'Steady support',
    expected: 'You’ve finished the typical timeline. Supplements only work while you’re taking them, so this is a good moment to look back at your ratings and decide.',
    normal: ['Feeling steady', 'Rating holding or rising'],
    notNormal: ['Any new reaction — stop and ask your doctor'],
    why: 'Your body uses these nutrients every day and doesn’t store most of them for long. If you stop, any benefit usually fades over weeks.',
    how: [
      'Look at your rating trend in Progress. Is it better than week 0?',
      'If it helped, keep taking it daily and check in every few weeks.',
      'If you saw no change after the full timeline, it may not be what you need. Talk to your doctor (a blood test can help).',
    ],
    advantage: [
      'You decide with evidence, not guesswork.',
      'You keep the benefit you noticed.',
      'You don’t keep paying for something that isn’t helping you.',
    ],
  },
};

// ---------------------------------------------------------------------
// GOAL GROUPS (first onboarding screen) and DEMO PRESETS
// ---------------------------------------------------------------------
export const GOAL_GROUPS: { label: string; emoji: string; goals: GoalId[] }[] = [
  { label: 'Hair', emoji: '💇‍♀️', goals: ['hairfall', 'hairgrowth', 'dandruff', 'postpartum', 'breakage'] },
  { label: 'Skin & body', emoji: '🧴', goals: ['pigmentation', 'odour', 'acne', 'strawberry', 'dryness', 'tan', 'uneven'] },
  { label: 'Face', emoji: '🪞', goals: ['glow', 'wrinkles', 'lips'] },
  { label: 'Wellness', emoji: '🌙', goals: ['sleep', 'stress', 'nutrition', 'cycle'] },
];

/** Products suggested for a goal, in catalogue order. */
export const productsForGoal = (g: GoalId) => PRODUCT_LIST.filter((p) => p.goals.includes(g));

export interface DemoPreset {
  id: string;
  label: string;
  emoji: string;
  blurb: string;
  goal: GoalId; // main goal
  goals?: GoalId[]; // all goals (if more than one)
  products: ProductId[];
}

export const DEMO_PRESETS: DemoPreset[] = [
  { id: 'full', label: 'Full routine · 3 goals', emoji: '🌟', blurb: 'Pigmentation + hair fall + sleep: Roll-On, Biotin Gummies, Magnesium Gummies', goal: 'pigmentation', goals: ['pigmentation', 'hairfall', 'sleep'], products: ['rollon', 'biotin', 'magnesium'] },
  { id: 'underarm', label: 'Dark underarms', emoji: '🌸', blurb: 'Underarm Roll-On + Salicylic Body Wash', goal: 'pigmentation', products: ['rollon', 'bodywash'] },
  { id: 'hair', label: 'Hair fall', emoji: '💇‍♀️', blurb: 'Biotin Gummies + Rosemary Serum', goal: 'hairfall', products: ['biotin', 'rosemarySerum'] },
  { id: 'acne', label: 'Body acne', emoji: '🫧', blurb: 'AHA BHA Body Wash + Urea Lotion', goal: 'acne', products: ['ahaWash', 'lotion'] },
  { id: 'sleep', label: 'Sleep & stress', emoji: '😴', blurb: 'Magnesium Gummies — shows life after the timeline ends', goal: 'sleep', products: ['magnesium'] },
];
