/* ==========================================================================
   FitPlan AI — Advanced Wellness Modules (Zero Dependencies, file:// Safe)
   1. Quick 5-Min Mobility & Recovery Sessions
   2. 72-Hour Body Muscle Recovery Map (Crisp SVG Front & Back)
   3. Categorized Weekly Meal Prep & Grocery List Generator
   4. Daily Micronutrient & Fiber Estimator (Fiber, Sodium, Sugar, Water)
   5. Live Camera + Manual Barcode Scanner (OpenFoodFacts API, Free)
   ========================================================================== */
(function () {
  "use strict";

  const MOBILITY_ROUTINES = [
    {
      id: "mob_morning",
      tag: "5 min",
      name: "Morning Mobility Flow",
      desc: "Wake up joints, hips, spine, and circulation gently before your day starts.",
      exercises: [
        { name: "Gentle Mobility Stretch", mode: "time", value: 45, sets: 1, restSec: 10 },
        { name: "Glute Bridge", mode: "reps", value: 10, sets: 2, restSec: 15 },
        { name: "Bodyweight Squat", mode: "reps", value: 8, sets: 2, restSec: 15 },
        { name: "Dead Bug Core", mode: "reps", value: 8, sets: 1, restSec: 15 },
        { name: "Easy Brisk Walk", mode: "time", value: 60, sets: 1, restSec: 10 },
      ],
    },
    {
      id: "mob_desk",
      tag: "5 min",
      name: "Desk-Break Posture Reset",
      desc: "Undo rounded shoulders, tight hips, and stiff lower back between work blocks.",
      exercises: [
        { name: "Gentle Mobility Stretch", mode: "time", value: 50, sets: 1, restSec: 10 },
        { name: "Wall Push-up", mode: "reps", value: 10, sets: 2, restSec: 15 },
        { name: "Standing Calf Raises", mode: "reps", value: 15, sets: 2, restSec: 15 },
        { name: "Glute Bridge", mode: "reps", value: 12, sets: 1, restSec: 15 },
        { name: "Light Stretch", mode: "time", value: 45, sets: 1, restSec: 10 },
      ],
    },
    {
      id: "mob_sleep",
      tag: "5 min",
      name: "Pre-Sleep Cooldown Stretch",
      desc: "Down-regulate your nervous system and release lower-body tension for deeper sleep.",
      exercises: [
        { name: "Light Stretch", mode: "time", value: 60, sets: 2, restSec: 15 },
        { name: "Gentle Mobility Stretch", mode: "time", value: 60, sets: 2, restSec: 15 },
        { name: "Dead Bug Core", mode: "reps", value: 8, sets: 1, restSec: 15 },
      ],
    },
  ];

  /* ---------------- 1. 72-Hour Body Muscle Recovery Map ---------------- */
  const MUSCLE_RULES = [
    { group: "chest", re: /push[\s-]*up|bench|chest|dip|press(?!.*overhead|.*shoulder)/i },
    { group: "back", re: /\brow|pull[\s-]*up|deadlift|hinge|back|superman/i },
    { group: "shoulders", re: /shoulder|overhead|lateral|press|push[\s-]*up|plank/i },
    { group: "arms", re: /curl|dip|push[\s-]*up|row|tricep|bicep/i },
    { group: "core", re: /plank|core|crunch|dead\s*bug|twist|leg\s*raise|ab\b/i },
    { group: "quads", re: /squat|lunge|jump|step[\s-]*up|cycle|run|walk/i },
    { group: "glutes", re: /bridge|glute|squat|lunge|hip|hinge|deadlift/i },
    { group: "hamstrings", re: /hinge|deadlift|bridge|lunge|rdl/i },
    { group: "calves", re: /calf|jump|skip|walk|run/i },
  ];

  function computeMuscleRecovery(workoutHistory = [], workoutLog = {}) {
    const now = Date.now();
    const lastWorkedMs = {};
    const record = (text, ts) => {
      for (const r of MUSCLE_RULES) {
        if (r.re.test(text)) {
          if (!lastWorkedMs[r.group] || ts > lastWorkedMs[r.group]) {
            lastWorkedMs[r.group] = ts;
          }
        }
      }
    };

    for (const h of workoutHistory || []) {
      const ts = new Date(h.completedAt || h.date || now).getTime();
      if (!Number.isFinite(ts) || now - ts > 72 * 3600000) continue;
      record(h.title || "", ts);
      if (Array.isArray(h.exercises)) {
        for (const ex of h.exercises) record(typeof ex === "string" ? ex : ex?.name || "", ts);
      }
    }
    // Also factor in completed workoutLog dates
    for (const [dateStr, val] of Object.entries(workoutLog || {})) {
      if (!val) continue;
      const ts = new Date(dateStr + "T12:00:00").getTime();
      if (!Number.isFinite(ts) || now - ts > 72 * 3600000) continue;
      if (typeof val === "object" && val.title) record(val.title, ts);
    }

    const groups = ["chest", "back", "shoulders", "arms", "core", "quads", "glutes", "hamstrings", "calves"];
    const status = {};
    for (const g of groups) {
      const ts = lastWorkedMs[g];
      if (!ts) {
        status[g] = { state: "fresh", label: "Fresh", hoursAgo: null };
      } else {
        const hrs = Math.round((now - ts) / 3600000);
        if (hrs < 24) status[g] = { state: "sore", label: "Worked (<24h)", hoursAgo: hrs };
        else if (hrs < 56) status[g] = { state: "recovering", label: "Recovering", hoursAgo: hrs };
        else status[g] = { state: "fresh", label: "Fresh", hoursAgo: hrs };
      }
    }
    return status;
  }

  function renderMuscleRecoverySVG(status) {
    const sInfo = (g, name) => {
      const st = status[g] || { state: "fresh", label: "Fresh", hoursAgo: null };
      const hrsText = st.hoursAgo !== null ? `${st.hoursAgo}h ago` : "Rested & ready";
      return { state: st.state, label: st.label, hrsText, name };
    };
    const attr = (g, name) => {
      const info = sInfo(g, name);
      return `class="mr-zone mr-${info.state}" data-mr-group="${g}" data-mr-name="${info.name}" data-mr-label="${info.label}" data-mr-hrs="${info.hrsText}" tabindex="0" role="button" aria-label="${info.name}: ${info.label}"`;
    };
    const tip = (g, name) => {
      const info = sInfo(g, name);
      return `<title>${info.name} — ${info.label} (${info.hrsText})</title>`;
    };

    const counts = { fresh: 0, recovering: 0, sore: 0 };
    Object.values(status || {}).forEach((x) => {
      if (counts[x.state] !== undefined) counts[x.state]++;
    });

    const sharedDefs = (pfx) => `
      <defs>
        <linearGradient id="${pfx}-skin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="var(--bg-subtle)"/>
          <stop offset="100%" stop-color="var(--border)"/>
        </linearGradient>
        <radialGradient id="${pfx}-spec" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.38"/>
          <stop offset="60%" stop-color="#ffffff" stop-opacity="0.06"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.16"/>
        </radialGradient>
        <filter id="${pfx}-shadow" x="-15%" y="-10%" width="130%" height="125%">
          <feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000000" flood-opacity="0.14"/>
        </filter>
      </defs>`;

    return `
      <div class="mr-studio">
        <div class="mr-svgs">
          <!-- ANTERIOR (FRONT) HD ATHLETE -->
          <div class="mr-fig">
            <svg viewBox="0 0 220 390" class="mr-svg-hd" aria-label="Front anatomical muscle recovery map">
              ${sharedDefs("mrf")}
              <ellipse cx="110" cy="376" rx="54" ry="8" fill="#000" opacity="0.10"/>

              <g filter="url(#mrf-shadow)">
                <!-- Head, Ears & Jawline -->
                <path d="M96 34 C96 14 124 14 124 34 C124 47 119 57 110 58 C101 57 96 47 96 34 Z" fill="url(#mrf-skin)" class="mr-base"/>
                <path d="M96 34 C96 14 124 14 124 34 C124 47 119 57 110 58 C101 57 96 47 96 34 Z" fill="url(#mrf-spec)" pointer-events="none"/>
                <ellipse cx="95" cy="35" rx="2.5" ry="5" fill="url(#mrf-skin)" class="mr-base"/>
                <ellipse cx="125" cy="35" rx="2.5" ry="5" fill="url(#mrf-skin)" class="mr-base"/>

                <!-- Neck & Sternocleidomastoid -->
                <path d="M100 54 L120 54 L125 74 L95 74 Z" fill="url(#mrf-skin)" class="mr-base"/>
                <path d="M103 57 Q108 66 110 73 M117 57 Q112 66 110 73" class="mr-line"/>

                <!-- Pelvis / Waist Base -->
                <path d="M84 166 L136 166 L142 198 C130 206 118 208 110 208 C102 208 90 206 78 198 Z" fill="url(#mrf-skin)" class="mr-base"/>

                <!-- Knees, Ankles & Feet Base -->
                <ellipse cx="92" cy="276" rx="11" ry="9" fill="url(#mrf-skin)" class="mr-base"/>
                <ellipse cx="128" cy="276" rx="11" ry="9" fill="url(#mrf-skin)" class="mr-base"/>
                <path d="M84 347 L99 347 L101 364 C96 373 74 373 71 368 C70 364 81 356 84 347 Z" fill="url(#mrf-skin)" class="mr-base"/>
                <path d="M121 347 L136 347 C139 356 150 364 149 368 C146 373 124 373 119 364 Z" fill="url(#mrf-skin)" class="mr-base"/>

                <!-- Forearms & Hands Base -->
                <path d="M55 135 L69 138 L58 190 L47 188 Z" fill="url(#mrf-skin)" class="mr-base"/>
                <path d="M165 135 L151 138 L162 190 L173 188 Z" fill="url(#mrf-skin)" class="mr-base"/>
                <path d="M47 188 L57 190 L55 206 C52 211 43 210 42 204 Z" fill="url(#mrf-skin)" class="mr-base"/>
                <path d="M173 188 L163 190 L165 206 C168 211 177 210 178 204 Z" fill="url(#mrf-skin)" class="mr-base"/>

                <!-- Upper Traps -->
                <path d="M96 63 L80 73 L92 75 L110 73 L128 75 L140 73 L124 63 Q110 68 96 63 Z" ${attr("back", "Traps / Upper Back")}>${tip("back", "Traps / Upper Back")}</path>

                <!-- Deltoids (Shoulders) -->
                <path d="M77 73 C62 73 53 84 56 101 C62 103 70 100 75 94 C77 86 78 78 77 73 Z" ${attr("shoulders", "Shoulders")}>${tip("shoulders", "Shoulders")}</path>
                <path d="M143 73 C158 73 167 84 164 101 C158 103 150 100 145 94 C143 86 142 78 143 73 Z" ${attr("shoulders", "Shoulders")}>${tip("shoulders", "Shoulders")}</path>

                <!-- Pectorals (Sculpted Chest) -->
                <path d="M78 75 C89 72 103 73 109 78 L109 107 C100 112 85 111 76 102 C75 92 76 81 78 75 Z" ${attr("chest", "Chest")}>${tip("chest", "Chest")}</path>
                <path d="M142 75 C131 72 117 73 111 78 L111 107 C120 112 135 111 144 102 C145 92 144 81 142 75 Z" ${attr("chest", "Chest")}</path>
                <path d="M81 94 Q93 97 106 95 M139 94 Q127 97 114 95" class="mr-fiber"/>

                <!-- Biceps -->
                <path d="M57 101 C53 113 53 126 56 135 L69 138 C73 128 74 114 73 101 Z" ${attr("arms", "Arms (Biceps)")}>${tip("arms", "Arms (Biceps)")}</path>
                <path d="M163 101 C167 113 167 126 164 135 L151 138 C147 128 146 114 147 101 Z" ${attr("arms", "Arms (Biceps)")}</path>

                <!-- Core: Sculpted 6-Pack Abs + Obliques -->
                <path d="M78 109 L91 112 L88 164 L78 162 C75 144 76 125 78 109 Z" ${attr("core", "Core & Obliques")}>${tip("core", "Core & Obliques")}</path>
                <path d="M142 109 L129 112 L132 164 L142 162 C145 144 144 125 142 109 Z" ${attr("core", "Core & Obliques")}>${tip("core", "Core & Obliques")}</path>
                <path d="M93 111 L109 112 L109 127 L92 126 Z" ${attr("core", "Core (Abs)")}>${tip("core", "Core (Abs)")}</path>
                <path d="M127 111 L111 112 L111 127 L128 126 Z" ${attr("core", "Core (Abs)")}>${tip("core", "Core (Abs)")}</path>
                <path d="M92 129 L109 130 L109 144 L91 143 Z" ${attr("core", "Core (Abs)")}>${tip("core", "Core (Abs)")}</path>
                <path d="M128 129 L111 130 L111 144 L129 143 Z" ${attr("core", "Core (Abs)")}>${tip("core", "Core (Abs)")}</path>
                <path d="M91 146 L109 147 L109 167 L94 166 C91 159 91 152 91 146 Z" ${attr("core", "Core (Lower Abs)")}>${tip("core", "Core (Lower Abs)")}</path>
                <path d="M129 146 L111 147 L111 167 L126 166 C129 159 129 152 129 146 Z" ${attr("core", "Core (Lower Abs)")}</path>

                <!-- Quadriceps -->
                <path d="M77 184 C73 207 74 242 82 269 L92 271 L103 266 C108 242 108 212 106 196 C95 194 84 190 77 184 Z" ${attr("quads", "Quads")}>${tip("quads", "Quads")}</path>
                <path d="M143 184 C147 207 146 242 138 269 L128 271 L117 266 C112 242 112 212 114 196 C125 194 136 190 143 184 Z" ${attr("quads", "Quads")}>${tip("quads", "Quads")}</path>
                <path d="M90 202 Q89 232 91 262 M130 202 Q131 232 129 262" class="mr-fiber"/>

                <!-- Calves -->
                <path d="M82 284 C76 298 76 318 84 347 L98 347 C104 322 103 298 99 284 Z" ${attr("calves", "Calves")}>${tip("calves", "Calves")}</path>
                <path d="M138 284 C144 298 144 318 136 347 L122 347 C116 322 117 298 121 284 Z" ${attr("calves", "Calves")}>${tip("calves", "Calves")}</path>

                <path d="M77 73 L143 73 L146 190 L74 190 Z" fill="url(#mrf-spec)" opacity="0.22" pointer-events="none"/>
              </g>
            </svg>
            <span class="mr-fig-lbl">Anterior &middot; Front</span>
          </div>

          <!-- POSTERIOR (BACK) HD ATHLETE -->
          <div class="mr-fig">
            <svg viewBox="0 0 220 390" class="mr-svg-hd" aria-label="Back anatomical muscle recovery map">
              ${sharedDefs("mrb")}
              <ellipse cx="110" cy="376" rx="54" ry="8" fill="#000" opacity="0.10"/>

              <g filter="url(#mrb-shadow)">
                <!-- Head & Neck Base -->
                <path d="M96 34 C96 14 124 14 124 34 C124 47 119 56 110 57 C101 56 96 47 96 34 Z" fill="url(#mrb-skin)" class="mr-base"/>
                <path d="M96 34 C96 14 124 14 124 34 C124 47 119 56 110 57 C101 56 96 47 96 34 Z" fill="url(#mrb-spec)" pointer-events="none"/>
                <path d="M99 54 L121 54 L126 70 L94 70 Z" fill="url(#mrb-skin)" class="mr-base"/>

                <!-- Forearms, Hands, Knees & Feet Base -->
                <path d="M55 135 L69 138 L58 190 L47 188 Z" fill="url(#mrb-skin)" class="mr-base"/>
                <path d="M165 135 L151 138 L162 190 L173 188 Z" fill="url(#mrb-skin)" class="mr-base"/>
                <path d="M47 188 L57 190 L55 206 C52 211 43 210 42 204 Z" fill="url(#mrb-skin)" class="mr-base"/>
                <path d="M173 188 L163 190 L165 206 C168 211 177 210 178 204 Z" fill="url(#mrb-skin)" class="mr-base"/>
                <ellipse cx="92" cy="276" rx="10" ry="8" fill="url(#mrb-skin)" class="mr-base"/>
                <ellipse cx="128" cy="276" rx="10" ry="8" fill="url(#mrb-skin)" class="mr-base"/>
                <path d="M84 347 L99 347 L101 366 C98 372 80 372 78 366 Z" fill="url(#mrb-skin)" class="mr-base"/>
                <path d="M121 347 L136 347 L142 366 C140 372 122 372 119 366 Z" fill="url(#mrb-skin)" class="mr-base"/>

                <!-- Diamond Trapezius & Rhomboids -->
                <path d="M97 58 L123 58 L138 76 L110 108 L82 76 Z" ${attr("back", "Upper Back & Traps")}>${tip("back", "Upper Back & Traps")}</path>

                <!-- Rear Deltoids -->
                <path d="M77 73 C62 73 53 84 56 101 C63 102 71 99 77 92 Z" ${attr("shoulders", "Rear Deltoids")}>${tip("shoulders", "Rear Deltoids")}</path>
                <path d="M143 73 C158 73 167 84 164 101 C157 102 149 99 143 92 Z" ${attr("shoulders", "Rear Deltoids")}</path>

                <!-- Lats V-Taper -->
                <path d="M78 82 L108 109 L108 148 L84 156 C76 134 73 106 78 82 Z" ${attr("back", "Lats (Mid Back)")}>${tip("back", "Lats (Mid Back)")}</path>
                <path d="M142 82 L112 109 L112 148 L136 156 C144 134 147 106 142 82 Z" ${attr("back", "Lats (Mid Back)")}>${tip("back", "Lats (Mid Back)")}</path>
                <path d="M84 108 Q96 118 106 124 M136 108 Q124 118 114 124" class="mr-fiber"/>

                <!-- Lower Back -->
                <path d="M90 148 L109 146 L109 170 L86 168 Z" ${attr("back", "Lower Back")}>${tip("back", "Lower Back")}</path>
                <path d="M130 148 L111 146 L111 170 L134 168 Z" ${attr("back", "Lower Back")}>${tip("back", "Lower Back")}</path>

                <!-- Triceps -->
                <path d="M57 101 C53 113 53 126 56 135 L69 138 C73 128 74 114 73 101 Z" ${attr("arms", "Arms (Triceps)")}>${tip("arms", "Arms (Triceps)")}</path>
                <path d="M163 101 C167 113 167 126 164 135 L151 138 C147 128 146 114 147 101 Z" ${attr("arms", "Arms (Triceps)")}</path>

                <!-- Glutes -->
                <path d="M79 169 L109 171 L109 207 C97 210 83 206 76 196 C75 186 76 176 79 169 Z" ${attr("glutes", "Glutes")}>${tip("glutes", "Glutes")}</path>
                <path d="M141 169 L111 171 L111 207 C123 210 137 206 144 196 C145 186 144 176 141 169 Z" ${attr("glutes", "Glutes")}</path>

                <!-- Hamstrings -->
                <path d="M78 205 C74 226 75 248 82 270 L102 269 C108 248 108 224 106 207 Z" ${attr("hamstrings", "Hamstrings")}>${tip("hamstrings", "Hamstrings")}</path>
                <path d="M142 205 C146 226 145 248 138 270 L118 269 C112 248 112 224 114 207 Z" ${attr("hamstrings", "Hamstrings")}</path>
                <path d="M92 214 Q91 240 92 264 M128 214 Q129 240 128 264" class="mr-fiber"/>

                <!-- Calves -->
                <path d="M82 284 C74 300 76 322 85 347 L99 347 C106 322 106 300 98 284 Z" ${attr("calves", "Calves")}>${tip("calves", "Calves")}</path>
                <path d="M138 284 C146 300 144 322 135 347 L121 347 C114 322 114 300 122 284 Z" ${attr("calves", "Calves")}</path>
                <path d="M91 290 L91 318 M129 290 L129 318" class="mr-fiber"/>

                <path d="M77 73 L143 73 L146 190 L74 190 Z" fill="url(#mrb-spec)" opacity="0.2" pointer-events="none"/>
              </g>
            </svg>
            <span class="mr-fig-lbl">Posterior &middot; Back</span>
          </div>
        </div>

        <div class="mr-inspector" id="mr-inspector">
          <strong>Hover or tap any muscle</strong>
          <span>${counts.fresh} fresh &middot; ${counts.recovering} recovering &middot; ${counts.sore} worked</span>
        </div>
      </div>
    `;
  }

  /* ---------------- 2. Categorized Weekly Grocery List ---------------- */
  const GROCERY_CATS = [
    ["Protein & Eggs", /chicken|egg|fish|mutton|tofu|soya|whey|sprout/i],
    ["Dairy", /paneer|curd|dahi|yogurt|milk|doodh|ghee|butter|cheese|buttermilk|chaas/i],
    ["Produce", /onion|tomato|spinach|palak|potato|aloo|garlic|ginger|chili|chilli|coriander|cilantro|mint|lemon|cucumber|carrot|pea|matar|capsicum|gobi|cabbage|bhindi|banana|apple|berry|berries|avocado|veg|broccoli|mushroom/i],
    ["Grains & Dal", /dal|lentil|toor|moong|masoor|urad|chana|rajma|chole|rice|chawal|poha|oats|suji|rava|atta|wheat|roti|bread|quinoa|besan|makhana/i],
    ["Spices & Pantry", /.*/],
  ];

  function categorizeIngredient(raw) {
    const s = String(raw || "");
    for (const [cat, re] of GROCERY_CATS) {
      if (re.test(s)) return cat;
    }
    return "Spices & Pantry";
  }

  function buildWeeklyGrocery(plan = [], recipes = []) {
    const map = new Map();
    const matchRecipe = (mealText) => {
      const low = String(mealText || "").toLowerCase();
      return recipes.find((r) => low.includes(r.name.toLowerCase()) || r.name.toLowerCase().includes(low.split("(")[0].trim()));
    };

    const addIng = (item) => {
      const clean = String(item || "").trim();
      if (!clean) return;
      const key = clean.replace(/^[\d½¼¾.,/\s]+(cup|cups|tbsp|tsp|g|kg|ml|small|medium|large|pinch|cloves?)?\s*/i, "").trim().toLowerCase() || clean.toLowerCase();
      if (map.has(key)) {
        map.get(key).count += 1;
      } else {
        map.set(key, { key, label: clean, cat: categorizeIngredient(clean), count: 1 });
      }
    };

    let matchedRecipes = 0;
    for (const day of plan || []) {
      for (const m of day?.meals || []) {
        const rec = matchRecipe(m);
        if (rec && Array.isArray(rec.ingredients)) {
          matchedRecipes++;
          rec.ingredients.forEach(addIng);
        } else if (m) {
          addIng(m);
        }
      }
    }

    // If plan has sparse meals, seed with top balanced weekly staples from catalog
    if (map.size < 6 && recipes.length) {
      recipes.slice(0, 8).forEach((r) => (r.ingredients || []).slice(0, 3).forEach(addIng));
    }

    const grouped = {};
    for (const [cat] of GROCERY_CATS) grouped[cat] = [];
    for (const item of map.values()) {
      (grouped[item.cat] ||= []).push(item);
    }
    return {
      totalItems: map.size,
      matchedRecipes,
      grouped,
    };
  }

  /* ---------------- 3. Micronutrient & Fiber Estimator ---------------- */
  function estimateMicros(entries = [], recipes = []) {
    let fiber = 0;
    let sodium = 0;
    let sugar = 0;
    let foodWaterMl = 0;

    for (const e of entries || []) {
      const nameLow = String(e.name || "").toLowerCase();
      const rec = recipes.find((r) => r.name.toLowerCase() === nameLow);
      if (rec) {
        fiber += Number(rec.fiber) || Math.round((Number(e.carbs) || 0) * 0.14);
        foodWaterMl += Number(rec.waterMl) || 60;
        sodium += /chaas|pickle|chaat|street|curry|masala|sambar|dosa|rajma|kadai|tikka/i.test(nameLow) ? 460 : 280;
        sugar += /lassi|chai|smoothie|oats|banana|haldi|shake|sweet|kheer|halwa/i.test(nameLow) ? 11 : 4;
      } else {
        const carbs = Number(e.carbs) || 0;
        const kcal = Number(e.kcal) || 0;
        fiber += /dal|rajma|chana|oats|salad|sprout|veg|fruit|roti/i.test(nameLow) ? Math.max(2, carbs * 0.18) : carbs * 0.08;
        sodium += Math.round(kcal * 1.15);
        sugar += /sweet|chai|juice|shake|biscuit|cake|soda|lassi|mango|banana/i.test(nameLow) ? Math.round(carbs * 0.35) : Math.round(carbs * 0.1);
        foodWaterMl += /dal|curry|soup|chai|milk|lassi|curd|fruit|salad/i.test(nameLow) ? 120 : 40;
      }
    }

    return {
      fiber: Math.round(fiber),
      fiberGoal: 30,
      sodium: Math.round(sodium),
      sodiumGoal: 2300,
      sugar: Math.round(sugar),
      sugarGoal: 36,
      foodWaterMl: Math.round(foodWaterMl),
    };
  }

  /* ---------------- 4. OpenFoodFacts Barcode Lookup ---------------- */
  async function lookupBarcode(code) {
    const clean = String(code || "").replace(/\D/g, "").trim();
    if (clean.length < 6) throw new Error("Enter a valid barcode (6+ digits).");
    const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(clean)}.json?fields=product_name,brands,serving_size,nutriments,image_small_url`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Could not reach OpenFoodFacts. Check your connection.");
    const data = await res.json();
    if (data.status !== 1 || !data.product) {
      throw new Error("Product not found in OpenFoodFacts database.");
    }
    const p = data.product;
    const n = p.nutriments || {};
    const kcal = Math.round(Number(n["energy-kcal_serving"] ?? n["energy-kcal_100g"] ?? n["energy-kcal"] ?? 0));
    const protein = Math.round((Number(n.proteins_serving ?? n.proteins_100g ?? 0)) * 10) / 10;
    const carbs = Math.round((Number(n.carbohydrates_serving ?? n.carbohydrates_100g ?? 0)) * 10) / 10;
    const fat = Math.round((Number(n.fat_serving ?? n.fat_100g ?? 0)) * 10) / 10;
    const fiber = Math.round((Number(n.fiber_serving ?? n.fiber_100g ?? 0)) * 10) / 10;
    const basis = n["energy-kcal_serving"] !== undefined ? (p.serving_size || "1 serving") : "per 100 g";
    return {
      barcode: clean,
      name: String(p.product_name || "Packaged Product").trim(),
      brand: String(p.brands || "").trim(),
      basis,
      kcal,
      protein,
      carbs,
      fat,
      fiber,
    };
  }

  window.FitPlanFeatures = {
    MOBILITY_ROUTINES,
    computeMuscleRecovery,
    renderMuscleRecoverySVG,
    buildWeeklyGrocery,
    estimateMicros,
    lookupBarcode,
  };
})();
