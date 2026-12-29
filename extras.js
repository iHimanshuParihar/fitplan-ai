/* ==========================================================================
   FitPlan AI — Signature Exclusive Features (extras.js)
   1. Bio-Readiness & Recovery Score (0–100)
   2. Indian Thali Builder & Macro Plate Optimizer
   3. Craving Cracker & Burn-Equivalent Calculator
   4. Circadian Eating & Peak Training Rhythm Planner
   ========================================================================== */
(function () {
  "use strict";

  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const round = (n, d = 0) => Math.round(n * 10 ** d) / 10 ** d;

  /* ---------------- 1. Bio-Readiness & Recovery Score (0–100) ---------------- */
  function computeReadiness({ totals, target, waterMl, steps, habitDoneMap, habits, workoutLog, todayISO, addDays }) {
    const t = target || { kcal: 2000, protein: 120, waterMl: 2500 };

    // Component 1: Hydration (20 pts)
    const hydrRatio = clamp((Number(waterMl) || 0) / Math.max(t.waterMl || 2500, 1), 0, 1.15);
    const hydrationPts = Math.round(clamp(hydrRatio, 0, 1) * 20);

    // Component 2: Protein intake (20 pts)
    const protRatio = clamp((Number(totals?.protein) || 0) / Math.max(t.protein || 120, 1), 0, 1.15);
    const proteinPts = Math.round(clamp(protRatio, 0, 1) * 20);

    // Component 3: Calorie Balance (20 pts) — peaks near target (not severely undereating or overshooting)
    const kcalEaten = Number(totals?.kcal) || 0;
    let caloriePts = 10;
    if (kcalEaten > 0) {
      const diffPct = Math.abs(kcalEaten - t.kcal) / Math.max(t.kcal, 1);
      caloriePts = Math.round(clamp(1 - diffPct * 1.15, 0.2, 1) * 20);
    }

    // Component 4: Sleep habit (15 pts)
    const sleepIdx = (habits || []).findIndex((h) => /sleep/i.test(h));
    const sleepLogged = sleepIdx >= 0 && Boolean(habitDoneMap?.[sleepIdx]);
    const sleepPts = sleepLogged ? 15 : 8;

    // Component 5: Daily Steps & Movement (15 pts)
    const stepRatio = clamp((Number(steps) || 0) / 10000, 0, 1);
    const stepPts = Math.round(stepRatio * 15);

    // Component 6: Training Load Balance (10 pts) — rewards consistency while flagging 4+ consecutive hard days
    let consec = 0;
    for (let i = 1; i <= 6; i++) {
      if (workoutLog && workoutLog[addDays(todayISO, -i)]) consec++;
      else break;
    }
    const loadPts = consec >= 5 ? 4 : consec >= 4 ? 7 : 10;

    const score = clamp(hydrationPts + proteinPts + caloriePts + sleepPts + stepPts + loadPts, 10, 100);
    let zone = "Recover";
    let color = "#d97706";
    let advice = "Prioritize hydration, sleep, and light mobility or an easy walk today.";
    if (score >= 82) {
      zone = "Peak Ready";
      color = "#0b5d42";
      advice = "Fuel, recovery & hydration look strong — great day for progressive overload!";
    } else if (score >= 62) {
      zone = "Ready to Train";
      color = "#0d8a57";
      advice = "Solid baseline today. Hit your planned session and top up protein & water.";
    }

    return {
      score,
      zone,
      color,
      advice,
      breakdown: [
        { label: "Hydration", pts: hydrationPts, max: 20, color: "var(--water)" },
        { label: "Protein", pts: proteinPts, max: 20, color: "var(--protein)" },
        { label: "Calories", pts: caloriePts, max: 20, color: "var(--primary)" },
        { label: "Sleep", pts: sleepPts, max: 15, color: "#7c3aed" },
        { label: "Steps", pts: stepPts, max: 15, color: "var(--carbs)" },
        { label: "Recovery Load", pts: loadPts, max: 10, color: "var(--accent, #c88a2e)" },
      ],
    };
  }

  /* ---------------- 2. Craving Cracker Database (Indian + Global) ---------------- */
  const CRAVINGS = [
    {
      name: "Samosa (2 pcs)",
      kcal: 520, protein: 9, fat: 30,
      walkMin: 130, cycleMin: 62, squats: 185,
      swapName: "Boiled Black Chana Chaat",
      swapRecipeId: "chana-chaat",
      swapKcal: 195, swapProtein: 10,
      tip: "Same spicy tangy crunch — saves 325 kcal and slashes oil by 26g!",
    },
    {
      name: "Cheese Pizza (2 large slices)",
      kcal: 580, protein: 22, fat: 24,
      walkMin: 145, cycleMin: 69, squats: 205,
      swapName: "Tandoori Paneer Tikka Bowl",
      swapRecipeId: "paneer-tikka-bowl",
      swapKcal: 330, swapProtein: 24,
      tip: "Higher protein and 250 fewer calories with bold smoky spice.",
    },
    {
      name: "Chole Bhature (1 plate)",
      kcal: 680, protein: 16, fat: 32,
      walkMin: 170, cycleMin: 81, squats: 240,
      swapName: "Chole Masala + 2 Phulka Rotis",
      swapRecipeId: "chole-masala",
      swapKcal: 390, swapProtein: 17,
      tip: "Keep the rich chole flavor, skip deep-fried maida — saves ~290 kcal!",
    },
    {
      name: "Gulab Jamun (2 pcs)",
      kcal: 380, protein: 4, fat: 14,
      walkMin: 95, cycleMin: 45, squats: 135,
      swapName: "Greek Yogurt Fruit & Almond Bowl",
      swapRecipeId: "greek-yogurt-bowl",
      swapKcal: 205, swapProtein: 18,
      tip: "Sweet & creamy satisfaction with 4.5× more protein and half the sugar.",
    },
    {
      name: "Cold Coffee w/ Ice Cream",
      kcal: 360, protein: 7, fat: 15,
      walkMin: 90, cycleMin: 43, squats: 128,
      swapName: "Chana Sattu Protein Cooler",
      swapRecipeId: "sattu-drink",
      swapKcal: 155, swapProtein: 9.5,
      tip: "Cooling desi refresher that saves 205 kcal and delivers real fiber.",
    },
    {
      name: "Instant Maggi Noodles (1 pack)",
      kcal: 350, protein: 8, fat: 14,
      walkMin: 88, cycleMin: 42, squats: 124,
      swapName: "Masala Rolled Oats Upma",
      swapRecipeId: "oats-upma",
      swapKcal: 210, swapProtein: 7.5,
      tip: "Ready in 10 min with triple the fiber and far steadier energy.",
    },
    {
      name: "Fried Momos (8 pcs) + Mayo",
      kcal: 540, protein: 14, fat: 28,
      walkMin: 135, cycleMin: 64, squats: 192,
      swapName: "Moong Sprouts Chaat Bowl",
      swapRecipeId: "sprouts-chaat",
      swapKcal: 145, swapProtein: 9,
      tip: "Bright spicy chutney kick — cuts nearly 400 kcal!",
    },
    {
      name: "Pav Bhaji (with butter)",
      kcal: 510, protein: 11, fat: 25,
      walkMin: 128, cycleMin: 61, squats: 181,
      swapName: "Spiced Besan Chilla (2 pcs)",
      swapRecipeId: "besan-chilla",
      swapKcal: 225, swapProtein: 12,
      tip: "Hot savory comfort off the tawa with more protein & 285 fewer kcal.",
    },
    {
      name: "Pani Puri (6 pcs, sweet + spicy)",
      kcal: 220, protein: 4, fat: 7,
      walkMin: 55, cycleMin: 26, squats: 78,
      swapName: "Electrolyte Nimbu Pani + Sprouts",
      swapRecipeId: "nimbu-pani",
      swapKcal: 180, swapProtein: 9,
      tip: "Tangy street-style crunch while hydrating & doubling protein.",
    },
    {
      name: "Classic Burger + Small Fries",
      kcal: 640, protein: 22, fat: 33,
      walkMin: 160, cycleMin: 76, squats: 228,
      swapName: "Desi Masala Omelette + Wheat Toast",
      swapRecipeId: "masala-omelette",
      swapKcal: 315, swapProtein: 19,
      tip: "Crispy, savory, and cuts calories in half!",
    },
    {
      name: "Masala Chai + 4 Cream Biscuits",
      kcal: 340, protein: 5, fat: 15,
      walkMin: 85, cycleMin: 40, squats: 120,
      swapName: "Roasted Makhana (Fox Nuts)",
      swapRecipeId: "roasted-makhana",
      swapKcal: 110, swapProtein: 3,
      tip: "Pair tea with crunchy makhana instead of sugar biscuits — saves 230 kcal.",
    },
    {
      name: "Milk Chocolate Bar (50g)",
      kcal: 270, protein: 3.5, fat: 16,
      walkMin: 68, cycleMin: 32, squats: 96,
      swapName: "Fresh Papaya & Watermelon Bowl",
      swapRecipeId: "seasonal-fruit-bowl",
      swapKcal: 90, swapProtein: 1.5,
      tip: "Sweet, hydrating, and saves 180 kcal in one swap.",
    },
  ];

  /* ---------------- 3. Circadian Eating & Performance Clock ---------------- */
  function buildCircadianSchedule(wakeHHMM = "07:00", sleepHHMM = "23:00", fastHours = 16) {
    const toMin = (hhmm) => {
      const [h, m] = String(hhmm || "07:00").split(":").map(Number);
      return ((h || 0) * 60 + (m || 0) + 1440) % 1440;
    };
    const fmt = (totalMin) => {
      const m = ((Math.round(totalMin) % 1440) + 1440) % 1440;
      const h24 = Math.floor(m / 60);
      const mm = m % 60;
      const ap = h24 >= 12 ? "PM" : "AM";
      const h12 = h24 % 12 || 12;
      return `${h12}:${String(mm).padStart(2, "0")} ${ap}`;
    };

    const wake = toMin(wakeHHMM);
    const sleep = toMin(sleepHHMM);
    const eatingWindowHrs = clamp(24 - (fastHours || 16), 6, 12);
    const lastMeal = sleep - 180; // 3 hours before bedtime for optimal digestion & sleep
    const firstMeal = lastMeal - eatingWindowHrs * 60;
    const peakTrain = wake + 10 * 60; // ~10h after waking (natural peak body temp / strength)
    const windDown = sleep - 60;

    return [
      { icon: "AM", time: fmt(wake + 15), title: "Morning Hydration", desc: "Drink 2 cups (500 ml) water + electrolytes & sunlight" },
      { icon: "M1", time: fmt(firstMeal), title: "First Meal (Break Fast)", desc: "High-protein meal to stabilize energy & protect muscle" },
      { icon: "TR", time: fmt(peakTrain), title: "Peak Workout Window", desc: "Highest body temperature & neuromuscular strength" },
      { icon: "M2", time: fmt(lastMeal), title: "Final Meal Cutoff", desc: "3 hrs before sleep for deeper recovery & better digestion" },
      { icon: "WD", time: fmt(windDown), title: "Golden Wind-Down", desc: "Dim screens, optional warm Haldi Doodh, light stretch" },
      { icon: "SL", time: fmt(sleep), title: "Target Sleep", desc: "Aim for 7.5–8 hours for muscle repair & fat loss" },
    ];
  }

  /* ---------------- 4. Thali Macro Plate Optimizer ---------------- */
  function scoreThali(selectedRecipes) {
    const totals = selectedRecipes.reduce(
      (acc, r) => {
        if (!r) return acc;
        acc.kcal += r.kcal || 0;
        acc.protein += r.protein || 0;
        acc.carbs += r.carbs || 0;
        acc.fat += r.fat || 0;
        acc.fiber += r.fiber || 0;
        acc.waterMl += r.waterMl || 0;
        return acc;
      },
      { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, waterMl: 0 }
    );
    const pRatio = totals.kcal > 0 ? (totals.protein * 4) / totals.kcal : 0;
    const proteinPer100 = totals.kcal > 0 ? (totals.protein / totals.kcal) * 100 : 0;
    let score = 40;
    if (pRatio >= 0.24) score += 32;
    else if (pRatio >= 0.18) score += 22;
    else if (pRatio >= 0.12) score += 10;
    if (totals.fiber >= 10) score += 14;
    else if (totals.fiber >= 6) score += 9;
    if (totals.waterMl >= 250) score += 14;
    else if (totals.waterMl >= 120) score += 8;
    score = clamp(Math.round(score), 15, 100);

    let tip = "Super balanced Indian Thali — strong protein, fiber & hydration!";
    if (pRatio < 0.18) tip = "Protein boost tip: swap in Soya Chunks Curry, Paneer Tikka, Eggs, or Chicken Breast!";
    else if (totals.waterMl < 180) tip = "Hydration tip: add Masala Chaas or Cucumber Raita (+155–270 ml water)!";
    else if (totals.fiber < 7) tip = "Fiber tip: include Bhindi Masala, Sprouts Chaat, or Lauki Chana Dal.";

    return {
      ...totals,
      protein: round(totals.protein, 1),
      carbs: round(totals.carbs, 1),
      fat: round(totals.fat, 1),
      fiber: round(totals.fiber, 1),
      proteinPer100: round(proteinPer100, 1),
      score,
      tip,
    };
  }

  window.FitPlanExtras = {
    computeReadiness,
    CRAVINGS,
    buildCircadianSchedule,
    scoreThali,
  };
})();
