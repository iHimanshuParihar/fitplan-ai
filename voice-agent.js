/* ==========================================================================
   FitPlan AI — Domain-Locked Fitness & App Voice Coach Agent
   Works offline with built-in smart NLU + action execution, and optionally
   enhances fitness Q&A with Gemini AI when an API key is configured.
   Features natural human-like voice selection, sentence-paced speech,
   spacious studio panel UI, crisp SVG icons (no emojis), and strict guardrails.
   ========================================================================== */
(function () {
  "use strict";

  const REFUSAL_MSG =
    "I'm your FitPlan AI Voice Coach, so I can only help with fitness, nutrition, workouts, fasting, and using this app. Try asking me to log water, build a knee-friendly workout, check your calories, or adjust your fasting schedule.";

  const QUICK_CHIPS = [
    "I have knee pain",
    "I have paneer, tomato, onion",
    "How many calories left?",
    "Log 1 cup water",
    "Add 2000 steps",
    "Set 16:8 eat at 12 AM",
    "Start today's workout",
  ];

  // Crisp stroke-based SVG icons (zero emojis)
  const SVG = {
    mic: `<svg viewBox="0 0 24 24" class="vp-svg"><path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3M8 22h8"/></svg>`,
    micOff: `<svg viewBox="0 0 24 24" class="vp-svg"><path d="M2 2l20 20"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V6a3 3 0 0 0-5.94-.6"/><path d="M17 16.95A7 7 0 0 1 5 12v-2M19 10v2a7 7 0 0 1-.11 1.23M12 19v3M8 22h8"/></svg>`,
    volumeOn: `<svg viewBox="0 0 24 24" class="vp-svg"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
    volumeOff: `<svg viewBox="0 0 24 24" class="vp-svg"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6M16 9l6 6"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" class="vp-svg"><path d="M3 6h18M8 6V4h8v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14"/><path d="M10 11v6M14 11v6"/></svg>`,
    close: `<svg viewBox="0 0 24 24" class="vp-svg"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
    play: `<svg viewBox="0 0 24 24" class="vp-svg vp-svg-fill"><path d="M7 4.5v15l12-7.5z"/></svg>`,
    send: `<svg viewBox="0 0 24 24" class="vp-svg"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" class="vp-svg"><path d="M12 5v14M5 12h14"/></svg>`,
    spark: `<svg viewBox="0 0 24 24" class="vp-svg"><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>`,
    user: `<svg viewBox="0 0 24 24" class="vp-svg"><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" class="vp-svg"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
    dumbbell: `<svg viewBox="0 0 24 24" class="vp-svg"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>`,
    sliders: `<svg viewBox="0 0 24 24" class="vp-svg"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/></svg>`,
    expand: `<svg viewBox="0 0 24 24" class="vp-svg"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>`,
    shrink: `<svg viewBox="0 0 24 24" class="vp-svg"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>`,
  };

  // Clear off-topic patterns rejected immediately (never sent to Gemini either)
  const OFF_TOPIC_RE =
    /\b(weather|forecast|temperature outside|rain today|umbrella|write\s+(me\s+)?(a\s+)?(code|script|program|python|javascript|html|css|java|sql|function|regex|app)|debug|compile|python|javascript|typescript|react\s+hook|sql\s+query|api\s+endpoint|algorithm|homework|math\s+problem|solve\s+\d|integral|derivative|politics|election|president|prime minister|news|headline|stock\s+price|bitcoin|crypto|ethereum|flight|hotel|movie|netflix|song|lyrics|poem|essay|email\s+to|resume|cover\s+letter|translate|capital\s+of|who\s+is|who\s+won|world\s+cup|cricket\s+score|tell\s+me\s+a\s+joke|joke|story|riddle|horoscope|astrology)\b/i;

  // Positive fitness / nutrition / app domain markers (English + Hindi / Hinglish!)
  const DOMAIN_RE =
    /\b(fitplan|workout|exercise|train|training|gym|cardio|hiit|stretch|stretching|mobility|yoga|cooldown|warm\s*up|cool\s*down|squat|push\s*up|pushup|plank|lunge|bridge|row|curl|dip|calf|dead\s*bug|walk|walking|steps?|kadam|chale|run|running|jog|cycle|cycling|jump|pain|dard|ache|hurt|hurts|hurting|sore|injury|knee|knees|ghutn[ae]|back|kamar|lower\s*back|shoulder|shoulders|kandh[ae]|wrist|wrists|kalai|ankle|ankles|neck|gardan|elbow|hip|joint|safe|low\s*impact|muscle|abs|core|chest|waist|hips|thigh|legs?|arms?|glutes?|cm|inch|inches|measure|measurement|fat\s*burn|weight\s*loss|lose\s*weight|gain\s*weight|bulk|cut|lean|calorie|calories|kcal|bachi|kitni|kitna|hua|macro|macros|protein|carbs?|fat|fiber|sodium|sugar|bmi|bmr|tdee|water|paani|pani|piya|hydrat|cup|cups|glass|glasses|katori|ml|drink|drank|thirst|fast|fasting|intermittent|eating|eating\s*window|eat\s*at|eat\s*now|12:12|14:10|16:8|18:6|20:4|ketosis|autophagy|digest|meal|meals|food|eat|ate|breakfast|lunch|dinner|snack|recipe|recipes|ingredient|ingredients|cook|make\s+with|i\s+have|mere\s+paas|kya\s+bana|banao|indian|thali|paneer|dal|roti|dosa|idli|poha|upma|khichdi|rajma|chana|egg|eggs|anda|ande|chicken|sprout|chaat|oats|curd|dahi|yogurt|lassi|chai|smoothie|rice|chawal|onion|pyaz|tomato|tamatar|potato|aloo|spinach|palak|milk|doodh|banana|garlic|ginger|tofu|soya|besan|suji|bread|mushroom|capsicum|bhindi|gobi|log|track|add|record|karo|mark|done|complete|weight|weigh|wazan|vajan|kg|kgs|lb|lbs|pound|kilo|progress|chart|trend|habit|habits|streak|readiness|recovery|sleep|neend|energy|craving|goal|goals|target|targets|dashboard|home|diary|profile|settings|theme|dark\s*mode|light\s*mode|start|begin|shuru|pause|resume|stop|rest|timer|coach|plan|today|aaj|subah|raat|desk|barcode|scan|grocery|shopping|status|summary|how\s+am\s+i|left|remaining|show|open|go\s+to|navigate|switch|help|what\s+can\s+you|hello|hi|hey|namaste|good\s+(morning|afternoon|evening|night)|thanks|thank\s+you)\b/i;

  const WORKOUT_LIBRARY = {
    knee: {
      name: "Knee-Safe Low-Impact Plan",
      note: "Zero squats, jumps, or lunges. Focuses on glutes, core, upper body, and gentle mobility so your knees stay comfortable.",
      exercises: [
        { name: "Glute Bridge", mode: "reps", value: 12, sets: 3, restSec: 45 },
        { name: "Push-up (Incline / Knee)", mode: "reps", value: 10, sets: 3, restSec: 45 },
        { name: "Bent-Over Dumbbell Row", mode: "reps", value: 12, sets: 3, restSec: 45 },
        { name: "Dead Bug Core", mode: "reps", value: 10, sets: 3, restSec: 40 },
        { name: "Forearm Plank", mode: "time", value: 30, sets: 3, restSec: 40 },
        { name: "Light Stretch", mode: "time", value: 60, sets: 1, restSec: 20 },
      ],
    },
    back: {
      name: "Back-Gentle Core & Mobility",
      note: "Avoids heavy spinal loading or deep bending. Focuses on stabilizing your core, hips, and posture safely.",
      exercises: [
        { name: "Glute Bridge", mode: "reps", value: 12, sets: 3, restSec: 45 },
        { name: "Dead Bug Core", mode: "reps", value: 10, sets: 3, restSec: 45 },
        { name: "Wall Push-up", mode: "reps", value: 12, sets: 2, restSec: 40 },
        { name: "Standing Calf Raises", mode: "reps", value: 15, sets: 2, restSec: 35 },
        { name: "Gentle Mobility Stretch", mode: "time", value: 60, sets: 2, restSec: 30 },
        { name: "Easy Brisk Walk", mode: "time", value: 60, sets: 2, restSec: 30 },
      ],
    },
    shoulder: {
      name: "Shoulder-Safe Lower Body & Core",
      note: "Zero overhead pressing or push-ups. Builds lower-body strength and core stability while resting your shoulders.",
      exercises: [
        { name: "Bodyweight Squat", mode: "reps", value: 12, sets: 3, restSec: 45 },
        { name: "Glute Bridge", mode: "reps", value: 15, sets: 3, restSec: 45 },
        { name: "Reverse Lunge", mode: "reps", value: 10, sets: 2, restSec: 50 },
        { name: "Dead Bug Core", mode: "reps", value: 12, sets: 3, restSec: 40 },
        { name: "Standing Calf Raises", mode: "reps", value: 15, sets: 3, restSec: 35 },
      ],
    },
    wrist: {
      name: "Wrist-Free Strength & Core",
      note: "Avoids palms-down planks and push-ups to keep pressure completely off your wrists.",
      exercises: [
        { name: "Bodyweight Squat", mode: "reps", value: 12, sets: 3, restSec: 45 },
        { name: "Glute Bridge", mode: "reps", value: 15, sets: 3, restSec: 45 },
        { name: "Forearm Plank", mode: "time", value: 35, sets: 3, restSec: 45 },
        { name: "Alternating Lunges", mode: "reps", value: 10, sets: 2, restSec: 50 },
        { name: "Standing Calf Raises", mode: "reps", value: 15, sets: 2, restSec: 35 },
      ],
    },
    ankle: {
      name: "Ankle-Safe Floor & Upper Plan",
      note: "Zero standing impact, hops, or lunges. Keeps all load off your ankles while training upper body and core.",
      exercises: [
        { name: "Glute Bridge", mode: "reps", value: 15, sets: 3, restSec: 45 },
        { name: "Knee Push-up", mode: "reps", value: 10, sets: 3, restSec: 45 },
        { name: "Dumbbell Row", mode: "reps", value: 12, sets: 3, restSec: 45 },
        { name: "Core Crunch", mode: "reps", value: 15, sets: 3, restSec: 40 },
        { name: "Light Stretch", mode: "time", value: 60, sets: 1, restSec: 20 },
      ],
    },
    neck: {
      name: "Neck-Relaxed Posture & Lower Plan",
      note: "Avoids crunches or neck strain. Gentle posture mobility paired with safe lower-body work.",
      exercises: [
        { name: "Gentle Mobility Stretch", mode: "time", value: 60, sets: 2, restSec: 25 },
        { name: "Glute Bridge", mode: "reps", value: 12, sets: 3, restSec: 45 },
        { name: "Bodyweight Squat", mode: "reps", value: 12, sets: 3, restSec: 45 },
        { name: "Standing Calf Raises", mode: "reps", value: 15, sets: 2, restSec: 35 },
        { name: "Easy Walk", mode: "time", value: 60, sets: 2, restSec: 30 },
      ],
    },
    quick: {
      name: "Quick 10-Min Full-Body Boost",
      note: "Short, energizing full-body circuit you can finish in about 10 minutes with no equipment.",
      exercises: [
        { name: "Bodyweight Squat", mode: "reps", value: 12, sets: 2, restSec: 30 },
        { name: "Push-up", mode: "reps", value: 10, sets: 2, restSec: 30 },
        { name: "Glute Bridge", mode: "reps", value: 12, sets: 2, restSec: 30 },
        { name: "Forearm Plank", mode: "time", value: 30, sets: 2, restSec: 30 },
        { name: "Jumping Jacks", mode: "time", value: 30, sets: 2, restSec: 30 },
      ],
    },
    core: {
      name: "Core Sculpt & Stability",
      note: "Focused midsection routine pairing anti-extension and hip-stability moves.",
      exercises: [
        { name: "Dead Bug Core", mode: "reps", value: 12, sets: 3, restSec: 35 },
        { name: "Forearm Plank", mode: "time", value: 40, sets: 3, restSec: 40 },
        { name: "Glute Bridge", mode: "reps", value: 15, sets: 3, restSec: 40 },
        { name: "Core Crunch", mode: "reps", value: 15, sets: 2, restSec: 35 },
        { name: "Light Stretch", mode: "time", value: 45, sets: 1, restSec: 20 },
      ],
    },
  };

  const VOICE_PREF_KEY = "fitplan_voice_name";
  const AI_VOICE_PREF_KEY = "fitplan_ai_voice_name";
  const NEURAL_VOICE_PREF_KEY = "fitplan_neural_voice_name";
  const AI_TTS_VOICES = [
    ["Kore", "Kore (Warm & Clear)"],
    ["Zephyr", "Zephyr (Bright & Friendly)"],
    ["Aoede", "Aoede (Expressive)"],
    ["Puck", "Puck (Energetic Coach)"],
    ["Charon", "Charon (Calm & Deep)"],
  ];
  const DEFAULT_NEURAL_VOICES = [
    { id: "en-IN-NeerjaExpressiveNeural", label: "Neerja Expressive (Indian English, Female)" },
    { id: "en-IN-NeerjaNeural", label: "Neerja (Indian English, Female)" },
    { id: "en-IN-PrabhatNeural", label: "Prabhat (Indian English, Male)" },
    { id: "en-US-AriaNeural", label: "Aria (US English, Warm Female)" },
    { id: "en-US-JennyNeural", label: "Jenny (US English, Friendly Female)" },
    { id: "en-GB-SoniaNeural", label: "Sonia (UK English, Crisp Female)" },
    { id: "en-US-GuyNeural", label: "Guy (US English, Calm Male)" },
  ];

  let ui = {
    open: false,
    expanded: false,
    showVoiceBar: false,
    listening: false,
    speaking: false,
    muted: false,
    pendingAction: null,
    messages: [],
    recognition: null,
    selectedVoiceName: "",
    selectedAiVoice: "Kore",
    selectedNeuralVoice: "en-IN-NeerjaExpressiveNeural",
    neuralAvailable: false,
    neuralVoices: DEFAULT_NEURAL_VOICES,
    currentAudio: null,
    speakQueueId: 0,
    lastInputFromVoice: false,
  };

  try {
    ui.selectedVoiceName = localStorage.getItem(VOICE_PREF_KEY) || "";
    ui.selectedAiVoice = localStorage.getItem(AI_VOICE_PREF_KEY) || "Kore";
    ui.selectedNeuralVoice = localStorage.getItem(NEURAL_VOICE_PREF_KEY) || "en-IN-NeerjaExpressiveNeural";
  } catch {}

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stripEmojis(str) {
    return String(str || "")
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function formatTimestamp(dt = new Date()) {
    return dt.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  }

  function parseTimeToHHMM(text) {
    const m = text.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?\b/i);
    if (!m) return null;
    let h = Number(m[1]);
    const min = m[2] ? Number(m[2]) : 0;
    const mer = (m[3] || "").toLowerCase().replace(/\./g, "");
    if (min < 0 || min > 59 || h < 0 || h > 23) return null;
    if (mer) {
      if (h < 1 || h > 12) return null;
      if (mer === "am") h = h === 12 ? 0 : h;
      if (mer === "pm") h = h === 12 ? 12 : h + 12;
    }
    return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
  }

  /* ---------------- Natural Human-Like Voice Engine ---------------- */
  async function probeLocalNeuralTTS() {
    if (!/^https?:$/.test(location.protocol || "")) {
      ui.neuralAvailable = false;
      return false;
    }
    try {
      const res = await fetch("/api/tts/status", { cache: "no-store" });
      if (!res.ok) throw new Error("not ok");
      const data = await res.json();
      if (data?.ok) {
        ui.neuralAvailable = true;
        if (Array.isArray(data.voices) && data.voices.length) {
          ui.neuralVoices = data.voices;
        }
        populateVoicePicker();
        return true;
      }
    } catch {}
    ui.neuralAvailable = false;
    populateVoicePicker();
    return false;
  }

  async function speakWithLocalNeuralTTS(spokenText, myId) {
    if (!ui.neuralAvailable) return false;
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: spokenText,
        voice: ui.selectedNeuralVoice || "en-IN-NeerjaExpressiveNeural",
        rate: "+0%",
      }),
    });
    if (!res.ok || myId !== ui.speakQueueId) return false;
    const blob = await res.blob();
    if (!blob || !blob.size || myId !== ui.speakQueueId) return false;
    const audioUrl = URL.createObjectURL(blob);
    const audio = new Audio(audioUrl);
    ui.currentAudio = audio;
    audio.onended = audio.onerror = () => {
      try { URL.revokeObjectURL(audioUrl); } catch {}
      if (myId === ui.speakQueueId) {
        ui.currentAudio = null;
        ui.speaking = false;
        updateOrbState();
      }
    };
    await audio.play();
    return true;
  }

  function pcmToWavBlob(base64Pcm, sampleRate = 24000) {
    const bin = atob(base64Pcm);
    const len = bin.length;
    const buffer = new ArrayBuffer(44 + len);
    const view = new DataView(buffer);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + len, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, len, true);
    const bytes = new Uint8Array(buffer, 44);
    for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([buffer], { type: "audio/wav" });
  }

  async function speakWithGeminiTTS(spokenText, myId) {
    const key = window.FitPlanVoiceActions?.getGeminiKey?.();
    if (!key) return false;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `Read this warmly, clearly, and naturally like a supportive personal fitness coach:\n${spokenText}` }],
          },
        ],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: ui.selectedAiVoice || "Kore" },
            },
          },
        },
      }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    const part = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!part?.data || myId !== ui.speakQueueId) return false;
    const rateMatch = String(part.mimeType || "").match(/rate=(\d+)/i);
    const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
    const blob = pcmToWavBlob(part.data, sampleRate);
    const audioUrl = URL.createObjectURL(blob);
    const audio = new Audio(audioUrl);
    ui.currentAudio = audio;
    audio.onended = audio.onerror = () => {
      try { URL.revokeObjectURL(audioUrl); } catch {}
      if (myId === ui.speakQueueId) {
        ui.currentAudio = null;
        ui.speaking = false;
        updateOrbState();
      }
    };
    await audio.play();
    return true;
  }

  function scoreVoice(v) {
    const name = String(v.name || "");
    const lang = (v.lang || "").toLowerCase();
    if (!lang.startsWith("en")) return -200;
    let score = 0;

    // Strongly prioritize true studio/neural/cloud HD voices over compact local voices
    if (/online\s*\(natural\)|natural|neural|wavenet|studio|premium|enhanced|siri/i.test(name)) score += 160;
    if (/^google\s+(us\s+english|uk\s+english\s+female|uk\s+english\s+male|english)/i.test(name)) score += 130;
    if (/ava|allison|nicky|zoe|samantha|karen|moira|tessa|serena|aria|jenny|sonia|libby|neerja|prabhat|oliver|kate|martha/i.test(name)) score += 85;
    if (v.localService === false) score += 45;

    if (lang.startsWith("en-us")) score += 18;
    else if (lang.startsWith("en-gb")) score += 16;
    else if (lang.startsWith("en-au")) score += 12;
    else if (lang.startsWith("en-in")) score += 8;

    // Deprioritize older low-bitrate/muddy or novelty voices
    if (/\b(rishi|veena|lekha|compact|espeak|festival|eloquence|albert|bad\s*news|bahh|bells|boing|bubbles|cellos|deranged|eddy|flo|fred|good\s*news|grandma|grandpa|hysterical|jester|junior|kathy|organ|pipe|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox)\b/i.test(name)) {
      score -= 140;
    }

    return score;
  }

  function getRankedVoices() {
    if (typeof window.speechSynthesis === "undefined") return [];
    const list = window.speechSynthesis.getVoices() || [];
    return list
      .filter((v) => (v.lang || "").toLowerCase().startsWith("en"))
      .map((v) => ({ voice: v, score: scoreVoice(v) }))
      .sort((a, b) => b.score - a.score)
      .map((x) => x.voice);
  }

  function selectBestVoice() {
    const ranked = getRankedVoices();
    if (!ranked.length) return null;
    if (ui.selectedVoiceName) {
      const picked = ranked.find((v) => v.name === ui.selectedVoiceName);
      if (picked) return picked;
    }
    return ranked[0];
  }

  function populateVoicePicker() {
    const sel = document.getElementById("vp-voice-select");
    const neuralRow = document.getElementById("vp-neural-voice-row");
    const neuralSel = document.getElementById("vp-neural-voice-select");
    const aiSel = document.getElementById("vp-ai-voice-select");
    const aiRow = document.getElementById("vp-ai-voice-row");
    const hasKey = Boolean(window.FitPlanVoiceActions?.hasGeminiKey?.());
    if (neuralRow) {
      neuralRow.hidden = !ui.neuralAvailable;
      neuralRow.style.display = ui.neuralAvailable ? "flex" : "none";
    }
    if (neuralSel) {
      neuralSel.innerHTML = ui.neuralVoices
        .map((v) => `<option value="${esc(v.id)}" ${ui.selectedNeuralVoice === v.id ? "selected" : ""}>${esc(v.label)}</option>`)
        .join("");
    }
    if (aiRow) {
      aiRow.hidden = !hasKey;
      aiRow.style.display = hasKey ? "flex" : "none";
    }
    if (aiSel) {
      aiSel.value = ui.selectedAiVoice || "Kore";
    }
    const hint = document.getElementById("vp-voice-hint");
    if (hint) {
      hint.textContent = ui.neuralAvailable
        ? "Using free HD Human Neural Voice (edge-tts on localhost:8000)."
        : hasKey
          ? "Using Gemini HD Studio Voice (fallback: browser voice below)."
          : "Run with local TTS server or add a Gemini API key in Settings for human voice.";
    }
    if (!sel) return;
    const ranked = getRankedVoices();
    if (!ranked.length) {
      sel.innerHTML = `<option value="">Loading browser voices...</option>`;
      return;
    }
    const active = selectBestVoice();
    sel.innerHTML = ranked
      .slice(0, 20)
      .map((v) => {
        const tag = /natural|neural|premium|enhanced|online|^google\s/i.test(v.name) ? " (HD)" : "";
        return `<option value="${esc(v.name)}" ${active && active.name === v.name ? "selected" : ""}>${esc(v.name)}${tag} — ${esc(v.lang)}</option>`;
      })
      .join("");
  }

  function prepareNaturalSpeech(text) {
    return stripEmojis(text)
      .replace(/[*_`#]/g, "")
      .replace(/\b(\d+)\s*:\s*(\d+)\b/g, "$1 to $2")
      .replace(/\b(\d+)\s*\/\s*(\d+)\b/g, "$1 out of $2")
      .replace(/\bkcal\b/gi, "calories")
      .replace(/\b(\d+)\s*ml\b/gi, "$1 milliliters")
      .replace(/\b(\d+)\s*g\s+protein\b/gi, "$1 grams of protein")
      .replace(/\b(\d+)\s*g\b/gi, "$1 grams")
      .replace(/\b(\d+(?:\.\d+)?)\s*kg\b/gi, "$1 kilograms")
      .replace(/\b(\d+(?:\.\d+)?)\s*lb\b/gi, "$1 pounds")
      .replace(/(\d+)\s*x\s*(\d+)/gi, "$1 sets of $2")
      .replace(/[•|→]/g, ", ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function speakBrowserVoice(prepared, myId) {
    if (typeof window.speechSynthesis === "undefined") {
      if (myId === ui.speakQueueId) {
        ui.speaking = false;
        updateOrbState();
      }
      return;
    }
    const run = () => {
      if (myId !== ui.speakQueueId || ui.muted) return;
      try {
        window.speechSynthesis.cancel();
        const voice = selectBestVoice();
        const utt = new SpeechSynthesisUtterance(prepared);
        if (voice) {
          utt.voice = voice;
          utt.lang = voice.lang || "en-US";
        } else {
          utt.lang = "en-US";
        }
        // Natural neutral pitch/rate avoids metallic/muffled pitch-shifting artifacts
        utt.rate = 1.0;
        utt.pitch = 1.0;
        utt.volume = 1.0;
        utt.onstart = () => {
          if (myId === ui.speakQueueId) {
            ui.speaking = true;
            updateOrbState();
          }
        };
        utt.onend = utt.onerror = () => {
          if (myId === ui.speakQueueId) {
            ui.speaking = false;
            updateOrbState();
          }
        };
        window.speechSynthesis.speak(utt);
      } catch {
        ui.speaking = false;
        updateOrbState();
      }
    };
    // If voices aren't populated yet on initial page load, wait briefly once
    if ((window.speechSynthesis.getVoices() || []).length === 0) {
      setTimeout(run, 180);
    } else {
      run();
    }
  }

  function speakText(text) {
    if (ui.muted) return;
    const prepared = prepareNaturalSpeech(text);
    if (!prepared) return;

    stopSpeaking();
    const myId = ++ui.speakQueueId;
    ui.speaking = true;
    updateOrbState();

    // Priority 1: Free local Microsoft Neural Human Voice (/api/tts on localhost)
    if (ui.neuralAvailable) {
      speakWithLocalNeuralTTS(prepared, myId)
        .then((ok) => {
          if (ok || myId !== ui.speakQueueId) return;
          if (window.FitPlanVoiceActions?.hasGeminiKey?.()) {
            speakWithGeminiTTS(prepared, myId)
              .then((gOk) => { if (!gOk && myId === ui.speakQueueId) speakBrowserVoice(prepared, myId); })
              .catch(() => { if (myId === ui.speakQueueId) speakBrowserVoice(prepared, myId); });
          } else {
            speakBrowserVoice(prepared, myId);
          }
        })
        .catch(() => {
          if (myId === ui.speakQueueId) speakBrowserVoice(prepared, myId);
        });
      return;
    }

    // Priority 2: Gemini HD Studio Voice (when API key is configured)
    if (window.FitPlanVoiceActions?.hasGeminiKey?.()) {
      speakWithGeminiTTS(prepared, myId)
        .then((ok) => {
          if (!ok && myId === ui.speakQueueId) speakBrowserVoice(prepared, myId);
        })
        .catch(() => {
          if (myId === ui.speakQueueId) speakBrowserVoice(prepared, myId);
        });
      return;
    }

    // Priority 3: Best available browser voice
    speakBrowserVoice(prepared, myId);
  }

  function stopSpeaking() {
    ui.speakQueueId++;
    if (ui.currentAudio) {
      try {
        ui.currentAudio.pause();
        ui.currentAudio.currentTime = 0;
      } catch {}
      ui.currentAudio = null;
    }
    try {
      window.speechSynthesis?.cancel();
    } catch {}
    ui.speaking = false;
    updateOrbState();
  }

  if (typeof window.speechSynthesis !== "undefined" && "onvoiceschanged" in window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = populateVoicePicker;
  }

  function isOffTopic(text) {
    const t = String(text || "").trim();
    if (!t) return true;
    if (ui.pendingAction && /^(yes|yeah|yep|yup|sure|ok|okay|start|go ahead|let'?s go|do it|please|no|nope|cancel|later|not now|stop)\b/i.test(t)) {
      return false;
    }
    if (OFF_TOPIC_RE.test(t)) {
      const hardFit = /\b(knee pain|back pain|shoulder pain|log \d|add \d+ steps|fasting|calorie|kcal|protein|workout|fitplan)\b/i.test(t);
      if (!hardFit) return true;
    }
    return !DOMAIN_RE.test(t);
  }

  function extractIngredientsFromText(text) {
    const low = String(text || "").toLowerCase();
    // Strip leading phrasing to isolate ingredient list
    let stripped = low
      .replace(/^.*?\b(i\s+(?:only\s+)?have|got|with|using|from|ingredients?(?:\s+are)?|make\s+(?:with|from)|cook\s+(?:with|from))\b/i, "")
      .replace(/\b(what\s+can\s+i\s+(?:make|cook)|suggest|give\s+me|some|a|an|the|please|recipes?|dish|dishes|food|meal|meals|today|at\s+home|in\s+fridge|left)\b/gi, " ")
      .replace(/[?!.]/g, " ")
      .trim();
    if (!stripped) return [];
    const STOP = new Set(["and", "or", "with", "only", "have", "some", "my", "to", "in", "for", "of", "on", "can", "i", "me", "make", "cook", "is", "are", "got", "any", "little", "few", "more", "fresh", "pain", "hurt", "hurts"]);
    return stripped
      .split(/,|\/|\band\b|\bplus\b|\s+&\s+|\s+/i)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2 && !STOP.has(s) && !/^\d+$/.test(s))
      .slice(0, 8);
  }

  function normalizeHinglish(text) {
    return String(text || "")
      .replace(/\bghutn[ae]\s*(me|mein|m)?\s*dard\b/gi, "knee pain")
      .replace(/\bkamar\s*(me|mein|m)?\s*dard\b/gi, "lower back pain")
      .replace(/\bkandh[ae]\s*(me|mein|m)?\s*dard\b/gi, "shoulder pain")
      .replace(/\bgardan\s*(me|mein|m)?\s*dard\b/gi, "neck pain")
      .replace(/\bkalai\s*(me|mein|m)?\s*dard\b/gi, "wrist pain")
      .replace(/\b(paani|pani)\b/gi, "water")
      .replace(/\bpiya\b/gi, "drank")
      .replace(/\bkadam\b/gi, "steps")
      .replace(/\bchale?\b/gi, "walked")
      .replace(/\b(wazan|vajan)\b/gi, "weight")
      .replace(/\b(anda|ande)\b/gi, "egg")
      .replace(/\bdahi\b/gi, "curd")
      .replace(/\bpyaz\b/gi, "onion")
      .replace(/\btamatar\b/gi, "tomato")
      .replace(/\baloo\b/gi, "potato")
      .replace(/\bpalak\b/gi, "spinach")
      .replace(/\bchawal\b/gi, "rice")
      .replace(/\bdoodh\b/gi, "milk")
      .replace(/\bmera\b/gi, "my")
      .replace(/\bmere\s+paas\b/gi, "i have")
      .replace(/\bkya\s+bana\s*(sakt[ae]|oon|u|o)?(\s*hoon)?\b/gi, "what can i make")
      .replace(/\b(aaj\s+)?kitn[iea]\s+calories?\s+bach[ie]\s*(hain|hai)?\b/gi, "how many calories left")
      .replace(/\bprotein\s+kitn[ae]\s+hua\b/gi, "how much protein today")
      .replace(/\bsubah\s+ki\s+stretch(ing)?\b/gi, "morning mobility")
      .replace(/\blog\s+karo\b/gi, "log")
      .replace(/\badd\s+karo\b/gi, "add")
      .replace(/\bshuru\s+karo\b/gi, "start")
      .replace(/\bkar\s*do\b/gi, "done")
      .replace(/\b(\d+)\s+katori\b/gi, "$1 bowl")
      .replace(/\b(\d+)\s+glass(es)?\b/gi, "$1 cup")
      .replace(/\baur\b/gi, "and")
      .replace(/\bhai\b/gi, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* ---------------- Core Intent & Action Processor ---------------- */
  async function processCommand(rawText, options = {}) {
    const text = String(rawText || "").trim();
    const api = window.FitPlanVoiceActions;
    if (!text) return;

    // Only speak aloud when the user spoke through the microphone!
    const fromVoice = Boolean(options.fromVoice);
    ui.lastInputFromVoice = fromVoice;
    if (!fromVoice) stopSpeaking();

    addMessage("user", text);

    if (!api) {
      return reply("FitPlan is still loading. Please try again in a moment.");
    }

    const normText = normalizeHinglish(text);

    // 1. Handle pending confirmation
    if (ui.pendingAction) {
      if (/^(yes|yeah|yep|yup|sure|ok|okay|start|go ahead|let'?s go|let'?s start|do it|start now|begin|please)\b/i.test(text)) {
        const pending = ui.pendingAction;
        ui.pendingAction = null;
        if (pending.type === "start_custom_workout") {
          const started = api.startCustomWorkout(pending.workout);
          if (started) {
            setOpen(false);
            return reply(`Starting ${pending.workout.name} now. Follow the animated guide and voice cues. You've got this.`);
          }
        } else if (pending.type === "start_today_workout") {
          api.startTodayWorkout();
          setOpen(false);
          return reply("Starting today's animated workout now. Let's get moving.");
        }
      } else if (/^(no|nope|not now|later|cancel|skip|nah|maybe later)\b/i.test(text)) {
        const pending = ui.pendingAction;
        ui.pendingAction = null;
        return reply(
          pending.type === "start_custom_workout"
            ? `No problem at all. I've saved "${pending.workout.name}" inside your Workouts tab so you can launch it whenever you feel ready.`
            : "No problem. Just let me know whenever you're ready.",
        );
      }
    }

    // 2. Hard domain guardrail
    if (isOffTopic(text)) {
      return reply(REFUSAL_MSG, { tone: "warn" });
    }

    const low = normText.toLowerCase();

    // 2b. Voice-Logged Body Measurements ("Log my waist 82 cm", "chest 96 cm")
    const measM = low.match(/\b(waist|chest|hips?|arms?|biceps?|thighs?|neck)\b[^0-9]{0,12}(\d{2,3}(?:\.\d+)?)\s*(cm|in|inch|inches)?\b/);
    if (measM && /\b(log|add|record|measure|is|my|save|set)\b/.test(low) && api.logMeasurement) {
      const partRaw = measM[1];
      const partKey = partRaw.startsWith("hip") ? "hips" : partRaw.startsWith("arm") || partRaw.startsWith("bicep") ? "arm" : partRaw.startsWith("thigh") ? "thigh" : partRaw;
      let val = Number(measM[2]);
      const isIn = measM[3] && measM[3].startsWith("in");
      if (isIn) val = Math.round(val * 2.54 * 10) / 10;
      api.logMeasurement(partKey, val);
      return reply(`Logged your ${partKey} measurement as ${val} cm in Progress.`);
    }

    // 2c. Voice-Logged Habits ("Mark 7 hours sleep done", "Mark water goal done", "Mark stretching done")
    if (/\b(mark|check|tick|complete|done)\b/.test(low) && !/\b(workout|exercise|today'?s plan)\b/.test(low) && api.markHabitDone) {
      const hRes = api.markHabitDone(low);
      if (hRes?.matched) {
        return reply(`Marked "${hRes.habit}" done for today. You've completed ${hRes.doneCnt} of ${hRes.totalCnt} habits.`);
      }
    }

    // 2d. Quick 5-Min Mobility & Recovery Sessions
    if (/\b(morning\s*mobility|desk[\s-]*break|posture\s*reset|pre[\s-]*sleep|sleep\s*cooldown|cooldown\s*stretch|5\s*min\s*stretch)\b/.test(low) && api.startMobilityRoutine) {
      const key = /desk|posture/.test(low) ? "mob_desk" : /sleep|cooldown/.test(low) ? "mob_sleep" : "mob_morning";
      const started = api.startMobilityRoutine(key);
      if (started) {
        setOpen(false);
        return reply(`Starting ${started.name}. Follow the gentle animated guide and human voice cues.`);
      }
    }

    // 3. Greetings & Help
    if (/^(hi|hello|hey|good morning|good afternoon|good evening|good night)\b/.test(low) && low.split(/\s+/).length <= 4) {
      const s = api.getSummary();
      return reply(
        `Hello! Right now you have ${s.remainingKcal} calories remaining, ${s.cupsDone} of ${s.cupGoal} cups of water logged, and ${s.stepsToday.toLocaleString()} steps today. What would you like to work on?`,
      );
    }
    if (/\b(help|what can you do|commands|features)\b/.test(low)) {
      return reply(
        "I can build pain-safe workouts for knee, back, shoulder, or wrist pain and start them with you. I can also log water, steps, weight, and Indian meals, update your daily goals, set up intermittent fasting windows, recommend high-protein recipes, check your readiness score, and open any screen in FitPlan AI.",
      );
    }
    if (/^(thanks|thank you|awesome|great|nice)\b/.test(low)) {
      return reply("You're welcome! Keep up the steady progress.");
    }

    // 4. Pain-safe / tailored workout builder -> asks "Should we start?"
    const painKey =
      /\bknees?\b/.test(low) && /\b(pain|hurt|hurts|hurting|ache|aches|aching|sore|injur|weak|bad|problem|safe|friendly)\b/.test(low) ? "knee"
      : /\b(lower\s*back|back)\b/.test(low) && /\b(pain|hurt|hurts|hurting|ache|aches|aching|sore|injur|stiff|problem|safe|friendly)\b/.test(low) ? "back"
      : /\bshoulders?\b/.test(low) && /\b(pain|hurt|hurts|hurting|ache|aches|aching|sore|injur|problem|safe|friendly)\b/.test(low) ? "shoulder"
      : /\bwrists?\b/.test(low) && /\b(pain|hurt|hurts|hurting|ache|aches|aching|sore|injur|problem|safe|friendly)\b/.test(low) ? "wrist"
      : /\bankles?|foot|feet|heel\b/.test(low) && /\b(pain|hurt|hurts|hurting|ache|aches|aching|sore|injur|problem|safe|friendly)\b/.test(low) ? "ankle"
      : /\bneck\b/.test(low) && /\b(pain|hurt|hurts|hurting|ache|aches|aching|sore|injur|stiff|problem|safe|friendly)\b/.test(low) ? "neck"
      : /\b(quick|10\s*min|short|fast)\b.*\bworkout\b/.test(low) ? "quick"
      : /\b(core|abs)\b.*\b(workout|plan|routine|exercise)\b/.test(low) ? "core"
      : null;

    if (painKey) {
      const tpl = WORKOUT_LIBRARY[painKey];
      const saved = api.saveCustomWorkout(tpl);
      ui.pendingAction = { type: "start_custom_workout", workout: saved };
      const safetyNote =
        painKey !== "quick" && painKey !== "core"
          ? " If the pain feels sharp, swollen, or keeps returning, please rest and check with a doctor or physiotherapist."
          : "";
      return reply(
        `I put together a ${tpl.name} with ${tpl.exercises.length} gentle animated exercises and saved it to your Workouts.${safetyNote} Should we start it now?`,
        {
          workoutCard: saved,
          note: tpl.note,
        },
      );
    }

    // 5. Start today's workout
    if (/\b(start|begin|launch|open|do)\b/.test(low) && /\b(workout|training|exercise|today'?s plan|guided)\b/.test(low)) {
      api.startTodayWorkout();
      setOpen(false);
      return reply("Starting today's animated workout coach now. Focus on smooth form.");
    }

    // 6. Set Goals
    const kcalGoalM = low.match(/\b(calorie|kcal)\s*(goal|target)\s*(to|is|=)?\s*(\d{3,5})\b/) ||
      low.match(/\bset\s+(?:my\s+)?(calories?|kcal)\s+(?:goal\s+)?to\s+(\d{3,5})\b/);
    if (kcalGoalM) {
      const val = Number(kcalGoalM[kcalGoalM.length - 1]);
      const updated = api.setGoals({ kcal: val });
      return reply(`All set. Your daily calorie goal is now ${updated.kcal} calories.`);
    }
    const stepGoalM = low.match(/\b(step|steps)\s*(goal|target)\s*(to|is|=)?\s*(\d{3,6})\b/) ||
      low.match(/\bset\s+(?:my\s+)?steps?\s+(?:goal\s+)?to\s+(\d{3,6})\b/);
    if (stepGoalM) {
      const val = Number(stepGoalM[stepGoalM.length - 1]);
      const updated = api.setGoals({ stepGoal: val });
      return reply(`Updated. Your daily step goal is now ${updated.stepGoal.toLocaleString()} steps.`);
    }
    const waterGoalM = low.match(/\bwater\s*(goal|target)\s*(to|is|=)?\s*(\d{1,2})\s*(cup|cups|glass|glasses)?\b/) ||
      low.match(/\bset\s+(?:my\s+)?water\s+(?:goal\s+)?to\s+(\d{1,2})\s*(cup|cups|glass|glasses)?\b/);
    if (waterGoalM) {
      const num = Number(waterGoalM.find((x) => /^\d+$/.test(x || "")));
      if (num >= 4 && num <= 32) {
        const updated = api.setGoals({ waterMl: num * 250 });
        return reply(`Done. Your daily water goal is now ${Math.round(updated.waterMl / 250)} cups, or ${updated.waterMl} milliliters.`);
      }
    }

    // 7. Log Water
    if (/\b(water|cup|cups|glass|glasses|ml|hydrat)\b/.test(low) && /\b(log|add|drank|drink|had|track|plus|\+)\b/.test(low)) {
      const mlM = low.match(/(\d{2,4})\s*ml\b/);
      const cupM = low.match(/(\d+(?:\.\d+)?)\s*(cup|cups|glass|glasses)\b/);
      const addMl = mlM ? Number(mlM[1]) : cupM ? Math.round(Number(cupM[1]) * 250) : 250;
      const res = api.addWater(addMl);
      return reply(`Nice work. I logged ${mlM ? `${addMl} milliliters` : `${Math.round(addMl / 250 * 10) / 10} cup(s)`} of water. You're at ${res.cupsDone} out of ${res.cupGoal} cups today.`);
    }

    // 8. Log Steps
    if (/\bsteps?\b/.test(low) && /\b(add|log|walk|walked|track|record|plus|\+|set)\b/.test(low)) {
      const m = low.match(/(\d{1,2},\d{3}|\d{2,6})/);
      if (m) {
        const n = Number(m[1].replace(/,/g, ""));
        const isSet = /\bset\b/.test(low);
        const res = api.addSteps(n, isSet);
        return reply(
          `${isSet ? "Set" : "Added"} ${n.toLocaleString()} steps. Your total today is ${res.stepsToday.toLocaleString()} out of ${res.stepGoal.toLocaleString()} steps.`,
        );
      }
    }

    // 9. Log Weight
    if (/\b(weight|weigh)\b/.test(low) && /\b(log|add|is|am|track|record|today)\b/.test(low)) {
      const m = low.match(/(\d{2,3}(?:\.\d+)?)\s*(kg|kgs|kilo|kilos|lb|lbs|pound|pounds)?\b/);
      if (m) {
        const num = Number(m[1]);
        const isLb = m[2] && /lb|pound/.test(m[2]);
        const kg = isLb ? Math.round((num / 2.20462) * 10) / 10 : Math.round(num * 10) / 10;
        if (kg >= 25 && kg <= 280) {
          api.logWeight(kg);
          return reply(`Logged today's weight as ${isLb ? `${num} pounds (${kg} kilograms)` : `${kg} kilograms`} in your Progress history.`);
        }
      }
    }

    // 10. Intermittent Fasting Setup & Status
    const fastPlanM = low.match(/\b(12|14|16|18|20)\s*:\s*(12|10|8|6|4)\b/);
    const eatTimeM = low.match(/\b(?:eat|eating|meal|window|start)\s*(?:at|from|time)?\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm|a\.m\.|p\.m\.)?)/i);
    if (/\b(fast|fasting|eating\s*window|eat\s*at|16:8|18:6|14:10|20:4|12:12)\b/.test(low)) {
      if (/\b(start\s+(?:my\s+)?fast|begin\s+fast)\b/.test(low) && !fastPlanM && !eatTimeM) {
        const tl = api.startManualFast();
        return reply(`Started your manual ${tl.planHours}:${tl.eatHours} fast. You can watch the progress bar move live on your Dashboard.`);
      }
      if (/\b(end\s+(?:my\s+)?fast|stop\s+fast|break\s+fast)\b/.test(low)) {
        const dur = api.endManualFast();
        return reply(dur !== null ? `Fast ended and logged at ${dur} hours. Enjoy your meal.` : "There isn't an active manual fast right now.");
      }
      if (fastPlanM || eatTimeM) {
        const planHours = fastPlanM ? Number(fastPlanM[1]) : undefined;
        const eatStartTime = eatTimeM ? parseTimeToHHMM(eatTimeM[1]) : undefined;
        const tl = api.configureFasting({ planHours, eatStartTime });
        const cleanPhase = stripEmojis(tl.phaseBadge);
        return reply(
          tl.activeKey === "eat"
            ? `Fasting schedule updated to ${tl.planHours}:${tl.eatHours}. Your eating window is ${tl.eatWindowText}, so you can eat now. Fasting starts automatically at ${tl.eatEndClock}.`
            : `Fasting schedule updated to ${tl.planHours}:${tl.eatHours}. Your eating window is ${tl.eatWindowText}. You're currently in ${cleanPhase}. ${tl.nextPrefix} ${tl.countdownText}.`,
        );
      }
      const tl = api.getFastingStatus();
      const cleanPhase = stripEmojis(tl.phaseBadge);
      return reply(
        `You're on ${tl.planHours}:${tl.eatHours}, eating from ${tl.eatWindowText}. Current phase is ${cleanPhase}. ${tl.nextPrefix} ${tl.countdownText}.`,
      );
    }

    // 11. Log Food (supports multi-item Hinglish like "2 egg and 1 bowl dal log"!)
    if (/\b(log|add|ate|had|eat|drank)\b/.test(low) && !/\b(water|step|weight|fast|workout|waist|chest|hip|arm|thigh)\b/.test(low)) {
      const parts = normText
        .replace(/\b(log|add|i\s+ate|ate|had|please)\b/gi, "")
        .split(/\band\b|,|\+/i)
        .map((p) => p.trim())
        .filter((p) => p.length >= 2);
      const loggedItems = [];
      for (const part of parts) {
        const matched = api.findRecipe(part);
        if (matched) {
          const qtyM = part.match(/\b(\d+(?:\.\d+)?)\s*(?:serving|servings|plate|plates|bowl|bowls|egg|eggs|x)?\b/i);
          let mult = qtyM && Number(qtyM[1]) > 0 && Number(qtyM[1]) <= 6 ? Number(qtyM[1]) : 1;
          if (/egg/i.test(part) && /2|3|4/.test(part) && /2|3/.test(matched.name)) {
            mult = Math.max(0.5, Math.round((mult / 2) * 2) / 2);
          }
          loggedItems.push(api.logRecipe(matched, mult));
        }
      }
      if (loggedItems.length) {
        const totalK = loggedItems.reduce((s, x) => s + x.kcal, 0);
        const totalP = Math.round(loggedItems.reduce((s, x) => s + x.protein, 0) * 10) / 10;
        return reply(
          `Logged ${loggedItems.map((x) => `${x.name} (${x.kcal} kcal)`).join(" and ")} — ${totalK} calories and ${totalP} grams of protein added to your Food Diary.`,
        );
      }
      const customKcalM = low.match(/(\d{2,4})\s*(?:kcal|cal|calories)\b/);
      if (customKcalM) {
        const kcal = Number(customKcalM[1]);
        const nameClean = text
          .replace(/\b(log|add|i ate|ate|had|please|karo)\b/gi, "")
          .replace(/(\d{2,4})\s*(kcal|cal|calories)/gi, "")
          .trim() || "Voice Meal";
        const logged = api.logCustomFood(nameClean, kcal);
        return reply(`Logged ${logged.name}, ${logged.kcal} calories, to your Food Diary.`);
      }
    }

    // 12. Recipe Recommendations from Ingredients the user has
    const looksLikeIngredientQuery =
      /\b(i\s+(?:only\s+)?have|got|make\s+(?:with|from)|cook\s+(?:with|from)|using|ingredients?)\b/.test(low) &&
      !/\b(pain|hurt|hurts|hurting|ache|aches|sore|injury|knee|back|shoulder|wrist|ankle|neck|goal|target|fast|fasting)\b/.test(low);
    const hasRecipeKeyword = /\b(recipe|recipes|dish|dishes|cook|make)\b/.test(low) && /\b(with|from|using|have)\b/.test(low);

    if ((looksLikeIngredientQuery || hasRecipeKeyword) && api.suggestRecipesByIngredients) {
      const terms = extractIngredientsFromText(text);
      const matches = terms.length ? api.suggestRecipesByIngredients(terms) : [];
      if (matches.length) {
        const top = matches.slice(0, 3);
        const listStr = top
          .map((r) => `${r.name} (${r.kcal} kcal, ${r.protein}g protein — uses ${r.matchedIngredients.join(", ")})`)
          .join("; ");
        return reply(
          `Based on what you have (${terms.join(", ")}), you can make: ${listStr}. Tap Log on any dish to add it to your diary.`,
          { recipes: top, showMatched: true },
        );
      }
      if (terms.length) {
        return reply(
          `I couldn't find an exact Indian recipe matching ${terms.join(", ")} in the catalog yet. Try common ingredients like paneer, eggs, dal, oats, rice, chicken, spinach, onion, tomato, or curd.`,
        );
      }
    }

    // 12b. General Recipe Recommendations
    if (/\b(recipe|recipes|dish|dinner|breakfast|lunch|snack|thali|eat|suggest)\b/.test(low) && !/\b(eat\s*at|eating\s*window)\b/.test(low)) {
      const picks = api.suggestRecipes(low);
      if (picks.length) {
        const names = picks.map((r) => `${r.name} with ${r.kcal} calories and ${r.protein} grams of protein`).join(", ");
        return reply(`Here are great Indian picks for you: ${names}. Tap Log on any dish to add it straight to your diary.`, {
          recipes: picks,
        });
      }
    }

    // 13. Status / Summary / Calories / Protein / Readiness
    if (/\b(calorie|calories|kcal|protein|macro|macros|remaining|left|how am i|summary|status|readiness|score|today)\b/.test(low)) {
      const s = api.getSummary();
      if (/\b(readiness|recovery|score)\b/.test(low)) {
        return reply(`Your Bio-Readiness score today is ${s.readinessScore} out of 100, which is ${s.readinessLabel}. ${s.readinessTip}`);
      }
      if (/\bprotein\b/.test(low)) {
        return reply(`You've had ${s.protein} grams of your ${s.proteinGoal} gram protein target today. That leaves ${Math.max(0, s.proteinGoal - s.protein)} grams to go.`);
      }
      return reply(
        `Today you've eaten ${s.kcalEaten} of ${s.kcalGoal} calories, so you have ${s.remainingKcal >= 0 ? `${s.remainingKcal} remaining` : `${Math.abs(s.remainingKcal)} over`}. You're at ${s.protein} grams of protein, ${s.cupsDone} of ${s.cupGoal} cups of water, and ${s.stepsToday.toLocaleString()} steps. Current fasting phase is ${stripEmojis(s.fastPhase)}.`,
      );
    }

    // 14. Theme toggle
    if (/\b(dark\s*mode|light\s*mode|theme)\b/.test(low)) {
      const mode = /\bdark\b/.test(low) ? "dark" : /\blight\b/.test(low) ? "light" : "toggle";
      const next = api.setTheme(mode);
      return reply(`Switched to ${next} mode.`);
    }

    // 15. Navigation
    const viewMap = [
      [/\b(dashboard|home)\b/, "dashboard", "Dashboard"],
      [/\b(recipe|recipes|indian\s+food|dishes)\b/, "recipes", "Indian Recipes"],
      [/\b(diary|food\s+log|meals)\b/, "diary", "Food Diary"],
      [/\b(workout|workouts|exercise|training)\b/, "workout", "Workouts"],
      [/\b(progress|stats|chart|weight\s+history|steps?\s+history)\b/, "progress", "Progress"],
      [/\b(profile|body|bmi|targets?)\b/, "profile", "Profile"],
      [/\b(settings?|logout|log\s*out|account)\b/, "settings", "Settings"],
    ];
    for (const [re, view, label] of viewMap) {
      if (re.test(low)) {
        api.navigate(view);
        return reply(`Opened ${label}.`);
      }
    }

    // 16. Optional Gemini fallback — strictly fitness/app locked
    if (api.hasGeminiKey && api.hasGeminiKey()) {
      setThinking(true);
      try {
        const s = api.getSummary();
        const ans = await api.askGeminiFitnessCoach(text, s);
        setThinking(false);
        return reply(stripEmojis(ans));
      } catch (err) {
        setThinking(false);
        return reply(`I hit a quick issue connecting to AI right now. Try a direct command like "I have knee pain", "log 1 cup water", or "how many calories left?".`);
      }
    }

    return reply(
      "I can help with that inside FitPlan AI. Try asking: \"I have knee pain\", \"Log 2 cups water\", \"Add 3000 steps\", \"Set 16:8 eat at 12 AM\", \"How many calories left?\", or \"Open Indian recipes\".",
    );
  }

  /* ---------------- UI Construction (Spacious Studio Panel, Zero Emojis) ---------------- */
  function ensureUI() {
    if (document.getElementById("voice-fab")) return;

    const fab = document.createElement("button");
    fab.id = "voice-fab";
    fab.className = "voice-fab";
    fab.type = "button";
    fab.setAttribute("aria-label", "Open FitPlan Voice Coach");
    fab.title = "FitPlan Voice Coach";
    fab.innerHTML = `${SVG.mic}<span class="voice-fab-label">Coach</span><span class="voice-fab-dot"></span>`;
    document.body.appendChild(fab);

    const panel = document.createElement("aside");
    panel.id = "voice-panel";
    panel.className = "voice-panel";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "FitPlan AI Voice Coach");
    panel.innerHTML = `
      <div class="vp-header">
        <div class="vp-title-wrap">
          <div class="vp-orb" id="vp-orb">${SVG.spark}</div>
          <div>
            <div class="vp-title-row">
              <strong>FitPlan Voice Coach</strong>
              <span class="vp-guard-pill">${SVG.shield} Fitness Only</span>
            </div>
            <span class="vp-status-sub" id="vp-state-lbl">Ready to listen or type</span>
          </div>
        </div>
        <div class="vp-header-actions">
          <button type="button" class="vp-icon-btn" id="vp-voice-btn" title="Choose coach voice" aria-label="Choose voice">${SVG.sliders}</button>
          <button type="button" class="vp-icon-btn" id="vp-mute-btn" title="Mute / unmute voice" aria-label="Toggle voice output">${SVG.volumeOn}</button>
          <button type="button" class="vp-icon-btn" id="vp-expand-btn" title="Expand / shrink panel" aria-label="Expand panel">${SVG.expand}</button>
          <button type="button" class="vp-icon-btn" id="vp-clear-btn" title="Clear chat" aria-label="Clear chat">${SVG.trash}</button>
          <button type="button" class="vp-icon-btn" id="vp-close-btn" title="Close" aria-label="Close">${SVG.close}</button>
        </div>
      </div>

      <div class="vp-voice-bar" id="vp-voice-bar" hidden>
        <div style="display:flex;flex-direction:column;gap:7px;width:100%;">
          <div id="vp-neural-voice-row" style="display:none;align-items:center;gap:8px;" hidden>
            <label for="vp-neural-voice-select" style="min-width:92px;">Human Voice</label>
            <select class="select vp-voice-select" id="vp-neural-voice-select"></select>
          </div>
          <div id="vp-ai-voice-row" style="display:none;align-items:center;gap:8px;" hidden>
            <label for="vp-ai-voice-select" style="min-width:92px;">HD AI Voice</label>
            <select class="select vp-voice-select" id="vp-ai-voice-select">
              ${AI_TTS_VOICES.map(([v, l]) => `<option value="${esc(v)}" ${ui.selectedAiVoice === v ? "selected" : ""}>${esc(l)}</option>`).join("")}
            </select>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <label for="vp-voice-select" style="min-width:92px;">Fallback Voice</label>
            <select class="select vp-voice-select" id="vp-voice-select"></select>
            <button type="button" class="btn btn-secondary btn-xs" id="vp-voice-test">Test</button>
          </div>
          <span id="vp-voice-hint" style="font-size:0.7rem;color:var(--text-muted);"></span>
        </div>
      </div>

      <div class="vp-stage" id="vp-stage">
        <div class="vp-waves" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span>
        </div>
        <span id="vp-stage-text">Tap the mic and speak naturally</span>
      </div>

      <div class="vp-messages" id="vp-messages"></div>

      <div class="vp-chips">
        ${QUICK_CHIPS.map((c) => `<button type="button" class="vp-chip" data-vp-chip="${esc(c)}">${esc(c)}</button>`).join("")}
      </div>

      <div class="vp-interim" id="vp-interim" hidden></div>

      <form class="vp-input-bar" id="vp-form">
        <button type="button" class="vp-mic-btn" id="vp-mic-btn" aria-label="Speak to FitPlan Coach" title="Tap to speak">${SVG.mic}</button>
        <input type="text" class="input vp-text-input" id="vp-text-input" placeholder="Ask about workouts, pain-safe plans, calories, fasting..." autocomplete="off" />
        <button type="submit" class="btn btn-primary btn-sm vp-send-btn" aria-label="Send">${SVG.send}<span>Send</span></button>
      </form>
    `;
    document.body.appendChild(panel);

    populateVoicePicker();
    probeLocalNeuralTTS();

    fab.addEventListener("click", () => setOpen(!ui.open));
    panel.querySelector("#vp-close-btn").addEventListener("click", () => setOpen(false));
    panel.querySelector("#vp-voice-btn").addEventListener("click", () => {
      ui.showVoiceBar = !ui.showVoiceBar;
      const bar = panel.querySelector("#vp-voice-bar");
      if (bar) bar.hidden = !ui.showVoiceBar;
      if (ui.showVoiceBar) populateVoicePicker();
    });
    panel.querySelector("#vp-neural-voice-select")?.addEventListener("change", (e) => {
      ui.selectedNeuralVoice = e.target.value;
      try { localStorage.setItem(NEURAL_VOICE_PREF_KEY, ui.selectedNeuralVoice); } catch {}
    });
    panel.querySelector("#vp-voice-select").addEventListener("change", (e) => {
      ui.selectedVoiceName = e.target.value;
      try { localStorage.setItem(VOICE_PREF_KEY, ui.selectedVoiceName); } catch {}
    });
    panel.querySelector("#vp-ai-voice-select")?.addEventListener("change", (e) => {
      ui.selectedAiVoice = e.target.value;
      try { localStorage.setItem(AI_VOICE_PREF_KEY, ui.selectedAiVoice); } catch {}
    });
    panel.querySelector("#vp-voice-test").addEventListener("click", () => {
      speakText("Hello! I am your FitPlan AI Voice Coach. Ask me for a knee-friendly workout, or tell me what you ate today.");
    });
    panel.querySelector("#vp-mute-btn").addEventListener("click", (e) => {
      ui.muted = !ui.muted;
      e.currentTarget.innerHTML = ui.muted ? SVG.volumeOff : SVG.volumeOn;
      e.currentTarget.classList.toggle("is-active", ui.muted);
      if (ui.muted) stopSpeaking();
    });
    panel.querySelector("#vp-expand-btn").addEventListener("click", (e) => {
      ui.expanded = !ui.expanded;
      panel.classList.toggle("is-expanded", ui.expanded);
      e.currentTarget.innerHTML = ui.expanded ? SVG.shrink : SVG.expand;
    });
    panel.querySelector("#vp-clear-btn").addEventListener("click", () => clearChat());
    panel.querySelectorAll("[data-vp-chip]").forEach((btn) => {
      btn.addEventListener("click", () => processCommand(btn.dataset.vpChip, { fromVoice: false }));
    });
    panel.querySelector("#vp-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = panel.querySelector("#vp-text-input");
      const val = inp.value.trim();
      if (!val) return;
      inp.value = "";
      processCommand(val, { fromVoice: false });
    });
    panel.querySelector("#vp-mic-btn").addEventListener("click", toggleListening);

    addMessage(
      "bot",
      "Hello! I'm your FitPlan AI Voice Coach. Tap the microphone or type below to build pain-safe workouts, log meals, water, or steps, check your calories, or adjust your fasting schedule.",
    );
  }

  function clearChat() {
    stopSpeaking();
    stopListening();
    ui.messages = [];
    ui.pendingAction = null;
    const box = document.getElementById("vp-messages");
    if (box) box.innerHTML = "";
    const interim = document.getElementById("vp-interim");
    if (interim) {
      interim.hidden = true;
      interim.textContent = "";
    }
    addMessage(
      "bot",
      "Chat cleared. Ready whenever you want to talk about your workouts, meals, fasting, water, or steps.",
    );
  }

  function setOpen(open) {
    ensureUI();
    ui.open = Boolean(open);
    const panel = document.getElementById("voice-panel");
    const fab = document.getElementById("voice-fab");
    if (panel) panel.hidden = !ui.open;
    if (fab) fab.classList.toggle("is-open", ui.open);
    if (ui.open) {
      populateVoicePicker();
    } else {
      stopListening();
      stopSpeaking();
    }
  }

  function updateOrbState() {
    const orb = document.getElementById("vp-orb");
    const lbl = document.getElementById("vp-state-lbl");
    const stage = document.getElementById("vp-stage");
    const stageText = document.getElementById("vp-stage-text");
    const mic = document.getElementById("vp-mic-btn");
    const fab = document.getElementById("voice-fab");
    const state = ui.listening ? "listening" : ui.speaking ? "speaking" : "idle";
    if (orb) orb.className = `vp-orb is-${state}`;
    if (stage) stage.className = `vp-stage is-${state}`;
    if (mic) {
      mic.classList.toggle("is-listening", ui.listening);
      mic.innerHTML = ui.listening ? SVG.micOff : SVG.mic;
    }
    if (fab) fab.classList.toggle("is-listening", ui.listening);
    if (lbl) {
      lbl.textContent = ui.listening
        ? "Listening — speak clearly"
        : ui.speaking
          ? "Speaking response..."
          : "Ready to listen or type";
    }
    if (stageText) {
      stageText.textContent = ui.listening
        ? "Listening to your voice..."
        : ui.speaking
          ? "Coach is speaking..."
          : "Tap the mic and speak naturally";
    }
  }

  function setThinking(flag) {
    const lbl = document.getElementById("vp-state-lbl");
    const stageText = document.getElementById("vp-stage-text");
    if (lbl) lbl.textContent = flag ? "Thinking..." : "Ready to listen or type";
    if (stageText) stageText.textContent = flag ? "Preparing your answer..." : "Tap the mic and speak naturally";
  }

  function toggleListening() {
    if (ui.listening) return stopListening();
    if (!SpeechRec) {
      return reply("Voice recognition isn't supported in this browser. Type your fitness command below instead.", { tone: "warn", silent: true });
    }
    stopSpeaking();
    try {
      const rec = new SpeechRec();
      rec.lang = "en-IN";
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      ui.recognition = rec;
      const interimEl = document.getElementById("vp-interim");

      rec.onstart = () => {
        ui.listening = true;
        updateOrbState();
        if (interimEl) {
          interimEl.hidden = false;
          interimEl.textContent = "Listening...";
        }
      };
      rec.onresult = (evt) => {
        let interim = "";
        let finalTxt = "";
        for (let i = evt.resultIndex; i < evt.results.length; i++) {
          const res = evt.results[i];
          if (res.isFinal) finalTxt += res[0].transcript;
          else interim += res[0].transcript;
        }
        if (interimEl) interimEl.textContent = interim || finalTxt || "Listening...";
        if (finalTxt.trim()) {
          if (interimEl) interimEl.hidden = true;
          processCommand(finalTxt.trim(), { fromVoice: true });
        }
      };
      rec.onerror = (evt) => {
        ui.listening = false;
        updateOrbState();
        if (interimEl) interimEl.hidden = true;
        if (evt.error !== "aborted" && evt.error !== "no-speech") {
          reply(`Microphone error: ${evt.error}. You can type your fitness question below instead.`, { tone: "warn", silent: true });
        }
      };
      rec.onend = () => {
        ui.listening = false;
        updateOrbState();
        if (interimEl) interimEl.hidden = true;
      };
      rec.start();
    } catch {
      ui.listening = false;
      updateOrbState();
      reply("Could not start the microphone. Allow mic permission or type below.", { tone: "warn", silent: true });
    }
  }

  function stopListening() {
    if (ui.recognition) {
      try { ui.recognition.stop(); } catch {}
      ui.recognition = null;
    }
    ui.listening = false;
    updateOrbState();
  }

  function reply(text, opts = {}) {
    addMessage("bot", text, opts);
    // Speak ONLY when the user talked via microphone (never when typing/clicking chips)
    if (!opts.silent && ui.lastInputFromVoice) speakText(text);
    return { text, pendingAction: ui.pendingAction, opts, spoke: Boolean(!opts.silent && ui.lastInputFromVoice) };
  }

  function addMessage(role, text, opts = {}) {
    const cleanText = stripEmojis(text);
    ui.messages.push({ role, text: cleanText, opts });
    if (ui.messages.length > 50) ui.messages.shift();
    const box = document.getElementById("vp-messages");
    if (!box) return;

    const div = document.createElement("div");
    div.className = `vp-msg vp-msg-${role} ${opts.tone === "warn" ? "vp-msg-warn" : ""}`;
    let extraHtml = "";
    if (opts.workoutCard) {
      const w = opts.workoutCard;
      extraHtml = `
        <div class="vp-workout-card">
          <div class="vp-wc-head">
            <span class="vp-wc-icon">${SVG.dumbbell}</span>
            <strong>${esc(w.name)}</strong>
          </div>
          ${opts.note ? `<p>${esc(opts.note)}</p>` : ""}
          <ul>${w.exercises.map((ex) => `<li>${esc(ex.name)} — ${ex.sets} × ${ex.value}${ex.mode === "time" ? "s" : " reps"}</li>`).join("")}</ul>
          <div class="vp-wc-actions">
            <button type="button" class="btn btn-primary btn-sm" data-vp-start-workout>${SVG.play}<span>Start Workout Now</span></button>
            <button type="button" class="btn btn-ghost btn-xs" data-vp-cancel-workout>Later</button>
          </div>
        </div>
      `;
    }
    if (opts.recipes?.length) {
      extraHtml += `
        <div class="vp-recipe-list">
          ${opts.recipes
            .map(
              (r) => `
            <div class="vp-recipe-row">
              <span><strong>${esc(r.name)}</strong><small>${r.kcal} kcal &bull; ${r.protein}g protein${opts.showMatched && r.matchedIngredients?.length ? ` &bull; Matches: ${esc(r.matchedIngredients.join(", "))}` : ""}</small></span>
              <button type="button" class="btn btn-secondary btn-xs" data-vp-log-recipe="${esc(r.id)}">${SVG.plus}<span>Log</span></button>
            </div>`,
            )
            .join("")}
        </div>
      `;
    }

    const avatar = `<div class="vp-avatar vp-avatar-${role}" aria-hidden="true">${role === "bot" ? SVG.spark : SVG.user}</div>`;
    div.innerHTML = `
      ${role === "bot" ? avatar : ""}
      <div class="vp-bubble-wrap">
        <div class="vp-bubble">${esc(cleanText)}${extraHtml}</div>
        <span class="vp-time">${esc(formatTimestamp())}</span>
      </div>
      ${role === "user" ? avatar : ""}
    `;
    div.querySelector("[data-vp-start-workout]")?.addEventListener("click", () => {
      if (opts.workoutCard) {
        ui.pendingAction = null;
        window.FitPlanVoiceActions?.startCustomWorkout(opts.workoutCard);
        setOpen(false);
      }
    });
    div.querySelector("[data-vp-cancel-workout]")?.addEventListener("click", () => {
      ui.pendingAction = null;
      reply(`Saved "${opts.workoutCard?.name}" in your Workouts tab for later.`);
    });
    div.querySelectorAll("[data-vp-log-recipe]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rec = opts.recipes.find((x) => x.id === btn.dataset.vpLogRecipe);
        if (rec) {
          window.FitPlanVoiceActions?.logRecipe(rec, 1);
          reply(`Logged ${rec.name}, ${rec.kcal} calories, to your Food Diary.`);
        }
      });
    });

    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function init() {
    ensureUI();
  }

  window.FitPlanVoiceAgent = {
    open: () => setOpen(true),
    close: () => setOpen(false),
    clearChat,
    processCommand,
    isOffTopic,
    prepareNaturalSpeech,
    normalizeHinglish,
    speakExternal: (text) => speakText(text),
    isNeuralReady: () => ui.neuralAvailable,
    REFUSAL_MSG,
    _getPending: () => ui.pendingAction,
    _getMessages: () => ui.messages,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
