/* ==========================================================================
   FitPlan AI — Realistic Biomechanical IK Workout Character Engine (v3)
   Real-time 60fps Canvas • 2-Bone Inverse Kinematics • Sculpted Anatomy
   Grounded Contact Shadows • Dynamic Muscle Activation Heatmaps • Zero Deps
   ========================================================================== */
(function () {
  "use strict";
  function getThemePrimaryHex(fallback) {
    try {
      const v = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim();
      return v || fallback;
    } catch { return fallback; }
  }

  const EXERCISE_LIBRARY = {
    squat: {
      title: "Squat",
      muscles: ["Quads", "Glutes", "Core"],
      rest: 45,
      tempoSec: 3.2,
      phases: ["Lower down with control", "Drive up & squeeze"],
      cues: [
        "Stand feet shoulder-width apart, toes slightly turned out.",
        "Keep chest proud and brace your core before descending.",
        "Sit hips back and down until thighs are parallel (or comfortable).",
        "Drive through mid-foot and heels to stand tall and squeeze glutes.",
      ],
      mistakes: ["Knees caving inward", "Rounding the lower back", "Heels lifting off the floor"],
      breath: "Inhale down, exhale smoothly as you stand up.",
    },
    pushup: {
      title: "Push-up",
      muscles: ["Chest", "Shoulders", "Triceps", "Core"],
      rest: 45,
      tempoSec: 3.0,
      phases: ["Lower chest to mat", "Press tall through palms"],
      cues: [
        "Hands slightly wider than shoulders, body in a rigid straight line.",
        "Lower chest with control, elbows angled ~45° from your torso.",
        "Pause lightly near the floor without letting hips sag.",
        "Press firmly through palms back to full lockout.",
      ],
      mistakes: ["Sagging lower back", "Flaring elbows out to 90°", "Half reps / looking up"],
      breath: "Inhale lowering down, exhale pressing up.",
    },
    row: {
      title: "Row / Pull",
      muscles: ["Upper Back", "Lats", "Biceps"],
      rest: 45,
      tempoSec: 2.8,
      phases: ["Pull elbow back", "Lower with control"],
      cues: [
        "Hinge hips back with a long, neutral spine and soft knees.",
        "Lead the pull with your elbows, drawing shoulder blades together.",
        "Pause 1 second at the top squeezing your mid-back.",
        "Lower smoothly with control — avoid jerking or twisting.",
      ],
      mistakes: ["Shrugging shoulders to ears", "Using momentum from lower back", "Short range of motion"],
      breath: "Exhale pulling in, inhale extending down.",
    },
    bridge: {
      title: "Glute Bridge / Hip Thrust",
      muscles: ["Glutes", "Hamstrings", "Core"],
      rest: 40,
      tempoSec: 3.0,
      phases: ["Lift hips & squeeze", "Lower gently to mat"],
      cues: [
        "Lie on your back, knees bent, heels flat near hips.",
        "Brace core gently so lower back stays neutral.",
        "Drive through heels to lift hips into a straight shoulder-to-knee line.",
        "Squeeze glutes hard for 1–2 seconds at the top, then lower slowly.",
      ],
      mistakes: ["Overarching lower back at top", "Pushing through toes only", "Rushing the lowering phase"],
      breath: "Exhale lifting up, inhale lowering down.",
    },
    plank: {
      title: "Plank / Isometric Hold",
      muscles: ["Deep Core", "Shoulders", "Glutes"],
      rest: 40,
      tempoSec: 0,
      phases: ["Brace core • Hold steady"],
      cues: [
        "Stack elbows directly under shoulders, forearms parallel.",
        "Tuck pelvis slightly and squeeze quads and glutes.",
        "Keep neck neutral — gaze slightly ahead of your hands.",
        "Breathe steadily while keeping your torso rock-solid.",
      ],
      mistakes: ["Hips sagging down", "Piking hips too high", "Holding your breath"],
      breath: "Slow, steady nasal breaths throughout the hold.",
    },
    lunge: {
      title: "Lunge / Split Squat",
      muscles: ["Quads", "Glutes", "Balance"],
      rest: 45,
      tempoSec: 3.4,
      phases: ["Drop back knee", "Drive up front heel"],
      cues: [
        "Take a controlled step back (or stay in a staggered split stance).",
        "Lower straight down until both knees approach ~90°.",
        "Keep front knee tracking cleanly over toes and torso upright.",
        "Push firmly through the front heel to return to start.",
      ],
      mistakes: ["Front knee drifting sharply inward", "Steps too narrow (wobbly)", "Slamming back knee down"],
      breath: "Inhale descending, exhale driving back up.",
    },
    press: {
      title: "Overhead Shoulder Press",
      muscles: ["Shoulders", "Triceps", "Upper Core"],
      rest: 50,
      tempoSec: 3.0,
      phases: ["Press overhead", "Lower to shoulders"],
      cues: [
        "Brace abs and glutes tall; start weights just above shoulders.",
        "Press smoothly upward in a slightly curved arc overhead.",
        "Finish with biceps near ears and ribs stacked over pelvis.",
        "Lower slowly back to shoulder height with control.",
      ],
      mistakes: ["Arching lower back excessively", "Shrugging shoulders", "Letting weights drift forward"],
      breath: "Exhale pressing overhead, inhale lowering.",
    },
    hinge: {
      title: "Hip Hinge / Deadlift / RDL",
      muscles: ["Hamstrings", "Glutes", "Lower Back"],
      rest: 60,
      tempoSec: 3.4,
      phases: ["Push hips back", "Snap hips forward"],
      cues: [
        "Stand tall with weights close to thighs, slight softness in knees.",
        "Push hips straight backward as if closing a door with them.",
        "Slide hands down legs while keeping spine completely flat.",
        "Feel the hamstring stretch, then drive hips forward to stand.",
      ],
      mistakes: ["Rounding upper/lower back", "Squatting instead of hinging", "Weights drifting away from body"],
      breath: "Inhale hinging back, exhale standing tall.",
    },
    core: {
      title: "Dead Bug / Core Control",
      muscles: ["Abs", "Hip Flexors", "Stability"],
      rest: 40,
      tempoSec: 3.4,
      phases: ["Extend opposite limbs", "Draw back to center"],
      cues: [
        "Press lower back gently flat against the mat.",
        "Extend opposite arm and leg slowly toward the floor.",
        "Stop just before your lower back lifts off the mat.",
        "Return smoothly to center and alternate sides.",
      ],
      mistakes: ["Lower back arching off mat", "Moving too fast with momentum", "Holding breath"],
      breath: "Exhale extending out, inhale returning to center.",
    },
    walk: {
      title: "Brisk Walk / Cardio",
      muscles: ["Heart & Lungs", "Legs", "Stamina"],
      rest: 30,
      tempoSec: 0,
      phases: ["Steady brisk rhythm"],
      cues: [
        "Stand tall with relaxed shoulders and gentle arm swing.",
        "Aim for a purposeful brisk pace (can talk, can't sing).",
        "Land softly heel-to-toe with steady breathing rhythm.",
        "Finish with 3 minutes of easy cool-down walking.",
      ],
      mistakes: ["Hunching over phone", "Starting too fast without warm-up", "Forgetting hydration"],
      breath: "Rhythmic deep breathing matched to your stride.",
    },
    cycle: {
      title: "Cycling / Low-Impact Cardio",
      muscles: ["Quads", "Calves", "Heart"],
      rest: 30,
      tempoSec: 0,
      phases: ["Smooth circular cadence"],
      cues: [
        "Adjust seat so knee has a slight bend at the bottom pedal stroke.",
        "Keep shoulders relaxed and light grip on handlebars.",
        "Maintain smooth, steady cadence throughout the session.",
        "Cool down with 3–5 minutes of low resistance.",
      ],
      mistakes: ["Seat too low (knee strain)", "Gripping bars tightly", "Bouncing hips on saddle"],
      breath: "Even, rhythmic inhalations and exhalations.",
    },
    stretch: {
      title: "Mobility & Stretching",
      muscles: ["Full Body", "Joints", "Posture"],
      rest: 20,
      tempoSec: 0,
      phases: ["Lengthen & exhale slowly"],
      cues: [
        "Move slowly through hips, shoulders, ankles, and thoracic spine.",
        "Hold each gentle stretch 20–30 seconds without bouncing.",
        "Stay in a comfortable mild-tension zone, never sharp pain.",
        "Lengthen your exhale to help muscles release tension.",
      ],
      mistakes: ["Bouncing in stretches", "Forcing painful ranges", "Skipping breathing"],
      breath: "Slow 4-second inhale, long 6-second exhale.",
    },
    jump: {
      title: "Dynamic Conditioning",
      muscles: ["Full Body", "Power", "Cardio"],
      rest: 50,
      tempoSec: 2.2,
      phases: ["Explode softly up", "Absorb landing"],
      cues: [
        "Keep landings soft and quiet with knees bent slightly.",
        "Maintain braced core and controlled tempo throughout.",
        "Scale down impact anytime (e.g., air squat or step-back burpee).",
        "Stop immediately if you feel dizzy or sharp joint pain.",
      ],
      mistakes: ["Stiff heavy landings", "Losing posture when tired", "Skipping rest intervals"],
      breath: "Exhale sharply on effort, inhale on reset.",
    },
    curl: {
      title: "Bicep Curl / Arm Flexion",
      muscles: ["Biceps", "Forearms"],
      rest: 40,
      tempoSec: 2.8,
      phases: ["Curl up & squeeze", "Lower slowly"],
      cues: [
        "Pin elbows gently beside your ribcage, chest tall.",
        "Curl weights upward using only elbow flexion — no swinging.",
        "Squeeze briefly at the top before lowering over 2 seconds.",
        "Keep wrists neutral and straight throughout.",
      ],
      mistakes: ["Swinging torso for momentum", "Letting elbows drift forward", "Dropping weights quickly"],
      breath: "Exhale curling up, inhale lowering down.",
    },
    dip: {
      title: "Tricep Dip / Extension",
      muscles: ["Triceps", "Front Shoulders"],
      rest: 45,
      tempoSec: 2.8,
      phases: ["Lower elbows ~90°", "Press straight up"],
      cues: [
        "Keep shoulders depressed down away from ears.",
        "Bend elbows straight back until arms reach ~90°.",
        "Keep torso close to bench/chair or elbows tucked overhead.",
        "Press smoothly back to start without locking aggressively.",
      ],
      mistakes: ["Shrugging shoulders up", "Going too deep with shoulder strain", "Flaring elbows wide"],
      breath: "Inhale lowering, exhale pressing straight.",
    },
    calf: {
      title: "Calf Raise",
      muscles: ["Calves", "Ankle Stability"],
      rest: 30,
      tempoSec: 2.4,
      phases: ["Rise onto toes", "Lower heels slowly"],
      cues: [
        "Stand tall with weight centered across balls of both feet.",
        "Rise smoothly onto toes as high as comfortably possible.",
        "Pause 1 second at the peak for full contraction.",
        "Lower heels slowly back down with control.",
      ],
      mistakes: ["Bouncing off the bottom", "Rolling ankles outward", "Rushing reps"],
      breath: "Exhale rising up, inhale lowering slowly.",
    },
    rest: {
      title: "Active Rest & Recovery",
      muscles: ["Nervous System", "Muscle Repair"],
      rest: 0,
      tempoSec: 0,
      phases: ["Recover & hydrate"],
      cues: [
        "Muscle growth and adaptation happen while you recover.",
        "Stay hydrated and hit your daily protein target.",
        "Aim for 7–9 hours of quality sleep tonight.",
        "Optional: enjoy a gentle 10-minute stroll outdoors.",
      ],
      mistakes: ["Doing intense workouts on rest days", "Under-eating protein", "Poor sleep"],
      breath: "Calm, restorative deep breathing.",
    },
  };

  function classifyExercise(text) {
    const t = String(text || "").toLowerCase();
    if (/full rest|^rest\b|recovery day/.test(t)) return "rest";
    if (/cycle|cycling|bike|elliptical/.test(t)) return "cycle";
    if (/mobility|stretch|yoga|cat-cow|breathing|release/.test(t)) return "stretch";
    if (/walk|jog|run|interval|cardio|swim|hike|activity you enjoy/.test(t)) return "walk";
    if (/burpee|jump squat|jumping|mountain climber|lunge jump|thruster|complex/.test(t)) return "jump";
    if (/side plank|plank|hollow|wall sit|superman|carry/.test(t)) return "plank";
    if (/glute bridge|hip thrust|bridge/.test(t)) return "bridge";
    if (/dead bug|bird dog|leg raise|knee raise|crunch|russian twist|woodchop|snow angel/.test(t)) return "core";
    if (/calf raise/.test(t)) return "calf";
    if (/lunge|split squat|step-up|pistol/.test(t)) return "lunge";
    if (/romanian|rdl|deadlift|hinge|back extension|nordic|leg curl/.test(t)) return "hinge";
    if (/bicep curl|hammer curl|incline db curl|ez-bar curl|\bcurl\b/.test(t)) return "curl";
    if (/dip|pushdown|tricep|skullcrusher/.test(t)) return "dip";
    if (/shoulder press|overhead press|arnold|lateral raise/.test(t)) return "press";
    if (/push-up|pushup|bench press|floor press|chest press|incline db|incline barbell|cable fly|db press/.test(t)) return "pushup";
    if (/row|pulldown|pull-up|chin-up|face pull|rear delt/.test(t)) return "row";
    if (/squat|leg press|leg extension/.test(t)) return "squat";
    return "squat";
  }

  function getExerciseMeta(text) {
    const type = classifyExercise(text);
    return { type, ...EXERCISE_LIBRARY[type] };
  }

  function parseExerciseSpec(rawText) {
    const text = String(rawText || "").trim();
    const meta = getExerciseMeta(text);
    if (meta.type === "rest") {
      return { raw: text, name: "Rest & Recovery", sets: 1, mode: "rest", value: 30, unit: "sec", perSetSec: 30, restSec: 0, meta };
    }
    const mSet = text.match(/(\d+)\s*[x×]\s*(\d+)(?:\s*[-–]\s*\d+)?\s*(s|sec|secs|second|seconds|m|min|mins)?/i);
    if (mSet) {
      const sets = Math.max(1, Math.min(8, Number(mSet[1])));
      const val = Math.max(1, Number(mSet[2]));
      const unitRaw = (mSet[3] || "").toLowerCase();
      const name = text.replace(mSet[0], "").replace(/\/(leg|arm|side)/i, "").trim().replace(/[:\-–,\s]+$/, "") || meta.title;
      if (unitRaw.startsWith("s")) {
        return { raw: text, name, sets, mode: "time", value: val, unit: "sec", perSetSec: val, restSec: meta.rest || 40, meta };
      }
      if (unitRaw.startsWith("m")) {
        return { raw: text, name, sets, mode: "time", value: val * 60, unit: "min", perSetSec: val * 60, restSec: meta.rest || 45, meta };
      }
      const perRep = meta.tempoSec || 3.0;
      return { raw: text, name, sets, mode: "reps", value: val, unit: "reps", perSetSec: Math.round(val * perRep), restSec: meta.rest || 45, meta };
    }
    const mMin = text.match(/(\d+)(?:\s*[-–]\s*\d+)?\s*(min|mins|minute|minutes)/i);
    if (mMin) {
      const mins = Math.max(1, Number(mMin[1]));
      const name = text.replace(mMin[0], "").trim().replace(/[:\-–,\s]+$/, "") || meta.title;
      return { raw: text, name, sets: 1, mode: "time", value: mins * 60, unit: "min", perSetSec: mins * 60, restSec: 0, meta };
    }
    return { raw: text, name: text, sets: 3, mode: "reps", value: 10, unit: "reps", perSetSec: 30, restSec: meta.rest || 45, meta };
  }

  /* ---------------- Real 2-Bone Inverse Kinematics Solver ---------------- */
  function clamp(v, min, max) { return v < min ? min : v > max ? max : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  // Smooth ease with organic brief isometric hold at peak
  function repWave(t) {
    // t in [0, 1) -> 0 (start) -> 1 (peak hold) -> 0 (return)
    if (t < 0.44) {
      const u = t / 0.44;
      return u * u * (3 - 2 * u);
    }
    if (t < 0.56) return 1;
    const u = (t - 0.56) / 0.44;
    return 1 - u * u * (3 - 2 * u);
  }

  function solveIK(ax, ay, tx, ty, L1, L2, bendDir = 1) {
    const dx = tx - ax;
    const dy = ty - ay;
    const distRaw = Math.hypot(dx, dy) || 0.0001;
    const maxDist = (L1 + L2) * 0.998;
    const minDist = Math.abs(L1 - L2) + 0.001;
    const d = clamp(distRaw, minDist, maxDist);
    const cosAngle = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
    const baseAngle = Math.atan2(dy, dx);
    const jointAngle = baseAngle + bendDir * Math.acos(cosAngle);
    const mx = ax + Math.cos(jointAngle) * L1;
    const my = ay + Math.sin(jointAngle) * L1;
    const ex = ax + (dx / distRaw) * d;
    const ey = ay + (dy / distRaw) * d;
    return { jx: mx, jy: my, ex, ey };
  }

  /* ---------------- Sculpted Anatomical Drawing Primitives ---------------- */
  function drawTaperedSegment(ctx, x1, y1, x2, y2, r1, r2, color, highlightColor, bulge = 1.0) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const mx = (x1 + x2) * 0.5;
    const my = (y1 + y2) * 0.5;
    const rm = ((r1 + r2) * 0.5) * bulge;

    // Main sculpted capsule
    ctx.beginPath();
    ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
    ctx.quadraticCurveTo(mx + nx * rm, my + ny * rm, x2 + nx * r2, y2 + ny * r2);
    const ang = Math.atan2(dy, dx);
    ctx.arc(x2, y2, r2, ang + Math.PI * 0.5, ang - Math.PI * 0.5, true);
    ctx.quadraticCurveTo(mx - nx * rm, my - ny * rm, x1 - nx * r1, y1 - ny * r1);
    ctx.arc(x1, y1, r1, ang - Math.PI * 0.5, ang + Math.PI * 0.5, true);
    ctx.closePath();

    // Directional subtle 3D cylindrical gradient
    const grad = ctx.createLinearGradient(mx - nx * rm, my - ny * rm, mx + nx * rm, my + ny * rm);
    grad.addColorStop(0, highlightColor || color);
    grad.addColorStop(0.55, color);
    grad.addColorStop(1, "rgba(18, 30, 24, 0.28)");
    ctx.fillStyle = color;
    ctx.fill();
    if (highlightColor) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }
    // Crisp soft edge highlight on front side
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = Math.max(0.6, r1 * 0.14);
    ctx.beginPath();
    ctx.moveTo(x1 + nx * (r1 * 0.55), y1 + ny * (r1 * 0.55));
    ctx.quadraticCurveTo(mx + nx * (rm * 0.62), my + ny * (rm * 0.62), x2 + nx * (r2 * 0.55), y2 + ny * (r2 * 0.55));
    ctx.stroke();
    ctx.restore();
  }

  function drawMuscleGlow(ctx, x, y, r, intensity) {
    if (intensity <= 0.03) return;
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, `rgba(242, 114, 42, ${0.56 * intensity})`);
    g.addColorStop(0.5, `rgba(242, 130, 52, ${0.24 * intensity})`);
    g.addColorStop(1, "rgba(242, 130, 52, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSneaker(ctx, ax, ay, angle = 0, facing = 1, pal) {
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(angle);
    ctx.scale(facing, 1);

    // Sculpted upper
    ctx.beginPath();
    ctx.moveTo(-10, -2);
    ctx.quadraticCurveTo(-11, 5, -9, 9);
    ctx.lineTo(18, 9);
    ctx.quadraticCurveTo(21, 5, 16, 1.5);
    ctx.lineTo(6, -3);
    ctx.quadraticCurveTo(0, -1, -10, -2);
    ctx.closePath();
    ctx.fillStyle = pal.shoe;
    ctx.fill();

    // Accent swoosh stripe
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2.1;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-3, 5);
    ctx.quadraticCurveTo(5, 6.5, 13, 3.2);
    ctx.stroke();

    // White cushioned midsole
    ctx.beginPath();
    ctx.roundRect(-10.5, 7.5, 30, 4.2, 2.2);
    ctx.fillStyle = "#F8FAF8";
    ctx.fill();
    ctx.strokeStyle = "rgba(20,35,28,0.16)";
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Dark grip outsole
    ctx.fillStyle = "#22302A";
    ctx.fillRect(-9.5, 11.2, 28, 1.4);

    ctx.restore();
  }

  function drawHand(ctx, x, y, r = 5.4, pal, isBack = false) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = isBack ? pal.skinBack : pal.skin;
    ctx.fill();
  }

  function drawDumbbell(ctx, x, y, angle = 0, scale = 1, pal) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    // Steel handle
    ctx.fillStyle = "#7D8B85";
    ctx.beginPath();
    ctx.roundRect(-15, -3.2, 30, 6.4, 2);
    ctx.fill();
    // Knurl shimmer
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.fillRect(-8, -2.2, 16, 1.6);
    // Hex beveled plates (left & right)
    [-16, 10].forEach((px) => {
      ctx.fillStyle = "#24302C";
      ctx.beginPath();
      ctx.roundRect(px, -11.5, 7.5, 23, 3);
      ctx.fill();
      // Saffron pro-band
      ctx.fillStyle = pal.accent;
      ctx.fillRect(px + 2.5, -10.5, 2.5, 21);
      // Specular edge
      ctx.fillStyle = "rgba(255,255,255,0.2)";
      ctx.fillRect(px + 0.8, -9.5, 1.2, 19);
    });
    ctx.restore();
  }

  function drawHead(ctx, nx, ny, angle, facing, pal) {
    ctx.save();
    ctx.translate(nx, ny);
    ctx.rotate(angle);
    // Neck cylinder
    ctx.fillStyle = pal.skinShade;
    ctx.beginPath();
    ctx.roundRect(-6.5, -14, 13, 18, 5);
    ctx.fill();

    ctx.translate(facing * 2, -23);
    ctx.scale(facing, 1);

    // Cranium + sculpted jaw
    ctx.beginPath();
    ctx.moveTo(-11, -2);
    ctx.quadraticCurveTo(-13, -15, 0, -16.5);
    ctx.quadraticCurveTo(13, -16, 13.5, -3);
    ctx.quadraticCurveTo(15.5, 1.5, 12.8, 4.5); // subtle nose bridge
    ctx.quadraticCurveTo(13.2, 11, 7, 13.5);     // chin & jaw
    ctx.quadraticCurveTo(-6, 14, -11, 5);
    ctx.closePath();
    const hg = ctx.createRadialGradient(-3, -6, 2, 0, 0, 17);
    hg.addColorStop(0, pal.skinLight);
    hg.addColorStop(0.7, pal.skin);
    hg.addColorStop(1, pal.skinShade);
    ctx.fillStyle = hg;
    ctx.fill();

    // Sculpted modern athletic hair
    ctx.beginPath();
    ctx.moveTo(-12.5, 0);
    ctx.quadraticCurveTo(-14, -17, 1, -18.5);
    ctx.quadraticCurveTo(13, -18.5, 14, -8);
    ctx.quadraticCurveTo(10, -11.5, 4, -10.5);
    ctx.quadraticCurveTo(-4, -9.5, -7.5, -2);
    ctx.lineTo(-10, 4);
    ctx.closePath();
    ctx.fillStyle = pal.hair;
    ctx.fill();
    // Hair highlight sweep
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-6, -13.5);
    ctx.quadraticCurveTo(2, -16.5, 9, -12.5);
    ctx.stroke();

    // Sleek athletic headband
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-11.5, -5.5);
    ctx.quadraticCurveTo(1, -10, 12.8, -6.5);
    ctx.stroke();

    // Ear
    ctx.fillStyle = pal.skinShade;
    ctx.beginPath();
    ctx.ellipse(-6.5, 2, 3.2, 4.4, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Eyebrow & focused eye
    ctx.strokeStyle = pal.hair;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(4.5, -2.5);
    ctx.lineTo(10.5, -1.8);
    ctx.stroke();

    ctx.fillStyle = "#18241F";
    ctx.beginPath();
    ctx.ellipse(8, 1.2, 1.5, 1.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(8.5, 0.5, 0.6, 0, Math.PI * 2);
    ctx.fill();

    // Calm confident mouth
    ctx.strokeStyle = "#A16242";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(5.5, 8.2);
    ctx.quadraticCurveTo(8.5, 9.5, 10.6, 7.6);
    ctx.stroke();

    ctx.restore();
  }

  function drawTorso(ctx, hx, hy, sx, sy, pal, breath = 0) {
    const dx = sx - hx;
    const dy = sy - hy;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const hipW = 14.5;
    const chestW = 19.5 + breath * 1.4;
    const waistW = 13.5 + breath * 0.5;
    const mx = hx + dx * 0.45;
    const my = hy + dy * 0.45;

    // Sculpted V-taper athletic tank/jersey
    ctx.beginPath();
    ctx.moveTo(hx - nx * hipW, hy - ny * hipW);
    ctx.quadraticCurveTo(mx - nx * waistW, my - ny * waistW, sx - nx * chestW, sy - ny * chestW);
    ctx.quadraticCurveTo(sx + dx * 0.14, sy + dy * 0.14, sx + nx * chestW, sy + ny * chestW);
    ctx.quadraticCurveTo(mx + nx * waistW, my + ny * waistW, hx + nx * hipW, hy + ny * hipW);
    ctx.closePath();

    const tg = ctx.createLinearGradient(sx - nx * chestW, sy - ny * chestW, sx + nx * chestW, sy + ny * chestW);
    tg.addColorStop(0, pal.topDark);
    tg.addColorStop(0.35, pal.top);
    tg.addColorStop(0.75, pal.topLight);
    tg.addColorStop(1, pal.top);
    ctx.fillStyle = tg;
    ctx.fill();

    // Subtle athletic side stripe
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hx + nx * 10, hy + ny * 10);
    ctx.quadraticCurveTo(mx + nx * 10, my + ny * 10, sx + nx * 13, sy + ny * 13);
    ctx.stroke();

    // Pelvis shorts band
    ctx.beginPath();
    ctx.arc(hx, hy + 2, 15.8, 0, Math.PI * 2);
    ctx.fillStyle = pal.shorts;
    ctx.fill();
  }

  function drawMat(ctx, x, y, w, pal) {
    ctx.fillStyle = pal.matShadow;
    ctx.beginPath();
    ctx.roundRect(x, y + 3, w, 9, 4.5);
    ctx.fill();
    ctx.fillStyle = pal.mat;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 8, 4);
    ctx.fill();
    // Subtle ribbed texture highlight
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 2);
    ctx.lineTo(x + w - 8, y + 2);
    ctx.stroke();
  }

  function drawContactShadow(ctx, cx, y, rx, alpha = 0.16) {
    const g = ctx.createRadialGradient(cx, y, 2, cx, y, rx);
    g.addColorStop(0, `rgba(18, 36, 26, ${alpha})`);
    g.addColorStop(0.65, `rgba(18, 36, 26, ${alpha * 0.45})`);
    g.addColorStop(1, "rgba(18, 36, 26, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, y, rx, Math.max(4, rx * 0.18), 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawStudioBackdrop(ctx, W, H, floorY, isDark, showDetails) {
    // Soft luminous sunlit studio wall
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    if (isDark) {
      bg.addColorStop(0, "#17241D");
      bg.addColorStop(0.75, "#101A15");
      bg.addColorStop(1, "#0B120E");
    } else {
      bg.addColorStop(0, "#F6FAF7");
      bg.addColorStop(0.74, "#EDF5F0");
      bg.addColorStop(1, "#E2ECE6");
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    if (showDetails) {
      // Soft window sunlight bloom
      const light = ctx.createRadialGradient(W * 0.72, H * 0.16, 8, W * 0.72, H * 0.16, W * 0.55);
      light.addColorStop(0, isDark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.85)");
      light.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, W, H);

      // Perspective floor surface
      const fg = ctx.createLinearGradient(0, floorY, 0, H);
      fg.addColorStop(0, isDark ? "#131F19" : "#E6EFEA");
      fg.addColorStop(1, isDark ? "#0D1511" : "#F3F7F4");
      ctx.fillStyle = fg;
      ctx.fillRect(0, floorY, W, H - floorY);

      ctx.strokeStyle = isDark ? "rgba(255,255,255,0.08)" : "rgba(21,42,31,0.10)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, floorY);
      ctx.lineTo(W, floorY);
      ctx.stroke();
    }
  }

  function getPalette(isDark) {
    return {
      skin: "#EEB88F",
      skinLight: "#F7C9A5",
      skinShade: "#D6976E",
      skinBack: "#CD9068",
      hair: "#1B2823",
      top: getThemePrimaryHex(isDark ? "#eae6dc" : "#181817"),
      topLight: isDark ? "#3AD896" : "#16AA6D",
      topDark: isDark ? "#0E7A4D" : "#08633E",
      shorts: isDark ? "#2A3E36" : "#1F302A",
      shortsBack: isDark ? "#1F2E28" : "#16241F",
      shoe: "#E87A2E",
      accent: "#E87A2E",
      mat: isDark ? "#203D32" : "#CFE6D9",
      matShadow: isDark ? "#10201A" : "#AECDBB",
    };
  }

  /* ---------------- Full 17-Exercise Real IK Choreography ---------------- */
  // Standard coordinate space: 320 x 260, floor at y = 224
  function drawExerciseFrame(ctx, type, timeSec, W, H, isDark, isLarge) {
    const pal = getPalette(isDark);
    const sx = W / 320;
    const sy = H / 260;
    const floorY = 224;

    ctx.save();
    drawStudioBackdrop(ctx, W, H, floorY * sy, isDark, isLarge);
    const scale = Math.min(sx, sy);
    const ox = (W - 320 * scale) * 0.5;
    const oy = (H - 260 * scale) * 0.5;
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);

    const drawLeg = (hip, foot, bendDir, isBack, palLocal, heatQuad = 0, heatHam = 0) => {
      const ik = solveIK(hip.x, hip.y, foot.x, foot.y, 49, 49, bendDir);
      if (heatQuad > 0) drawMuscleGlow(ctx, lerp(hip.x, ik.jx, 0.52), lerp(hip.y, ik.jy, 0.52), 26, heatQuad);
      if (heatHam > 0) drawMuscleGlow(ctx, lerp(hip.x, ik.jx, 0.5), lerp(hip.y, ik.jy, 0.5) + 4, 24, heatHam);
      // Thigh (shorts)
      drawTaperedSegment(ctx, hip.x, hip.y, ik.jx, ik.jy, 13.5, 9.5, isBack ? palLocal.shortsBack : palLocal.shorts, isBack ? null : "#355246", 1.12);
      // Shin (calf taper)
      drawTaperedSegment(ctx, ik.jx, ik.jy, ik.ex, ik.ey, 8.6, 5.6, isBack ? palLocal.skinBack : palLocal.skin, isBack ? null : palLocal.skinLight, 1.18);
      // Kneecap polish
      ctx.beginPath();
      ctx.arc(ik.jx, ik.jy, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = isBack ? palLocal.skinBack : palLocal.skin;
      ctx.fill();
      drawSneaker(ctx, ik.ex, ik.ey - 2, foot.angle || 0, foot.facing || 1, palLocal);
      return ik;
    };

    const drawArm = (sh, hand, bendDir, isBack, palLocal, heat = 0, db = null) => {
      const ik = solveIK(sh.x, sh.y, hand.x, hand.y, 35, 33, bendDir);
      if (heat > 0) drawMuscleGlow(ctx, lerp(sh.x, ik.jx, 0.55), lerp(sh.y, ik.jy, 0.55), 20, heat);
      // Upper arm
      drawTaperedSegment(ctx, sh.x, sh.y, ik.jx, ik.jy, 8.2, 6.2, isBack ? palLocal.skinBack : palLocal.skin, isBack ? null : palLocal.skinLight, 1.15);
      // Forearm
      drawTaperedSegment(ctx, ik.jx, ik.jy, ik.ex, ik.ey, 6.1, 4.5, isBack ? palLocal.skinBack : palLocal.skin, isBack ? null : palLocal.skinLight, 1.08);
      // Shoulder cap (deltoid)
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, 9.2, 0, Math.PI * 2);
      ctx.fillStyle = isBack ? palLocal.topDark : palLocal.topLight;
      ctx.fill();
      if (db) drawDumbbell(ctx, ik.ex, ik.ey, db.angle || 0, db.scale || 0.85, palLocal);
      drawHand(ctx, ik.ex, ik.ey, 5.4, palLocal, isBack);
      return ik;
    };

    switch (type) {
      case "squat": {
        const w = repWave((timeSec / 3.2) % 1);
        const hip = { x: lerp(152, 118, w), y: lerp(124, 174, w) };
        const torsoAng = lerp(0.08, 0.54, w);
        const sh = { x: hip.x + Math.sin(torsoAng) * 66, y: hip.y - Math.cos(torsoAng) * 66 };
        const hand = { x: lerp(sh.x + 28, sh.x + 56, w), y: lerp(sh.y + 38, sh.y + 2, w) };
        const footB = { x: 162, y: floorY - 10, angle: 0, facing: 1 };
        const footF = { x: 152, y: floorY - 9, angle: 0, facing: 1 };
        drawContactShadow(ctx, 150, floorY, lerp(44, 58, w), lerp(0.16, 0.22, w));
        drawMuscleGlow(ctx, hip.x - 6, hip.y + 4, 24, w * 0.9);
        drawArm({ x: sh.x + 3, y: sh.y + 2 }, { x: hand.x + 4, y: hand.y }, -1, true, pal, 0, null);
        drawLeg({ x: hip.x + 4, y: hip.y }, footB, -1, true, pal, w * 0.5);
        drawTorso(ctx, hip.x, hip.y, sh.x, sh.y, pal, (1 - w) * 0.5);
        drawHead(ctx, sh.x + 4, sh.y - 3, torsoAng * 0.25, 1, pal);
        drawLeg(hip, footF, -1, false, pal, w);
        drawArm(sh, hand, -1, false, pal, 0, { angle: 0.15, scale: 0.85 });
        break;
      }

      case "pushup": {
        drawMat(ctx, 38, floorY - 4, 244, pal);
        const w = repWave((timeSec / 3.0) % 1);
        const foot = { x: 76, y: floorY - 12 };
        const handF = { x: 226, y: floorY - 6 };
        const handB = { x: 234, y: floorY - 8 };
        const bodyAng = lerp(-0.36, -0.09, w);
        const hip = { x: foot.x + Math.cos(bodyAng) * 88, y: foot.y + Math.sin(bodyAng) * 88 };
        const sh = { x: foot.x + Math.cos(bodyAng) * 154, y: foot.y + Math.sin(bodyAng) * 154 };
        drawContactShadow(ctx, 158, floorY - 2, 92, lerp(0.14, 0.24, w));
        drawArm({ x: sh.x + 5, y: sh.y + 2 }, handB, -1, true, pal, w * 0.5);
        drawLeg({ x: hip.x + 2, y: hip.y - 2 }, { x: foot.x + 6, y: foot.y - 2, angle: -1.1, facing: 1 }, -1, true, pal);
        drawTorso(ctx, hip.x, hip.y, sh.x, sh.y, pal, w * 0.5);
        drawMuscleGlow(ctx, sh.x - 10, sh.y + 12, 24, w);
        drawHead(ctx, sh.x + 12, sh.y - 3, 1.32 + bodyAng * 0.5, 1, pal);
        drawLeg(hip, { x: foot.x, y: foot.y, angle: -1.1, facing: 1 }, -1, false, pal);
        drawArm(sh, handF, -1, false, pal, w);
        break;
      }

      case "row": {
        const w = repWave((timeSec / 2.8) % 1);
        const hip = { x: 124, y: 138 };
        const torsoAng = 1.02;
        const sh = { x: hip.x + Math.sin(torsoAng) * 68, y: hip.y - Math.cos(torsoAng) * 68 };
        const footB = { x: 132, y: floorY - 10, angle: 0, facing: 1 };
        const footF = { x: 118, y: floorY - 9, angle: 0, facing: 1 };
        drawContactShadow(ctx, 134, floorY, 56, 0.16);
        drawArm({ x: sh.x + 4, y: sh.y + 2 }, { x: sh.x + 18, y: floorY - 56 }, 1, true, pal);
        drawLeg({ x: hip.x + 6, y: hip.y }, footB, -1, true, pal);
        drawTorso(ctx, hip.x, hip.y, sh.x, sh.y, pal, w * 0.6);
        drawMuscleGlow(ctx, sh.x - 16, sh.y + 10, 26, w);
        drawHead(ctx, sh.x + 9, sh.y - 3, 0.45, 1, pal);
        drawLeg(hip, footF, -1, false, pal);
        // Pulling dumbbell hand arcs up tightly toward hip/ribcage
        const hand = { x: lerp(sh.x + 8, hip.x + 32, w), y: lerp(sh.y + 66, sh.y + 8, w) };
        drawArm(sh, hand, 1, false, pal, w, { angle: 0, scale: 0.92 });
        break;
      }

      case "bridge": {
        drawMat(ctx, 32, floorY - 4, 256, pal);
        const w = repWave((timeSec / 3.0) % 1);
        const sh = { x: 96, y: floorY - 18 };
        const hip = { x: lerp(152, 160, w), y: lerp(floorY - 14, floorY - 70, w) };
        const footF = { x: 230, y: floorY - 12, angle: 0, facing: 1 };
        const footB = { x: 238, y: floorY - 14, angle: 0, facing: 1 };
        drawContactShadow(ctx, 164, floorY - 2, 86, lerp(0.18, 0.12, w));
        drawLeg({ x: hip.x + 2, y: hip.y - 2 }, footB, -1, true, pal, 0, w * 0.5);
        drawTorso(ctx, hip.x, hip.y, sh.x, sh.y, pal, w * 0.4);
        drawMuscleGlow(ctx, hip.x, hip.y, 28, w);
        drawHead(ctx, sh.x - 14, sh.y + 6, -1.45, 1, pal);
        drawLeg(hip, footF, -1, false, pal, 0, w);
        // Arms planted along mat for stability
        drawArm(sh, { x: 158, y: floorY - 8 }, 1, false, pal);
        break;
      }

      case "plank": {
        drawMat(ctx, 34, floorY - 4, 252, pal);
        const br = Math.sin(timeSec * 2.5) * 0.5 + 0.5;
        const foot = { x: 74, y: floorY - 12 };
        const elbow = { x: 222, y: floorY - 9 };
        const bodyAng = -0.22;
        const hip = { x: foot.x + Math.cos(bodyAng) * 86, y: foot.y + Math.sin(bodyAng) * 86 - br * 2.2 };
        const sh = { x: foot.x + Math.cos(bodyAng) * 150, y: foot.y + Math.sin(bodyAng) * 150 - br * 1.5 };
        drawContactShadow(ctx, 156, floorY - 2, 92, 0.16);
        drawMuscleGlow(ctx, lerp(hip.x, sh.x, 0.35), lerp(hip.y, sh.y, 0.35) + 4, 28, 0.55 + br * 0.4);
        // Back forearm
        drawTaperedSegment(ctx, sh.x + 4, sh.y + 2, elbow.x + 6, elbow.y - 2, 7.6, 5.8, pal.skinBack, null);
        drawTaperedSegment(ctx, elbow.x + 6, elbow.y - 2, elbow.x + 30, elbow.y - 2, 5.6, 4.4, pal.skinBack, null);
        drawLeg({ x: hip.x + 2, y: hip.y - 2 }, { x: foot.x + 6, y: foot.y - 2, angle: -1.15, facing: 1 }, -1, true, pal);
        drawTorso(ctx, hip.x, hip.y, sh.x, sh.y, pal, br);
        drawHead(ctx, sh.x + 12, sh.y - 3, 1.25, 1, pal);
        drawLeg(hip, { x: foot.x, y: foot.y, angle: -1.15, facing: 1 }, -1, false, pal);
        // Front forearm flat on mat
        drawTaperedSegment(ctx, sh.x, sh.y + 2, elbow.x, elbow.y, 8, 6, pal.skin, pal.skinLight);
        drawTaperedSegment(ctx, elbow.x, elbow.y, elbow.x + 28, elbow.y, 6, 4.5, pal.skin, pal.skinLight);
        drawHand(ctx, elbow.x + 30, elbow.y, 4.8, pal);
        // Subtle dashed core focus ring
        ctx.save();
        ctx.strokeStyle = `rgba(232,122,46,${0.4 + br * 0.45})`;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(lerp(hip.x, sh.x, 0.36), lerp(hip.y, sh.y, 0.36) + 2, 22 + br * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case "lunge": {
        const w = repWave((timeSec / 3.4) % 1);
        const hip = { x: lerp(156, 152, w), y: lerp(124, 166, w) };
        const sh = { x: hip.x + lerp(4, 10, w), y: hip.y - 66 };
        const footF = { x: 204, y: floorY - 10, angle: 0, facing: 1 };
        const footB = { x: lerp(112, 106, w), y: lerp(floorY - 10, floorY - 14, w), angle: lerp(0, -0.55, w), facing: 1 };
        drawContactShadow(ctx, 158, floorY, 68, 0.16);
        drawLeg({ x: hip.x - 2, y: hip.y }, footB, -1, true, pal, w * 0.7);
        drawArm({ x: sh.x + 2, y: sh.y + 4 }, { x: hip.x - 2, y: hip.y + 6 }, 1, true, pal);
        drawTorso(ctx, hip.x, hip.y, sh.x, sh.y, pal, 0.25);
        drawHead(ctx, sh.x + 3, sh.y - 3, 0.05, 1, pal);
        drawLeg(hip, footF, -1, false, pal, w);
        drawArm(sh, { x: hip.x + 6, y: hip.y + 4 }, 1, false, pal);
        break;
      }

      case "press": {
        const w = repWave((timeSec / 3.0) % 1);
        const hip = { x: 160, y: 126 };
        const sh = { x: 160, y: 60 };
        drawContactShadow(ctx, 160, floorY, 44, 0.15);
        drawLeg({ x: 151, y: hip.y }, { x: 147, y: floorY - 10, angle: 0, facing: 1 }, -1, true, pal);
        drawLeg({ x: 169, y: hip.y }, { x: 173, y: floorY - 10, angle: 0, facing: 1 }, -1, false, pal);
        drawTorso(ctx, hip.x, hip.y, sh.x, sh.y, pal, w * 0.5);
        drawHead(ctx, sh.x, sh.y - 2, 0, 1, pal);
        // Bilateral pressing arms with realistic elbow arc
        const handY = lerp(52, 16, w);
        const spread = lerp(34, 24, w);
        drawArm({ x: sh.x - 16, y: sh.y + 4 }, { x: sh.x - spread, y: handY }, 1, false, pal, w, { angle: 0, scale: 0.78 });
        drawArm({ x: sh.x + 16, y: sh.y + 4 }, { x: sh.x + spread, y: handY }, -1, false, pal, w, { angle: 0, scale: 0.78 });
        break;
      }

      case "hinge": {
        const w = repWave((timeSec / 3.4) % 1);
        const hip = { x: lerp(152, 118, w), y: lerp(124, 134, w) };
        const ang = lerp(0.06, 1.24, w);
        const sh = { x: hip.x + Math.sin(ang) * 68, y: hip.y - Math.cos(ang) * 68 };
        const footB = { x: 162, y: floorY - 10, angle: 0, facing: 1 };
        const footF = { x: 152, y: floorY - 9, angle: 0, facing: 1 };
        const hand = { x: lerp(sh.x + 8, 174, w), y: lerp(sh.y + 62, floorY - 38, w) };
        drawContactShadow(ctx, 152, floorY, 54, 0.16);
        drawLeg({ x: hip.x + 4, y: hip.y }, footB, -1, true, pal, 0, w * 0.6);
        drawTorso(ctx, hip.x, hip.y, sh.x, sh.y, pal, 0.2);
        drawHead(ctx, sh.x + 8, sh.y - 2, ang * 0.72, 1, pal);
        drawLeg(hip, footF, -1, false, pal, 0, w);
        drawArm(sh, hand, 1, false, pal, 0, { angle: 0, scale: 0.88 });
        break;
      }

      case "core": {
        drawMat(ctx, 32, floorY - 4, 256, pal);
        const w = repWave((timeSec / 3.4) % 1);
        const sh = { x: 102, y: floorY - 18 };
        const hip = { x: 168, y: floorY - 16 };
        drawContactShadow(ctx, 148, floorY - 2, 78, 0.14);
        drawMuscleGlow(ctx, lerp(sh.x, hip.x, 0.52), floorY - 22, 26, 0.4 + w * 0.5);
        // Stationary tabletop leg + vertical arm
        drawLeg({ x: hip.x, y: hip.y - 2 }, { x: hip.x + 36, y: hip.y - 54, angle: 1.4, facing: 1 }, -1, true, pal);
        drawArm({ x: sh.x, y: sh.y - 2 }, { x: sh.x + 6, y: sh.y - 58 }, -1, true, pal);
        drawTorso(ctx, hip.x, hip.y, sh.x, sh.y, pal, w * 0.35);
        drawHead(ctx, sh.x - 14, sh.y + 4, -1.5, 1, pal);
        // Extending opposite leg & opposite arm!
        const extFoot = { x: lerp(hip.x + 36, hip.x + 92, w), y: lerp(hip.y - 54, floorY - 18, w), angle: lerp(1.4, 0.2, w), facing: 1 };
        const extHand = { x: lerp(sh.x + 6, sh.x - 54, w), y: lerp(sh.y - 58, floorY - 20, w) };
        drawLeg(hip, extFoot, -1, false, pal, w * 0.3);
        drawArm(sh, extHand, 1, false, pal);
        break;
      }

      case "walk": {
        const ph = (timeSec * 1.15) % 1;
        const a1 = Math.sin(ph * Math.PI * 2);
        const a2 = -a1;
        const bounce = Math.abs(Math.cos(ph * Math.PI * 2)) * 5;
        const hip = { x: 160, y: 124 - bounce };
        const sh = { x: 168, y: 58 - bounce };
        drawContactShadow(ctx, 160, floorY, 48, 0.16);
        // Moving floor dashes for realistic forward motion!
        ctx.strokeStyle = "rgba(120,120,120,0.20)";
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        for (let i = 0; i < 4; i++) {
          const tx = ((320 - ((timeSec * 90 + i * 85) % 320)));
          ctx.beginPath();
          ctx.moveTo(tx, floorY + 7);
          ctx.lineTo(tx + 22, floorY + 7);
          ctx.stroke();
        }
        const footB = { x: 160 + a2 * 36, y: floorY - 10 - Math.max(0, a2) * 14, angle: a2 * 0.28, facing: 1 };
        const footF = { x: 160 + a1 * 36, y: floorY - 10 - Math.max(0, a1) * 14, angle: a1 * 0.28, facing: 1 };
        drawArm({ x: sh.x + 2, y: sh.y + 4 }, { x: sh.x + 8 + a1 * 28, y: sh.y + 44 - Math.abs(a1) * 10 }, 1, true, pal);
        drawLeg({ x: hip.x + 2, y: hip.y }, footB, -1, true, pal);
        drawTorso(ctx, hip.x, hip.y, sh.x, sh.y, pal, 0.35);
        drawHead(ctx, sh.x + 3, sh.y - 3, 0.08, 1, pal);
        drawLeg(hip, footF, -1, false, pal);
        drawArm(sh, { x: sh.x + 8 + a2 * 28, y: sh.y + 44 - Math.abs(a2) * 10 }, 1, false, pal);
        break;
      }

      case "cycle": {
        const ang = timeSec * 4.2;
        // Wheels
        [92, 228].forEach((wx) => {
          ctx.strokeStyle = "#2A3832";
          ctx.lineWidth = 6.5;
          ctx.beginPath();
          ctx.arc(wx, 184, 34, 0, Math.PI * 2);
          ctx.stroke();
          ctx.save();
          ctx.translate(wx, 184);
          ctx.rotate(ang);
          ctx.strokeStyle = getThemePrimaryHex("#181817");
          ctx.lineWidth = 1.6;
          for (let s = 0; s < 4; s++) {
            const sa = (s * Math.PI) / 4;
            ctx.beginPath();
            ctx.moveTo(Math.cos(sa) * -31, Math.sin(sa) * -31);
            ctx.lineTo(Math.cos(sa) * 31, Math.sin(sa) * 31);
            ctx.stroke();
          }
          ctx.restore();
        });
        // Bike frame
        ctx.strokeStyle = pal.top;
        ctx.lineWidth = 5;
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(92, 184); ctx.lineTo(156, 184); ctx.lineTo(198, 134); ctx.lineTo(128, 134); ctx.closePath();
        ctx.moveTo(198, 134); ctx.lineTo(228, 184);
        ctx.moveTo(198, 134); ctx.lineTo(192, 108); ctx.lineTo(212, 108);
        ctx.stroke();
        // Rider IK pedaling around crank
        const hip = { x: 126, y: 120 };
        const sh = { x: 170, y: 74 };
        const pedB = { x: 156 + Math.cos(ang + Math.PI) * 20, y: 184 + Math.sin(ang + Math.PI) * 20, angle: 0, facing: 1 };
        const pedF = { x: 156 + Math.cos(ang) * 20, y: 184 + Math.sin(ang) * 20, angle: 0, facing: 1 };
        drawLeg(hip, pedB, -1, true, pal);
        drawTorso(ctx, hip.x, hip.y, sh.x, sh.y, pal, 0.35);
        drawHead(ctx, sh.x + 8, sh.y - 2, 0.35, 1, pal);
        drawLeg(hip, pedF, -1, false, pal, 0.45);
        drawArm(sh, { x: 208, y: 108 }, 1, false, pal);
        // Crank dot
        ctx.fillStyle = pal.accent;
        ctx.beginPath();
        ctx.arc(pedF.x, pedF.y, 4.8, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case "stretch": {
        drawMat(ctx, 48, floorY - 4, 224, pal);
        const sway = Math.sin(timeSec * 1.4);
        const hip = { x: 160, y: 132 };
        const ang = sway * 0.34;
        const sh = { x: hip.x + Math.sin(ang) * 66, y: hip.y - Math.cos(ang) * 66 };
        drawContactShadow(ctx, 160, floorY - 2, 54, 0.14);
        drawLeg({ x: 148, y: hip.y }, { x: 130, y: floorY - 10, angle: 0, facing: 1 }, -1, false, pal);
        drawLeg({ x: 172, y: hip.y }, { x: 190, y: floorY - 10, angle: 0, facing: 1 }, -1, false, pal);
        drawTorso(ctx, hip.x, hip.y, sh.x, sh.y, pal, Math.abs(sway) * 0.5);
        drawHead(ctx, sh.x, sh.y - 2, ang * 0.7, 1, pal);
        drawArm({ x: sh.x - 14, y: sh.y + 4 }, { x: sh.x + sway * 18 - 10, y: sh.y - 46 }, 1, false, pal, 0.35);
        drawArm({ x: sh.x + 14, y: sh.y + 4 }, { x: hip.x + 28, y: hip.y + 10 }, -1, false, pal);
        break;
      }

      case "jump": {
        const ph = (timeSec * 1.05) % 1;
        const air = ph < 0.25 ? 0 : ph < 0.78 ? Math.sin(((ph - 0.25) / 0.53) * Math.PI) : 0;
        const dip = ph < 0.25 ? Math.sin((ph / 0.25) * Math.PI) : ph >= 0.78 ? Math.sin(((ph - 0.78) / 0.22) * Math.PI) * 0.7 : 0;
        const hip = { x: 160, y: 126 + dip * 32 - air * 44 };
        const sh = { x: 160 + dip * 8, y: hip.y - 66 };
        const footY = floorY - 10 - air * 38;
        drawContactShadow(ctx, 160, floorY, lerp(52, 28, air), lerp(0.18, 0.06, air));
        drawLeg({ x: 150, y: hip.y }, { x: 146, y: footY, angle: air * 0.35, facing: 1 }, -1, true, pal, (dip + air) * 0.6);
        drawTorso(ctx, hip.x, hip.y, sh.x, sh.y, pal, air * 0.6);
        drawHead(ctx, sh.x, sh.y - 2, 0, 1, pal);
        drawLeg({ x: 166, y: hip.y }, { x: 170, y: footY, angle: air * 0.35, facing: 1 }, -1, false, pal, (dip + air) * 0.8);
        const armY = lerp(sh.y + 42, sh.y - 46, Math.max(air, 0.1));
        drawArm({ x: sh.x - 14, y: sh.y + 4 }, { x: sh.x - 32, y: armY }, 1, true, pal);
        drawArm({ x: sh.x + 14, y: sh.y + 4 }, { x: sh.x + 32, y: armY }, -1, false, pal);
        break;
      }

      case "curl": {
        const ph = (timeSec / 2.6) % 1;
        const wL = repWave(ph);
        const wR = repWave((ph + 0.5) % 1);
        const hip = { x: 160, y: 126 };
        const sh = { x: 160, y: 60 };
        drawContactShadow(ctx, 160, floorY, 44, 0.15);
        drawLeg({ x: 151, y: hip.y }, { x: 147, y: floorY - 10, angle: 0, facing: 1 }, -1, true, pal);
        drawLeg({ x: 169, y: hip.y }, { x: 173, y: floorY - 10, angle: 0, facing: 1 }, -1, false, pal);
        drawTorso(ctx, hip.x, hip.y, sh.x, sh.y, pal, 0.2);
        drawHead(ctx, sh.x, sh.y - 2, 0, 1, pal);
        drawArm({ x: sh.x - 16, y: sh.y + 4 }, { x: sh.x - 24, y: lerp(124, 62, wL) }, 1, false, pal, wL, { angle: 0, scale: 0.78 });
        drawArm({ x: sh.x + 16, y: sh.y + 4 }, { x: sh.x + 24, y: lerp(124, 62, wR) }, -1, false, pal, wR, { angle: 0, scale: 0.78 });
        break;
      }

      case "dip": {
        const w = repWave((timeSec / 2.8) % 1);
        // Sturdy bench
        ctx.fillStyle = "#B8D6C6";
        ctx.beginPath(); ctx.roundRect(38, 146, 68, 78, 8); ctx.fill();
        ctx.fillStyle = pal.top;
        ctx.beginPath(); ctx.roundRect(34, 142, 76, 12, 6); ctx.fill();
        const hand = { x: 100, y: 146 };
        const hip = { x: 128, y: lerp(140, 174, w) };
        const sh = { x: 122, y: lerp(78, 114, w) };
        const foot = { x: 230, y: floorY - 10, angle: 0, facing: 1 };
        drawContactShadow(ctx, 180, floorY, 64, 0.14);
        drawLeg(hip, foot, -1, false, pal);
        drawTorso(ctx, hip.x, hip.y, sh.x, sh.y, pal, 0.2);
        drawHead(ctx, sh.x + 4, sh.y - 2, 0.1, 1, pal);
        drawArm(sh, hand, 1, false, pal, w);
        break;
      }

      case "calf": {
        const w = repWave((timeSec / 2.4) % 1);
        const lift = w * 18;
        const hip = { x: 160, y: 124 - lift };
        const sh = { x: 160, y: 58 - lift };
        drawContactShadow(ctx, 160, floorY, lerp(44, 34, w), lerp(0.16, 0.12, w));
        drawLeg({ x: 151, y: hip.y }, { x: 150, y: floorY - 10 - lift * 0.7, angle: w * 0.32, facing: 1 }, -1, true, pal, 0, w);
        drawLeg({ x: 169, y: hip.y }, { x: 170, y: floorY - 10 - lift * 0.7, angle: w * 0.32, facing: 1 }, -1, false, pal, 0, w);
        drawTorso(ctx, hip.x, hip.y, sh.x, sh.y, pal, 0.2);
        drawHead(ctx, sh.x, sh.y - 2, 0, 1, pal);
        drawArm({ x: sh.x - 16, y: sh.y + 4 }, { x: hip.x - 20, y: hip.y + 10 }, 1, false, pal);
        drawArm({ x: sh.x + 16, y: sh.y + 4 }, { x: hip.x + 20, y: hip.y + 10 }, -1, false, pal);
        break;
      }

      default: { // rest
        drawMat(ctx, 48, floorY - 4, 224, pal);
        const br = Math.sin(timeSec * 1.8) * 0.5 + 0.5;
        // Tranquil breathing aura
        const g = ctx.createRadialGradient(160, 145, 10, 160, 145, 68 + br * 22);
        g.addColorStop(0, `rgba(154, 123, 79, ${0.16 + br * 0.08})`);
        g.addColorStop(1, "rgba(154, 123, 79, 0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(160, 145, 92, 0, Math.PI * 2); ctx.fill();
        drawContactShadow(ctx, 160, floorY - 2, 54, 0.14);
        // Crossed seated legs
        ctx.fillStyle = pal.shorts;
        ctx.beginPath();
        ctx.ellipse(160, floorY - 18, 42, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        drawTorso(ctx, 160, floorY - 24, 160, floorY - 88 - br * 4, pal, br);
        drawHead(ctx, 160, floorY - 90 - br * 4, 0, 1, pal);
        drawArm({ x: 142, y: floorY - 84 - br * 3 }, { x: 128, y: floorY - 26 }, 1, false, pal);
        drawArm({ x: 178, y: floorY - 84 - br * 3 }, { x: 192, y: floorY - 26 }, -1, false, pal);
        break;
      }
    }

    ctx.restore();
  }

  /* ---------------- Shared Single rAF Loop for All Live Canvases ---------------- */
  let rafId = null;
  let canvasTime = 0;
  let lastTs = 0;

  function tickAllCanvases(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    canvasTime += dt;

    const list = document.querySelectorAll("canvas.ex-anim-canvas");
    if (!list.length) {
      rafId = null;
      return;
    }

    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    for (const c of list) {
      const paused = Boolean(c.closest(".ex-anim-paused"));
      const speed = parseFloat(c.dataset.exSpeed || "1") || 1;
      const type = c.dataset.exType || "squat";
      const size = c.dataset.exSize || "thumb";
      const targetW = size === "player" ? 320 : size === "stage" ? 300 : 62;
      const targetH = size === "player" ? 260 : size === "stage" ? 240 : 54;

      if (c.width !== targetW * dpr || c.height !== targetH * dpr) {
        c.width = targetW * dpr;
        c.height = targetH * dpr;
      }

      // Track per-canvas local time so pausing freezes smoothly on exact pose!
      let localT = parseFloat(c.dataset.exTime || "0");
      if (!paused && !reducedMotion) {
        localT += dt * speed;
        c.dataset.exTime = String(localT);
      }

      const ctx = c.getContext("2d");
      if (!ctx) continue;
      ctx.save();
      ctx.scale(dpr, dpr);
      drawExerciseFrame(ctx, type, localT, targetW, targetH, isDark, size !== "thumb");
      ctx.restore();
    }

    rafId = requestAnimationFrame(tickAllCanvases);
  }

  function ensureLoop() {
    if (typeof requestAnimationFrame !== "function" || typeof document === "undefined") return;
    if (!rafId) {
      lastTs = 0;
      rafId = requestAnimationFrame(tickAllCanvases);
    }
  }

  function renderCharacterSVG(text, opts = {}) {
    const { size = "thumb", speed = 1 } = opts;
    const type = typeof text === "string" && EXERCISE_LIBRARY[text] ? text : classifyExercise(text);
    const w = size === "player" ? 320 : size === "stage" ? 300 : 62;
    const h = size === "player" ? 260 : size === "stage" ? 240 : 54;
    // Schedule shared 60fps IK loop right after caller inserts HTML into DOM
    setTimeout(ensureLoop, 0);
    // Keep ex-type-* class so both DOM and automated checks know exact animation type
    return `<canvas class="ex-anim-canvas ex-anim-svg ex-type-${type} ex-size-${size}" data-ex-type="${type}" data-ex-size="${size}" data-ex-speed="${speed}" data-ex-time="0" width="${w}" height="${h}" role="img" aria-label="Realistic animated ${type} exercise"></canvas>`;
  }

  // Also kick loop whenever DOM updates if canvases appear
  if (typeof MutationObserver === "function" && typeof document !== "undefined") {
    const startObs = () => {
      if (!document.body) return;
      const obs = new MutationObserver(() => {
        if (document.querySelector("canvas.ex-anim-canvas")) ensureLoop();
      });
      obs.observe(document.body, { childList: true, subtree: true });
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startObs);
    else startObs();
  }

  window.FitPlanAnim = {
    classifyExercise,
    getExerciseMeta,
    parseExerciseSpec,
    renderCharacterSVG,
    ensureLoop,
    EXERCISE_LIBRARY,
  };
})();
