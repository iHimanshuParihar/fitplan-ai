/* ==========================================================================
   FitPlan AI — Proper Client-Side Authentication & Multi-User Isolation
   Salted SHA-256 hashing (Web Crypto) • Demo Account • Per-User Storage
   Zero external dependencies • Works on file:// and HTTPS
   ========================================================================== */
(function () {
  "use strict";

  const ACCOUNTS_KEY = "fitplan_accounts_v1";
  const SESSION_LOCAL_KEY = "fitplan_session_local";
  const SESSION_TEMP_KEY = "fitplan_session_temp";
  const DEMO_EMAIL = "demo@fitplan.ai";
  const DEMO_ID = "usr_demo_fitplan";

  const randHex = (bytes = 12) => {
    try {
      const arr = new Uint8Array(bytes);
      crypto.getRandomValues(arr);
      return [...arr].map((b) => b.toString(16).padStart(2, "0")).join("");
    } catch {
      return Math.random().toString(16).slice(2) + Date.now().toString(16);
    }
  };

  // Fallback non-cryptographic mix strictly for environments without crypto.subtle (e.g. insecure http LAN)
  function fallbackHash(str) {
    let h1 = 0xdeadbeef ^ str.length;
    let h2 = 0x41c6ce57 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return "fb_" + (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }

  async function hashPassword(password, salt) {
    const input = `fitplan::${salt}::${password}`;
    try {
      if (window.crypto && window.crypto.subtle) {
        const buf = new TextEncoder().encode(input);
        const digest = await window.crypto.subtle.digest("SHA-256", buf);
        return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
      }
    } catch {}
    return fallbackHash(input);
  }

  function loadAccounts() {
    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveAccounts(list) {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
  }

  function getSession() {
    try {
      const raw =
        sessionStorage.getItem(SESSION_TEMP_KEY) ||
        localStorage.getItem(SESSION_LOCAL_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s || !s.userId) return null;
      return s;
    } catch {
      return null;
    }
  }

  function saveSession(user, remember = true) {
    const payload = JSON.stringify({
      userId: user.id,
      email: user.email,
      name: user.name,
      isDemo: Boolean(user.isDemo),
      loginAt: Date.now(),
    });
    try {
      sessionStorage.setItem(SESSION_TEMP_KEY, payload);
      if (remember) localStorage.setItem(SESSION_LOCAL_KEY, payload);
      else localStorage.removeItem(SESSION_LOCAL_KEY);
    } catch {}
  }

  function clearSession() {
    try {
      sessionStorage.removeItem(SESSION_TEMP_KEY);
      localStorage.removeItem(SESSION_LOCAL_KEY);
    } catch {}
  }

  function getUserStorageKey(userId) {
    return userId ? `fitplan_u_${userId}` : "fitplan";
  }

  function getPasswordStrength(pw) {
    const s = String(pw || "");
    let score = 0;
    if (s.length >= 6) score++;
    if (s.length >= 10) score++;
    if (/[A-Z]/.test(s) && /[a-z]/.test(s)) score++;
    if (/\d/.test(s)) score++;
    if (/[^A-Za-z0-9]/.test(s)) score++;
    const clamped = Math.min(4, score);
    const labels = ["Very weak", "Weak", "Fair", "Strong", "Excellent"];
    const colors = ["#dc2626", "#e87a2e", "#d97706", "#0d8a57", "#0b5d42"];
    return { score: clamped, label: labels[clamped], color: colors[clamped] };
  }

  function buildDemoSeedData() {
    const today = new Date();
    const isoOffset = (dAgo) => {
      const dt = new Date(today);
      dt.setDate(dt.getDate() - dAgo);
      return dt.toLocaleDateString("en-CA");
    };
    const todayStr = isoOffset(0);

    // 14 days realistic weight curve: 78.8 -> 76.5 kg
    const weights = {};
    for (let i = 13; i >= 0; i--) {
      const drift = (13 - i) * 0.17;
      const noise = Math.sin(i * 1.9) * 0.18;
      weights[isoOffset(i)] = Math.round((78.8 - drift + noise) * 10) / 10;
    }
    weights[todayStr] = 76.5;

    // 30 days realistic steps
    const steps = {};
    for (let i = 29; i >= 0; i--) {
      const base = 7600 + ((i * 733) % 4800) + (i % 7 === 0 ? 1800 : 0);
      steps[isoOffset(i)] = i === 0 ? 8420 : Math.round(base / 10) * 10;
    }

    // 7 days food logs
    const food = {};
    food[todayStr] = [
      { id: "dm_1", name: "Steamed Idli (3 pcs) + Hot Sambar", kcal: 255, protein: 9, carbs: 48, fat: 2.5, meal: "breakfast", time: "08:30 AM", source: "recipe" },
      { id: "dm_2", name: "Yellow Dal Tadka + 2 Phulka Rotis", kcal: 350, protein: 16, carbs: 57, fat: 6.3, meal: "lunch", time: "01:15 PM", source: "recipe" },
      { id: "dm_3", name: "Spiced Masala Chaas (Buttermilk)", kcal: 65, protein: 3.5, carbs: 5, fat: 3, meal: "snack", time: "03:45 PM", source: "recipe" },
      { id: "dm_4", name: "Moong Sprouts Chaat Bowl", kcal: 145, protein: 9, carbs: 23, fat: 1.5, meal: "snack", time: "05:30 PM", source: "recipe" },
      { id: "dm_5", name: "Tandoori Paneer Tikka Protein Bowl", kcal: 330, protein: 24, carbs: 14, fat: 20, meal: "dinner", time: "08:15 PM", source: "recipe" },
    ];
    for (let i = 1; i <= 6; i++) {
      const d = isoOffset(i);
      const bump = (i % 3) * 140;
      food[d] = [
        { id: `dm_b_${i}`, name: "Maharashtrian Kanda Poha", kcal: 255, protein: 6, carbs: 40, fat: 7.5, meal: "breakfast", time: "08:30 AM", source: "recipe" },
        { id: `dm_l_${i}`, name: "Homestyle Rajma Chawal + Curd", kcal: 460 + bump / 2, protein: 19, carbs: 70, fat: 11, meal: "lunch", time: "01:20 PM", source: "recipe" },
        { id: `dm_s_${i}`, name: "Chana Sattu Protein Cooler", kcal: 155, protein: 9.5, carbs: 24, fat: 2.5, meal: "snack", time: "05:00 PM", source: "recipe" },
        { id: `dm_d_${i}`, name: "Soya Chunks Curry + 2 Rotis", kcal: 385 + bump / 2, protein: 33, carbs: 49, fat: 5.8, meal: "dinner", time: "08:10 PM", source: "recipe" },
      ];
    }

    const workoutLog = {};
    [0, 1, 3, 5, 7, 9, 12, 14, 17, 19, 22, 25].forEach((dAgo) => {
      workoutLog[isoOffset(dAgo)] = true;
    });

    const water = {};
    for (let i = 0; i < 14; i++) {
      water[isoOffset(i)] = i === 0 ? 1500 : 2000 + (i % 3) * 250;
    }

    const habitLog = {};
    habitLog[todayStr] = { 0: false, 1: true, 2: false, 3: true, 4: true, 5: true };

    return {
      version: 2,
      profile: {
        age: "28",
        sex: "male",
        height: "176",
        weight: "76.5",
        activity: "1.55",
        goal: "lose",
        level: "intermediate",
        equip: "dumbbells",
        diet: "vegetarian",
        limits: "",
      },
      target: {
        bmi: "24.7",
        bmiNum: 24.7,
        bmiCategory: "Healthy",
        bmiColor: "var(--success)",
        bmr: 1730,
        maint: 2682,
        kcal: 2282,
        effectiveGoal: "lose",
        protein: 122,
        fat: 63,
        carbs: 306,
        waterMl: 2700,
        note: "",
      },
      plan: null,
      customWorkouts: [
        {
          id: "cw_demo_1",
          name: "Evening Full Body Express",
          warmup: "3 min jumping jacks, arm circles & hip openers",
          exercises: [
            { name: "Goblet Squat", sets: 3, mode: "reps", value: 12, restSec: 45 },
            { name: "Push-up", sets: 3, mode: "reps", value: 10, restSec: 45 },
            { name: "Dumbbell Row", sets: 3, mode: "reps", value: 10, restSec: 45 },
            { name: "Glute Bridge", sets: 3, mode: "reps", value: 12, restSec: 30 },
            { name: "Plank", sets: 3, mode: "time", value: 30, restSec: 30 },
          ],
        },
        {
          id: "cw_demo_2",
          name: "Core & Mobility Flow",
          warmup: "Deep breathing & cat-cow stretch",
          exercises: [
            { name: "Dead Bug", sets: 3, mode: "reps", value: 10, restSec: 30 },
            { name: "Side Plank", sets: 2, mode: "time", value: 25, restSec: 30 },
            { name: "Mobility & Stretching", sets: 1, mode: "min", value: 10, restSec: 0 },
          ],
        },
      ],
      workoutHistory: [
        { id: "wh_d1", date: isoOffset(1), title: "Evening Full Body Express", durationSec: 1380, sets: 15, exercises: 5 },
        { id: "wh_d2", date: isoOffset(3), title: "Wed: Full body B", durationSec: 1520, sets: 15, exercises: 5 },
        { id: "wh_d3", date: isoOffset(5), title: "Core & Mobility Flow", durationSec: 960, sets: 6, exercises: 3 },
        { id: "wh_d4", date: isoOffset(7), title: "Mon: Full body A", durationSec: 1610, sets: 15, exercises: 5 },
      ],
      goalWeightKg: 72,
      habits: [
        "10,000 steps today",
        "Hit daily protein target",
        "Drink full water goal",
        "7+ hours quality sleep",
        "No late-night sugar",
        "5 min mobility / stretching",
      ],
      habitLog,
      fasting: { active: true, planHours: 16, startedAt: Date.now() - 11.5 * 3600000, eatStartTime: "12:00", autoSchedule: true },
      fastingHistory: [
        { date: isoOffset(1), planHours: 16, actualHours: 16.2 },
        { date: isoOffset(2), planHours: 16, actualHours: 15.8 },
        { date: isoOffset(4), planHours: 14, actualHours: 14.5 },
      ],
      steps,
      stepGoal: 10000,
      hydrationReminderMin: 0,
      wakeTime: "07:00",
      sleepTime: "23:00",
      food,
      favorites: [
        { name: "Tandoori Paneer Tikka Protein Bowl", kcal: 330, protein: 24, carbs: 14, fat: 20, cat: "Favorite" },
        { name: "Spiced Masala Chaas (Buttermilk)", kcal: 65, protein: 3.5, carbs: 5, fat: 3, cat: "Favorite" },
      ],
      done: { 0: true, 1: true, 2: true },
      exerciseDone: {},
      workoutLog,
      water,
      weights,
      measurements: {
        [isoOffset(14)]: { waist: 86.5, chest: 99, hips: 97 },
        [isoOffset(0)]: { waist: 84.2, chest: 99.5, hips: 96 },
      },
      settings: { units: "metric", model: "gemini-3.8-flash", rememberKey: false },
    };
  }

  async function register({ name, email, password, remember = true }) {
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (cleanName.length < 2) throw new Error("Please enter your full name (at least 2 characters).");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error("Please enter a valid email address.");
    if (String(password || "").length < 6) throw new Error("Password must be at least 6 characters long.");
    if (cleanEmail === DEMO_EMAIL) throw new Error("This email is reserved for the demo account. Use 'Try Demo Account' or another email.");

    const accounts = loadAccounts();
    if (accounts.some((a) => a.email === cleanEmail)) {
      throw new Error("An account with this email already exists. Please log in instead.");
    }

    const salt = randHex(12);
    const hash = await hashPassword(password, salt);
    const user = {
      id: "usr_" + randHex(8),
      name: cleanName,
      email: cleanEmail,
      salt,
      hash,
      isDemo: false,
      createdAt: new Date().toISOString(),
    };
    accounts.push(user);
    saveAccounts(accounts);
    saveSession(user, remember);
    return user;
  }

  async function login({ email, password, remember = true }) {
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail || !password) throw new Error("Enter both your email and password.");
    if (cleanEmail === DEMO_EMAIL) {
      return loginDemo(remember);
    }
    const accounts = loadAccounts();
    const user = accounts.find((a) => a.email === cleanEmail);
    if (!user) throw new Error("No account found with this email. Sign up or use Demo Login.");
    const attempt = await hashPassword(password, user.salt);
    if (attempt !== user.hash) throw new Error("Incorrect password. Please try again.");
    saveSession(user, remember);
    return user;
  }

  function loginDemo(remember = true) {
    const demoUser = {
      id: DEMO_ID,
      name: "Alex Sharma",
      email: DEMO_EMAIL,
      isDemo: true,
    };
    const key = getUserStorageKey(DEMO_ID);
    try {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify(buildDemoSeedData()));
      }
    } catch {}
    saveSession(demoUser, remember);
    return demoUser;
  }

  function resetDemoData() {
    localStorage.setItem(getUserStorageKey(DEMO_ID), JSON.stringify(buildDemoSeedData()));
  }

  function updateDisplayName(userId, newName) {
    const clean = String(newName || "").trim();
    if (clean.length < 2) throw new Error("Name must be at least 2 characters.");
    const accounts = loadAccounts();
    const u = accounts.find((a) => a.id === userId);
    if (u) {
      u.name = clean;
      saveAccounts(accounts);
    }
    const cur = getSession();
    if (cur && cur.userId === userId) {
      saveSession({ id: cur.userId, email: cur.email, name: clean, isDemo: cur.isDemo }, Boolean(localStorage.getItem(SESSION_LOCAL_KEY)));
    }
    return clean;
  }

  async function changePassword(userId, currentPw, newPw) {
    const cur = getSession();
    if (cur?.isDemo) throw new Error("Demo account password cannot be changed.");
    if (String(newPw || "").length < 6) throw new Error("New password must be at least 6 characters.");
    const accounts = loadAccounts();
    const u = accounts.find((a) => a.id === userId);
    if (!u) throw new Error("Account not found.");
    const check = await hashPassword(currentPw, u.salt);
    if (check !== u.hash) throw new Error("Current password is incorrect.");
    u.salt = randHex(12);
    u.hash = await hashPassword(newPw, u.salt);
    saveAccounts(accounts);
  }

  function logout() {
    clearSession();
  }

  window.FitPlanAuth = {
    DEMO_EMAIL,
    DEMO_ID,
    getSession,
    getUserStorageKey,
    getPasswordStrength,
    register,
    login,
    loginDemo,
    resetDemoData,
    updateDisplayName,
    changePassword,
    logout,
  };
})();
