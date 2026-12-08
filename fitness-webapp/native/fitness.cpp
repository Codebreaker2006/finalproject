#include "fitness.h"
#include <algorithm>
#include <cmath>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <stdexcept>

using namespace std;

const string PROFILE_FILE = "profile_save.txt";
const string LOG_FILE = "weight_log.csv";

User::User() :
    currentSex(Sex::male),
    currentActivityLevel(ActivityLevel::Sedentary),
    currentMealType(MealType::breakfast),
    currentExerciseCategory(ExerciseCategory::cardio),
    currentUnitSystem(UnitSystem::Metric),
    currentHeightUnit(HeightUnit::meter),
    currentWeightUnit(WeightUnit::kg),
    weight(0.0),
    height(0.0) {
}

User::User(double w, double h) :
    currentSex(Sex::male),
    currentActivityLevel(ActivityLevel::Sedentary),
    currentMealType(MealType::breakfast),
    currentExerciseCategory(ExerciseCategory::cardio),
    currentUnitSystem(UnitSystem::Metric),
    currentHeightUnit(HeightUnit::meter),
    currentWeightUnit(WeightUnit::kg),
    weight(w),
    height(h) {
}

double User::getWeight() const { return weight; }
double User::getHeight() const { return height; }
void User::setWeight(double newWeight) { weight = newWeight; }
void User::setHeight(double newHeight) { height = newHeight; }

Sex User::getCurrentSex() const { return currentSex; }
ActivityLevel User::getCurrentActivity() const { return currentActivityLevel; }
MealType User::getCurrentMeal() const { return currentMealType; }
ExerciseCategory User::getCurrentExercise() const { return currentExerciseCategory; }
UnitSystem User::getCurrentUnitSystem() const { return currentUnitSystem; }
HeightUnit User::getHeightUnit() const { return currentHeightUnit; }
WeightUnit User::getWeightUnit() const { return currentWeightUnit; }

void User::setSex(Sex newSex) { currentSex = newSex; }
void User::setActivityLevel(ActivityLevel newActivity) { currentActivityLevel = newActivity; }
void User::setMealType(MealType newMeal) { currentMealType = newMeal; }
void User::setExerciseLevel(ExerciseCategory newExercise) { currentExerciseCategory = newExercise; }
void User::setUnitSystem(UnitSystem newUnit) { currentUnitSystem = newUnit; }
void User::setHeightUnit(HeightUnit newHeightUnit) { currentHeightUnit = newHeightUnit; }
void User::setWeightUnit(WeightUnit newWeightUnit) { currentWeightUnit = newWeightUnit; }

string User::serialize() const {
    ostringstream out;
    out << static_cast<int>(currentSex) << ','
        << static_cast<int>(currentActivityLevel) << ','
        << static_cast<int>(currentMealType) << ','
        << static_cast<int>(currentExerciseCategory) << ','
        << static_cast<int>(currentUnitSystem) << ','
        << static_cast<int>(currentHeightUnit) << ','
        << static_cast<int>(currentWeightUnit) << ','
        << weight << ','
        << height;
    return out.str();
}

User User::deserialize(const string& data) {
    istringstream in(data);
    string field;
    int sexVal, activityVal, mealVal, exerciseVal, unitSystemVal, heightUnitVal, weightUnitVal;
    double w, h;

    auto nextInt = [&](int& out) {
        if (!getline(in, field, ',')) {
            throw invalid_argument("Malformed User data: missing field.");
        }
        out = stoi(field);
        };

    nextInt(sexVal);
    nextInt(activityVal);
    nextInt(mealVal);
    nextInt(exerciseVal);
    nextInt(unitSystemVal);
    nextInt(heightUnitVal);
    nextInt(weightUnitVal);

    if (!getline(in, field, ',')) throw invalid_argument("Malformed User data: missing weight.");
    w = stod(field);
    if (!getline(in, field, ',')) throw invalid_argument("Malformed User data: missing height.");
    h = stod(field);

    User user(w, h);
    user.setSex(static_cast<Sex>(sexVal));
    user.setActivityLevel(static_cast<ActivityLevel>(activityVal));
    user.setMealType(static_cast<MealType>(mealVal));
    user.setExerciseLevel(static_cast<ExerciseCategory>(exerciseVal));
    user.setUnitSystem(static_cast<UnitSystem>(unitSystemVal));
    user.setHeightUnit(static_cast<HeightUnit>(heightUnitVal));
    user.setWeightUnit(static_cast<WeightUnit>(weightUnitVal));
    return user;
}

BMIcalculatorMetric::BMIcalculatorMetric(double w, double h) : weight(w), height(h) {}

double BMIcalculatorMetric::calculateBMI() const {
    if (height <= 0.0) throw invalid_argument("Height must be greater than zero.");
    return weight / (height * height);
}

BMIcalculatorImperial::BMIcalculatorImperial(double w, double hInches) : weight(w), heightInches(hInches) {}

double BMIcalculatorImperial::calculateBMI() const {
    if (heightInches <= 0.0) throw invalid_argument("Height in inches must be greater than zero.");
    return (weight / (heightInches * heightInches)) * 703.0;
}

IdealWeightCalculator::IdealWeightCalculator(double heightInMeters) : heightInMeters(heightInMeters) {}

double IdealWeightCalculator::calculateIdealWeight() const {
    if (heightInMeters <= 0.0) throw invalid_argument("Height must be greater than zero.");
    const double lowWeightKg = 18.5 * heightInMeters * heightInMeters;
    const double highWeightKg = 24.9 * heightInMeters * heightInMeters;
    return (lowWeightKg + highWeightKg) / 2.0;
}

double GoalPlanner::getActivityMultiplier(ActivityLevel level) {
    switch (level) {
    case ActivityLevel::Sedentary:  return 1.2;
    case ActivityLevel::light:      return 1.375;
    case ActivityLevel::moderate:   return 1.55;
    case ActivityLevel::active:     return 1.725;
    case ActivityLevel::veryactive: return 1.9;
    }
    return 1.2;
}

ActivityLevel GoalPlanner::getNextActivityLevel(ActivityLevel current) {
    switch (current) {
    case ActivityLevel::Sedentary:  return ActivityLevel::light;
    case ActivityLevel::light:      return ActivityLevel::moderate;
    case ActivityLevel::moderate:   return ActivityLevel::active;
    case ActivityLevel::active:     return ActivityLevel::veryactive;
    case ActivityLevel::veryactive: return ActivityLevel::veryactive;
    }
    return ActivityLevel::moderate;
}

string GoalPlanner::activityToString(ActivityLevel level) {
    switch (level) {
    case ActivityLevel::Sedentary:  return "Sedentary";
    case ActivityLevel::light:      return "Light";
    case ActivityLevel::moderate:   return "Moderate";
    case ActivityLevel::active:     return "Active (Moderate-High)";
    case ActivityLevel::veryactive: return "Very Active";
    }
    return "Sedentary";
}

string GoalPlanner::mealToString(MealType meal) {
    switch (meal) {
    case MealType::breakfast: return "Breakfast";
    case MealType::lunch:     return "Lunch";
    case MealType::dinner:    return "Dinner";
    case MealType::snack:     return "Snack";
    }
    return "Breakfast";
}

string GoalPlanner::exerciseToString(ExerciseCategory cat) {
    switch (cat) {
    case ExerciseCategory::cardio:      return "Cardio";
    case ExerciseCategory::strength:    return "Strength";
    case ExerciseCategory::flexibility: return "Flexibility";
    case ExerciseCategory::sports:      return "Sports";
    }
    return "Cardio";
}

FitnessPlan GoalPlanner::generatePlan(const User& user, int age, double targetWeight, int weeks) {
    if (age <= 0 || weeks <= 0 || targetWeight <= 0.0) {
        throw invalid_argument("Age, target weight, and weeks must be greater than zero.");
    }

    const bool isImperial = (user.getCurrentUnitSystem() == UnitSystem::Imperial);
    const double weightKg = isImperial ? user.getWeight() * 0.45359237 : user.getWeight();
    const double targetKg = isImperial ? targetWeight * 0.45359237 : targetWeight;
    const double heightCm = isImperial ? user.getHeight() * 2.54 : user.getHeight() * 100.0;

    double bmr = (10.0 * weightKg) + (6.25 * heightCm) - (5.0 * age);
    bmr += (user.getCurrentSex() == Sex::male) ? 5.0 : -161.0;

    const double currentMult = getActivityMultiplier(user.getCurrentActivity());
    const double currentTdee = bmr * currentMult;

    const double rawDailyDelta = ((targetKg - weightKg) * 7700.0) / (weeks * 7.0);
    const double safeDailyDelta = clamp(rawDailyDelta, -1000.0, 750.0);

    ActivityLevel nextLevel = user.getCurrentActivity();
    double extraExerciseBurn = 0.0;
    const bool losingWeight = targetKg < weightKg;
    if ((losingWeight || user.getCurrentActivity() == ActivityLevel::Sedentary) &&
        user.getCurrentActivity() != ActivityLevel::veryactive) {
        nextLevel = getNextActivityLevel(user.getCurrentActivity());
        extraExerciseBurn = bmr * (getActivityMultiplier(nextLevel) - currentMult);
    }

    const double floorCalories = (user.getCurrentSex() == Sex::male) ? 1500.0 : 1200.0;
    const double recommendedCalories = max(
        floorCalories,
        currentTdee + safeDailyDelta + extraExerciseBurn
    );

    FitnessPlan plan;
    plan.bmr = bmr;
    plan.currentTdee = currentTdee;
    plan.recommendedDailyCalories = recommendedCalories;
    plan.dailyCalorieDelta = recommendedCalories - currentTdee;
    plan.currentActivity = user.getCurrentActivity();
    plan.recommendedActivity = nextLevel;
    plan.extraExerciseBurnPerDay = extraExerciseBurn;

    const double weeklyKgChange = (safeDailyDelta * 7.0) / 7700.0;
    for (int w = 0; w <= weeks; ++w) {
        double projectedKg = weightKg + (weeklyKgChange * w);
        double displayWeight = isImperial ? projectedKg * 2.20462 : projectedKg;
        plan.weightCurve.push_back({ w, round(displayWeight * 10.0) / 10.0 });
    }

    if (losingWeight) {
        plan.meals = {
            {MealType::breakfast, "Greek yogurt parfait with berries & chia", static_cast<int>(recommendedCalories * 0.25), 25},
            {MealType::lunch,     "Grilled chicken or tofu quinoa bowl",     static_cast<int>(recommendedCalories * 0.35), 40},
            {MealType::dinner,    "Baked salmon or lentils & roasted veggies", static_cast<int>(recommendedCalories * 0.30), 35},
            {MealType::snack,     "Apple slices with almond butter",          static_cast<int>(recommendedCalories * 0.10), 8}
        };
    }
    else {
        plan.meals = {
            {MealType::breakfast, "Protein oats with banana & peanut butter", static_cast<int>(recommendedCalories * 0.25), 32},
            {MealType::lunch,     "Chicken, brown rice & avocado bowl",       static_cast<int>(recommendedCalories * 0.35), 45},
            {MealType::dinner,    "Salmon, sweet potato & sauteed greens",    static_cast<int>(recommendedCalories * 0.30), 40},
            {MealType::snack,     "Trail mix & protein shake",                static_cast<int>(recommendedCalories * 0.10), 20}
        };
    }

    return plan;
}

void GoalPlanner::printTerminalReport(const User& user, int age, double targetWeight, int weeks, const FitnessPlan& plan) {
    const bool isImperial = (user.getCurrentUnitSystem() == UnitSystem::Imperial);
    const string unit = isImperial ? "lbs" : "kg";
    const double heightM = isImperial ? user.getHeight() * 0.0254 : user.getHeight();
    const double bmi = isImperial
        ? BMIcalculatorImperial(user.getWeight(), user.getHeight()).calculateBMI()
        : BMIcalculatorMetric(user.getWeight(), user.getHeight()).calculateBMI();
    const double idealKg = IdealWeightCalculator(heightM).calculateIdealWeight();
    const double idealDisplay = isImperial ? idealKg * 2.20462 : idealKg;

    cout << fixed << setprecision(1);
    cout << "\n================ FITNESS & GOAL REPORT ================\n";
    cout << "Age: " << age
        << " | Current: " << user.getWeight() << " " << unit
        << " | Goal: " << targetWeight << " " << unit << " in " << weeks << " weeks\n";
    cout << "BMI: " << bmi << " | Ideal Weight: ~" << idealDisplay << " " << unit << "\n";

    cout << "\n--- Calorie & Exercise Plan ---\n";
    cout << "BMR: " << round(plan.bmr) << " kcal/day\n";
    cout << "Current Maintenance (TDEE): " << round(plan.currentTdee) << " kcal/day\n";
    cout << "Recommended Daily Intake:   " << round(plan.recommendedDailyCalories) << " kcal/day ("
        << (plan.dailyCalorieDelta >= 0 ? "+" : "") << round(plan.dailyCalorieDelta) << " kcal/day)\n";

    if (plan.recommendedActivity != plan.currentActivity) {
        cout << "Exercise Step-Up: Increase from " << activityToString(plan.currentActivity)
            << " -> " << activityToString(plan.recommendedActivity)
            << " (" << exerciseToString(user.getCurrentExercise()) << ")\n";
        cout << "  -> Burns ~" << round(plan.extraExerciseBurnPerDay)
            << " extra kcal/day so your food cut stays manageable.\n";
    }
    else {
        cout << "Exercise Level: Maintain " << activityToString(plan.currentActivity)
            << " (" << exerciseToString(user.getCurrentExercise()) << ").\n";
    }

    cout << "\n--- Recommended Daily Meals (Focus: " << mealToString(user.getCurrentMeal()) << ") ---\n";
    for (const auto& m : plan.meals) {
        string marker = (m.type == user.getCurrentMeal()) ? " *" : "  ";
        cout << marker << " " << left << setw(10) << mealToString(m.type) << ": "
            << setw(42) << m.name << right << setw(5) << m.calories << " kcal (" << m.proteinGrams << "g protein)\n";
    }

    cout << "\n--- Projected Weight Graph (" << unit << ") ---\n";
    double minW = plan.weightCurve.front().projectedWeight;
    double maxW = minW;
    for (const auto& pt : plan.weightCurve) {
        minW = min(minW, pt.projectedWeight);
        maxW = max(maxW, pt.projectedWeight);
    }
    double span = max(1.0, maxW - minW);

    for (const auto& pt : plan.weightCurve) {
        int barLen = 10 + static_cast<int>(round(((pt.projectedWeight - minW) / span) * 25.0));
        cout << "Wk " << setw(2) << pt.week << " | " << setw(6) << pt.projectedWeight << " " << unit << " | ";
        for (int i = 0; i < barLen; ++i) cout << '#';
        cout << "\n";
    }
    cout << "=======================================================\n";
}

void saveProfileToFile(const User& user, int age, double targetWeight, int weeks) {
    ofstream out(PROFILE_FILE);
    if (!out) {
        cerr << "Warning: Could not write to " << PROFILE_FILE << "\n";
        return;
    }
    out << user.serialize() << "\n";
    out << age << ',' << targetWeight << ',' << weeks << "\n";
    cout << "[Saved profile to " << PROFILE_FILE << "]\n";
}

bool loadProfileFromFile(User& user, int& age, double& targetWeight, int& weeks) {
    ifstream in(PROFILE_FILE);
    if (!in) return false;

    string userLine, goalLine;
    if (!getline(in, userLine) || !getline(in, goalLine)) return false;

    user = User::deserialize(userLine);

    istringstream g(goalLine);
    string field;
    if (!getline(g, field, ',')) return false;
    age = stoi(field);
    if (!getline(g, field, ',')) return false;
    targetWeight = stod(field);
    if (!getline(g, field, ',')) return false;
    weeks = stoi(field);
    return true;
}

void appendWeightLog(double weight, const string& unit) {
    bool needsHeader = false;
    {
        ifstream check(LOG_FILE);
        needsHeader = !check.good() || check.peek() == ifstream::traits_type::eof();
    }
    ofstream out(LOG_FILE, ios::app);
    if (!out) return;
    if (needsHeader) out << "entry,weight,unit\n";

    int count = 0;
    ifstream countIn(LOG_FILE);
    string line;
    while (getline(countIn, line)) ++count;
    int entryNum = max(1, count);

    out << entryNum << ',' << fixed << setprecision(1) << weight << ',' << unit << "\n";
    cout << "[Logged " << weight << " " << unit << " to " << LOG_FILE << "]\n";
}

void printWeightLogHistory() {
    ifstream in(LOG_FILE);
    if (!in) return;
    string line;
    if (!getline(in, line)) return;

    cout << "\n--- Saved Weigh-In History (" << LOG_FILE << ") ---\n";
    while (getline(in, line)) {
        istringstream ss(line);
        string entry, w, unit;
        if (getline(ss, entry, ',') && getline(ss, w, ',') && getline(ss, unit, ',')) {
            cout << "  Entry #" << entry << ": " << w << " " << unit << "\n";
        }
    }
}

int main() {
    cout << "1 = Run built-in sample person (and save)\n"
        << "2 = Enter my own stats (and save)\n"
        << "3 = Load saved profile & log new weight\n"
        << "Choose mode: ";
    int mode = 1;
    cin >> mode;

    User user;
    int age = 28;
    double targetWeight = 185.0;
    int weeks = 16;

    if (mode == 3) {
        if (!loadProfileFromFile(user, age, targetWeight, weeks)) {
            cout << "No saved profile found in " << PROFILE_FILE << ". Run mode 1 or 2 first.\n";
            return 1;
        }
        string unit = (user.getCurrentUnitSystem() == UnitSystem::Imperial) ? "lbs" : "kg";
        cout << "Loaded profile (current weight: " << user.getWeight() << " " << unit << ").\n";
        cout << "Enter today's weight (" << unit << ", or 0 to keep current): ";
        double newW = 0.0;
        cin >> newW;
        if (newW > 0.0) {
            user.setWeight(newW);
            saveProfileToFile(user, age, targetWeight, weeks);
            appendWeightLog(newW, unit);
        }
    }
    else if (mode == 1) {
        user.setUnitSystem(UnitSystem::Imperial);
        user.setHeightUnit(HeightUnit::ftin);
        user.setWeightUnit(WeightUnit::lbs);
        user.setSex(Sex::male);
        user.setWeight(210.0);
        user.setHeight(70.0);
        user.setActivityLevel(ActivityLevel::moderate);
        user.setExerciseLevel(ExerciseCategory::cardio);
        user.setMealType(MealType::dinner);

        saveProfileToFile(user, age, targetWeight, weeks);
        appendWeightLog(user.getWeight(), "lbs");
    }
    else {
        int unitChoice, sexChoice, actChoice, exChoice, mealChoice;
        cout << "Unit system (1 = Metric, 2 = Imperial): ";
        cin >> unitChoice;
        cout << "Sex (1 = Male, 2 = Female): ";
        cin >> sexChoice;
        user.setSex(sexChoice == 2 ? Sex::female : Sex::male);
        cout << "Age: ";
        cin >> age;

        if (unitChoice == 1) {
            user.setUnitSystem(UnitSystem::Metric);
            user.setHeightUnit(HeightUnit::meter);
            user.setWeightUnit(WeightUnit::kg);
            double w, h;
            cout << "Current weight (kg): ";
            cin >> w;
            cout << "Height (m): ";
            cin >> h;
            cout << "Target weight (kg): ";
            cin >> targetWeight;
            user.setWeight(w);
            user.setHeight(h);
        }
        else {
            user.setUnitSystem(UnitSystem::Imperial);
            user.setHeightUnit(HeightUnit::ftin);
            user.setWeightUnit(WeightUnit::lbs);
            double w, ft, in;
            cout << "Current weight (lbs): ";
            cin >> w;
            cout << "Height (feet inches, e.g. 5 10): ";
            cin >> ft >> in;
            cout << "Target weight (lbs): ";
            cin >> targetWeight;
            user.setWeight(w);
            user.setHeight(ft * 12.0 + in);
        }

        cout << "Timeframe (weeks): ";
        cin >> weeks;
        cout << "Current activity (0=Sedentary, 1=Light, 2=Moderate, 3=Active, 4=Very Active): ";
        cin >> actChoice;
        user.setActivityLevel(static_cast<ActivityLevel>(clamp(actChoice, 0, 4)));
        cout << "Exercise category (0=Cardio, 1=Strength, 2=Flexibility, 3=Sports): ";
        cin >> exChoice;
        user.setExerciseLevel(static_cast<ExerciseCategory>(clamp(exChoice, 0, 3)));
        cout << "Focus meal (0=Breakfast, 1=Lunch, 2=Dinner, 3=Snack): ";
        cin >> mealChoice;
        user.setMealType(static_cast<MealType>(clamp(mealChoice, 0, 3)));

        string unit = (user.getCurrentUnitSystem() == UnitSystem::Imperial) ? "lbs" : "kg";
        saveProfileToFile(user, age, targetWeight, weeks);
        appendWeightLog(user.getWeight(), unit);
    }

    FitnessPlan plan = GoalPlanner::generatePlan(user, age, targetWeight, weeks);
    GoalPlanner::printTerminalReport(user, age, targetWeight, weeks, plan);
    printWeightLogHistory();
    return 0;
}