# `native/` — the original C++ source

`fitness.h` and `fitness.cpp` here are your original files with one minimal
addition: `User::serialize()` / `User::deserialize()`, so a `User`'s state
can be turned into a single comma-separated string and back. Everything
else is untouched (verified it still compiles with `g++ -std=c++17`).

## Why the webapp doesn't run this file directly

Vercel's servers (and Supabase's) run JavaScript/TypeScript and SQL, not
C++. `src/lib/fitness.ts` is a line-for-line port of the enums and the
three calculator classes (`BMIcalculatorMetric`, `BMIcalculatorImperial`,
`IdealWeightCalculator`). If you change a formula here, change it there too.

The `serialize()`/`deserialize()` pair maps onto the `profiles` table in
`supabase/schema.sql` — same seven enum-backed fields plus weight and height.
