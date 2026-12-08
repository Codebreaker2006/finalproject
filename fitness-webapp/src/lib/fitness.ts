/**
 * Direct TypeScript port of native/fitness.h + native/fitness.cpp.
<<<<<<< HEAD
 * See native/README.md for why this app runs this port rather than the
 * C++ directly. If you change a formula in the C++ file, change it here too.
=======
 *
 * Vercel's serverless functions run JS/TS, not C++, so this file is what
 * actually powers the app's calculations. It mirrors the C++ source
 * field-for-field and formula-for-formula so the two stay in lockstep:
 *   - enums below  <->  enum class Sex / ActivityLevel / MealType / ...
 *   - ProfileData   <->  the private members of class User
 *   - calculateBmiMetric()   <->  BMIcalculatorMetric::calculateBMI()
 *   - calculateBmiImperial() <->  BMIcalculatorImperial::calculateBMI()
 *   - calculateIdealWeightKg() <-> IdealWeightCalculator::calculateIdealWeight()
 *
 * If you change a formula in the C++ file, change it here too.
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
 */

export enum Sex {
  male = "male",
  female = "female",
}

export enum ActivityLevel {
  Sedentary = "Sedentary",
  light = "light",
  moderate = "moderate",
  active = "active",
  veryactive = "veryactive",
}

export enum MealType {
  breakfast = "breakfast",
  lunch = "lunch",
  dinner = "dinner",
  snack = "snack",
}

export enum ExerciseCategory {
  cardio = "cardio",
  strength = "strength",
  flexibility = "flexibility",
  sports = "sports",
}

export enum UnitSystem {
  Metric = "Metric",
  Imperial = "Imperial",
}

export enum WeightUnit {
  kg = "kg",
  lbs = "lbs",
}

export enum HeightUnit {
  meter = "meter",
  ftin = "ftin",
}

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  [ActivityLevel.Sedentary]: "Sedentary (little or no exercise)",
  [ActivityLevel.light]: "Light (1-3 days/week)",
  [ActivityLevel.moderate]: "Moderate (3-5 days/week)",
  [ActivityLevel.active]: "Active (6-7 days/week)",
  [ActivityLevel.veryactive]: "Very active (hard exercise daily)",
};

export const EXERCISE_LABELS: Record<ExerciseCategory, string> = {
  [ExerciseCategory.cardio]: "Cardio",
  [ExerciseCategory.strength]: "Strength training",
  [ExerciseCategory.flexibility]: "Flexibility",
  [ExerciseCategory.sports]: "Sports",
};

export const MEAL_LABELS: Record<MealType, string> = {
  [MealType.breakfast]: "Breakfast",
  [MealType.lunch]: "Lunch",
  [MealType.dinner]: "Dinner",
  [MealType.snack]: "Snack",
};

<<<<<<< HEAD
=======
/** Mirrors the private members of the C++ `User` class. Weight/height are
 * always kept in metric base units (kg, meters) — same as fitness.cpp's
 * main(), which converts imperial input to metric before storing/computing. */
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
export interface ProfileData {
  sex: Sex;
  activityLevel: ActivityLevel;
  mealType: MealType;
  exerciseCategory: ExerciseCategory;
  unitSystem: UnitSystem;
  heightUnit: HeightUnit;
  weightUnit: WeightUnit;
  weightKg: number;
  heightM: number;
}

/** Port of BMIcalculatorMetric::calculateBMI() */
export function calculateBmiMetric(weightKg: number, heightM: number): number {
<<<<<<< HEAD
  if (heightM <= 0) throw new Error("Height must be greater than zero.");
=======
  if (heightM <= 0) {
    throw new Error("Height must be greater than zero.");
  }
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
  return weightKg / (heightM * heightM);
}

/** Port of BMIcalculatorImperial::calculateBMI() */
export function calculateBmiImperial(weightLbs: number, heightInches: number): number {
<<<<<<< HEAD
  if (heightInches <= 0) throw new Error("Height in inches must be greater than zero.");
=======
  if (heightInches <= 0) {
    throw new Error("Height in inches must be greater than zero.");
  }
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
  return (weightLbs / (heightInches * heightInches)) * 703.0;
}

/** Port of IdealWeightCalculator::calculateIdealWeight() */
export function calculateIdealWeightKg(heightM: number): number {
<<<<<<< HEAD
  if (heightM <= 0) throw new Error("Height must be greater than zero.");
=======
  if (heightM <= 0) {
    throw new Error("Height must be greater than zero.");
  }
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
  const lowBmi = 18.5;
  const highBmi = 24.9;
  const lowWeightKg = lowBmi * heightM * heightM;
  const highWeightKg = highBmi * heightM * heightM;
  return (lowWeightKg + highWeightKg) / 2.0;
}

const KG_PER_LB = 0.45359237;
const M_PER_INCH = 0.0254;

export function kgToLbs(kg: number): number {
  return kg / KG_PER_LB;
}
export function lbsToKg(lbs: number): number {
  return lbs * KG_PER_LB;
}
export function metersToInches(m: number): number {
  return m / M_PER_INCH;
}
export function inchesToMeters(inches: number): number {
  return inches * M_PER_INCH;
}

export interface BmiResult {
  bmi: number;
  category: "Underweight" | "Normal weight" | "Overweight" | "Obese";
}

export function classifyBmi(bmi: number): BmiResult["category"] {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal weight";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

<<<<<<< HEAD
=======
/** Computes BMI for a stored profile, using whichever formula matches the
 * user's preferred unit system — same branch fitness.cpp's main() took. */
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
export function getBmi(profile: ProfileData): BmiResult {
  let bmi: number;
  if (profile.unitSystem === UnitSystem.Imperial) {
    bmi = calculateBmiImperial(kgToLbs(profile.weightKg), metersToInches(profile.heightM));
  } else {
    bmi = calculateBmiMetric(profile.weightKg, profile.heightM);
  }
  return { bmi, category: classifyBmi(bmi) };
}

export interface IdealWeightResult {
  idealWeightKg: number;
  idealWeightLbs: number;
}

export function getIdealWeight(profile: ProfileData): IdealWeightResult {
  const idealWeightKg = calculateIdealWeightKg(profile.heightM);
  return { idealWeightKg, idealWeightLbs: kgToLbs(idealWeightKg) };
}
<<<<<<< HEAD
=======

export interface ExtendedProfileData extends ProfileData {
  age: number;
  targetWeightKg: number | null;
  goalWeeks: number;
}

export interface WeightPoint {
  week: number;
  projectedKg: number;
}

export interface MealRecommendation {
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  name: string;
  calories: number;
  proteinG: number;
  note: string;
}

export interface FitnessPlan {
  bmr: number;
  currentTdee: number;
  recommendedCalories: number;
  dailyCalorieDelta: number; // negative = cut, positive = surplus
  goalDirection: "lose" | "gain" | "maintain";
  currentActivity: ProfileData["activityLevel"];
  recommendedActivity: ProfileData["activityLevel"];
  extraExerciseBurn: number;
  activityAdvice: string;
  weightCurve: WeightPoint[];
  meals: MealRecommendation[];
}

const ACTIVITY_MULTIPLIER: Record<ProfileData["activityLevel"], number> = {
  Sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,      // moderate-high
  veryactive: 1.9,
};

const NEXT_ACTIVITY: Record<ProfileData["activityLevel"], ProfileData["activityLevel"]> = {
  Sedentary: "light",
  light: "moderate",
  moderate: "active", // steps moderate -> active (moderate-high)
  active: "veryactive",
  veryactive: "veryactive",
};

export function kgToLbs(kg: number): number {
  return kg * 2.2046226218;
}

export function generateFitnessPlan(profile: ExtendedProfileData): FitnessPlan {
  const heightCm = profile.heightM * 100;
  const weightKg = profile.weightKg;
  const age = profile.age > 0 ? profile.age : 25;
  const weeks = profile.goalWeeks > 0 ? profile.goalWeeks : 12;

  // Ideal midpoint (BMI 21.7) as fallback if user hasn't set a targetWeightKg yet
  const idealKg = 21.7 * profile.heightM * profile.heightM;
  const targetKg = profile.targetWeightKg && profile.targetWeightKg > 0 ? profile.targetWeightKg : idealKg;

  // Mifflin-St Jeor BMR
  const bmr =
    10 * weightKg +
    6.25 * heightCm -
    5 * age +
    (profile.sex === "male" ? 5 : -161);

  const currentMult = ACTIVITY_MULTIPLIER[profile.activityLevel] ?? 1.2;
  const currentTdee = bmr * currentMult;

  const diffKg = targetKg - weightKg;
  const goalDirection: FitnessPlan["goalDirection"] =
    Math.abs(diffKg) < 0.25 ? "maintain" : diffKg < 0 ? "lose" : "gain";

  // ~7700 kcal per kg of body weight; clamp daily delta to safe bounds
  const rawDailyDelta = (diffKg * 7700) / (weeks * 7);
  const safeDailyDelta = Math.max(-1000, Math.min(750, rawDailyDelta));

  // Recommend stepping up exercise level when losing weight or sedentary
  let recommendedActivity = profile.activityLevel;
  let extraExerciseBurn = 0;
  if (
    (goalDirection === "lose" || profile.activityLevel === "Sedentary") &&
    profile.activityLevel !== "veryactive"
  ) {
    recommendedActivity = NEXT_ACTIVITY[profile.activityLevel];
    extraExerciseBurn = bmr * (ACTIVITY_MULTIPLIER[recommendedActivity] - currentMult);
  }

  const floorCalories = profile.sex === "male" ? 1500 : 1200;
  const recommendedCalories = Math.round(
    Math.max(floorCalories, currentTdee + safeDailyDelta + extraExerciseBurn)
  );
  const dailyCalorieDelta = Math.round(recommendedCalories - currentTdee);

  const activityAdvice =
    recommendedActivity !== profile.activityLevel
      ? `Step up from ${profile.activityLevel} to ${recommendedActivity} (focus on ${profile.exerciseCategory}) to burn ~${Math.round(extraExerciseBurn)} extra kcal/day.`
      : `Maintain your ${profile.activityLevel} ${profile.exerciseCategory} routine to stay on pace.`;

  const weeklyKgChange = (safeDailyDelta * 7) / 7700;
  const weightCurve: WeightPoint[] = [];
  for (let w = 0; w <= weeks; w++) {
    weightCurve.push({
      week: w,
      projectedKg: Number((weightKg + weeklyKgChange * w).toFixed(2)),
    });
  }

  // Scale meals to daily calorie target (25% / 35% / 30% / 10%)
  const meals: MealRecommendation[] = [
    {
      mealType: "breakfast",
      name: goalDirection === "gain" ? "Protein oats with banana & peanut butter" : "Greek yogurt parfait with berries & chia",
      calories: Math.round(recommendedCalories * 0.25),
      proteinG: Math.round((recommendedCalories * 0.25 * 0.28) / 4),
      note: "High-protein start to steady energy",
    },
    {
      mealType: "lunch",
      name: goalDirection === "gain" ? "Chicken, brown rice & avocado power bowl" : "Grilled chicken or tofu quinoa salad",
      calories: Math.round(recommendedCalories * 0.35),
      proteinG: Math.round((recommendedCalories * 0.35 * 0.32) / 4),
      note: "Balanced complex carbs & lean protein",
    },
    {
      mealType: "dinner",
      name: goalDirection === "gain" ? "Salmon, sweet potato & sautéed greens" : "Baked salmon or lentils with roasted veggies",
      calories: Math.round(recommendedCalories * 0.30),
      proteinG: Math.round((recommendedCalories * 0.30 * 0.32) / 4),
      note: "Supports recovery after " + profile.exerciseCategory,
    },
    {
      mealType: "snack",
      name: goalDirection === "gain" ? "Trail mix & whey or soy shake" : "Apple slices with almond butter",
      calories: Math.round(recommendedCalories * 0.10),
      proteinG: Math.round((recommendedCalories * 0.10 * 0.25) / 4),
      note: "Keeps hunger controlled between meals",
    },
  ];

  return {
    bmr: Math.round(bmr),
    currentTdee: Math.round(currentTdee),
    recommendedCalories,
    dailyCalorieDelta,
    goalDirection,
    currentActivity: profile.activityLevel,
    recommendedActivity,
    extraExerciseBurn: Math.round(extraExerciseBurn),
    activityAdvice,
    weightCurve,
    meals,
  };
}
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
