#pragma once

#include <string>
#include <vector>

enum class Sex {
    male,
    female
};

enum class ActivityLevel {
    Sedentary,
    light,
    moderate,
    active,
    veryactive
};

enum class MealType {
    breakfast,
    lunch,
    dinner,
    snack
};

enum class ExerciseCategory {
    cardio,
    strength,
    flexibility,
    sports
};

enum class UnitSystem {
    Metric,
    Imperial
};

enum class WeightUnit {
    kg,
    lbs
};

enum class HeightUnit {
    meter,
    ftin
};

class User {
private:
    Sex currentSex;
    ActivityLevel currentActivityLevel;
    MealType currentMealType;
    ExerciseCategory currentExerciseCategory;
    UnitSystem currentUnitSystem;
    HeightUnit currentHeightUnit;
    WeightUnit currentWeightUnit;
    double weight;
    double height;

public:
    User();
    User(double w, double h);

    double getWeight() const;
    double getHeight() const;
    void setWeight(double newWeight);
    void setHeight(double newHeight);

    Sex getCurrentSex() const;
    ActivityLevel getCurrentActivity() const;
    MealType getCurrentMeal() const;
    ExerciseCategory getCurrentExercise() const;
    UnitSystem getCurrentUnitSystem() const;
    HeightUnit getHeightUnit() const;
    WeightUnit getWeightUnit() const;

    void setSex(Sex newSex);
    void setActivityLevel(ActivityLevel newActivity);
    void setMealType(MealType newMeal);
    void setExerciseLevel(ExerciseCategory newExercise);
    void setUnitSystem(UnitSystem newUnit);
    void setHeightUnit(HeightUnit newHeightUnit);
    void setWeightUnit(WeightUnit newWeightUnit);

    std::string serialize() const;
    static User deserialize(const std::string& data);
};

class BMIcalculatorMetric {
public:
    BMIcalculatorMetric(double w, double h);
    double calculateBMI() const;

private:
    double weight;
    double height;
};

class BMIcalculatorImperial {
public:
    BMIcalculatorImperial(double w, double hInches);
    double calculateBMI() const;

private:
    double weight;
    double heightInches;
};

class IdealWeightCalculator {
public:
    IdealWeightCalculator(double heightInMeters);
    double calculateIdealWeight() const;

private:
    double heightInMeters;
};

struct WeightPoint {
    int week;
    double projectedWeight;
};

struct MealRecommendation {
    MealType type;
    std::string name;
    int calories;
    int proteinGrams;
};

struct FitnessPlan {
    double bmr;
    double currentTdee;
    double recommendedDailyCalories;
    double dailyCalorieDelta;
    ActivityLevel currentActivity;
    ActivityLevel recommendedActivity;
    double extraExerciseBurnPerDay;
    std::vector<WeightPoint> weightCurve;
    std::vector<MealRecommendation> meals;
};

class GoalPlanner {
public:
    static double getActivityMultiplier(ActivityLevel level);
    static ActivityLevel getNextActivityLevel(ActivityLevel current);
    static std::string activityToString(ActivityLevel level);
    static std::string mealToString(MealType meal);
    static std::string exerciseToString(ExerciseCategory cat);

    static FitnessPlan generatePlan(const User& user, int age, double targetWeight, int weeks);
    static void printTerminalReport(const User& user, int age, double targetWeight, int weeks, const FitnessPlan& plan);
};