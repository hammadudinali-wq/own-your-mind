const fs = require("fs");
const envText = fs.readFileSync(".env.local", "utf8");

for (const line of envText.split(/\r?\n/)) {
  const match = line.match(/^\s*(FIREBASE_PROJECT_ID|FIREBASE_CLIENT_EMAIL|FIREBASE_PRIVATE_KEY)\s*=\s*(.*)\s*$/);
  if (match) {
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[match[1]] = value;
  }
}

const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_PRIVATE_KEY) {
  throw new Error("Firebase credentials missing from .env.local");
}

const app = getApps().length ? getApps()[0] : initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
  })
});

const db = getFirestore(app);
const BATCH_ID = "demo-quizzes-20261202";

const frequencyOptions = [
  { id: "rarely", text: "Not often — I am still figuring this out.", score: 0 },
  { id: "sometimes", text: "Sometimes — it depends on the situation.", score: 1 },
  { id: "often", text: "Often — I usually make an effort.", score: 2 },
  { id: "usually", text: "Usually — this is part of my regular approach.", score: 3 }
];

const quizData = [
  {
    title: "What Is Your Stress Response?",
    slug: "what-is-your-stress-response",
    description: "Explore the everyday ways you respond to pressure and discover small habits that may help you handle stressful moments.",
    category: "Wellness",
    questions: [
      "When several tasks arrive at once, how often do you pause and decide what matters first?",
      "When a situation feels overwhelming, how often do you break it into smaller steps?",
      "When plans change unexpectedly, how often do you give yourself time to adjust?",
      "After a demanding day, how often do you make time for a calming activity?"
    ]
  },
  {
    title: "How Do You Handle Anxiety?",
    slug: "how-do-you-handle-anxiety",
    description: "A gentle self-reflection quiz about everyday uncertainty, helpful routines and ways of seeking support. It is not a mental health assessment.",
    category: "Wellness",
    questions: [
      "When you are worried about an upcoming event, how often do you focus on what you can prepare?",
      "When your thoughts feel busy, how often do you take a short break from distractions?",
      "When uncertainty appears, how often do you remind yourself to take things one step at a time?",
      "When a concern feels difficult to manage alone, how often do you talk with someone you trust?"
    ]
  },
  {
    title: "Discover Your Emotional Strengths",
    slug: "discover-your-emotional-strengths",
    description: "Reflect on how you notice emotions, communicate your needs and respond thoughtfully in everyday situations.",
    category: "Personal Growth",
    questions: [
      "When an emotion appears, how often do you take a moment to understand what you are feeling?",
      "When someone shares a different opinion, how often do you listen before responding?",
      "When you make a mistake, how often do you look for a useful lesson?",
      "When a friend needs support, how often do you give them space to explain?"
    ]
  },
  {
    title: "How Well Do You Understand Your Emotions?",
    slug: "understand-your-emotions",
    description: "Explore your everyday emotional awareness and reflect on how you identify and communicate what you feel.",
    category: "Personal Growth",
    questions: [
      "When your mood changes, how often do you try to identify what may have influenced it?",
      "When you feel frustrated, how often do you pause before replying?",
      "When something makes you happy, how often do you notice and appreciate the moment?",
      "When you need help, how often do you try to explain what you are feeling?"
    ]
  },
  {
    title: "What Helps You Feel Calm?",
    slug: "what-helps-you-feel-calm",
    description: "Discover which everyday calming habits you make room for and consider routines that support a balanced day.",
    category: "Self-Care",
    questions: [
      "How often do you make a little quiet time for yourself during a busy day?",
      "How often do you step away from screens when you need a mental break?",
      "How often do you enjoy an activity without rushing to finish it?",
      "How often do you keep a routine that gives your day a comfortable rhythm?"
    ]
  },
  {
    title: "Discover Your Self-Care Style",
    slug: "discover-your-self-care-style",
    description: "Reflect on the practical ways you look after your everyday needs, energy and personal time.",
    category: "Self-Care",
    questions: [
      "How often do you make time for an activity that you genuinely enjoy?",
      "How often do you plan breaks before your schedule becomes too busy?",
      "How often do you protect time for rest when your day is full?",
      "How often do you notice when you need to slow down and adjust your plans?"
    ]
  },
  {
    title: "How Do You Handle Change?",
    slug: "how-do-you-handle-change",
    description: "Explore how you approach new situations, changing plans and opportunities to learn something different.",
    category: "Personal Growth",
    questions: [
      "When a familiar routine changes, how often do you look for a new way forward?",
      "When you face an unfamiliar task, how often do you give yourself a chance to learn?",
      "When a plan does not work, how often do you consider another approach?",
      "When new opportunities appear, how often do you explore them before deciding?"
    ]
  },
  {
    title: "What Is Your Communication Style?",
    slug: "what-is-your-communication-style",
    description: "Reflect on how you share ideas, listen to others and communicate in everyday conversations.",
    category: "Relationships",
    questions: [
      "When explaining an idea, how often do you make time to check that it is understood?",
      "When someone is speaking, how often do you listen without interrupting?",
      "When you disagree, how often do you explain your view respectfully?",
      "When something is unclear, how often do you ask a question instead of assuming?"
    ]
  },
  {
    title: "How Strong Are Your Personal Boundaries?",
    slug: "personal-boundaries-self-reflection",
    description: "A reflection on personal space, time and respectful communication. This quiz is for awareness, not a psychological evaluation.",
    category: "Relationships",
    questions: [
      "When your schedule is full, how often do you communicate that you are unavailable?",
      "When you need personal time, how often do you make room for it?",
      "When something makes you uncomfortable, how often do you express your concern respectfully?",
      "When someone has a different boundary, how often do you respect their choice?"
    ]
  },
  {
    title: "Discover Your Motivation Style",
    slug: "discover-your-motivation-style",
    description: "Explore the habits that help you begin tasks, maintain momentum and make progress toward personal goals.",
    category: "Personal Growth",
    questions: [
      "When you have a big goal, how often do you divide it into manageable tasks?",
      "When progress feels slow, how often do you notice the small steps you have completed?",
      "When you lose focus, how often do you return to your next practical step?",
      "When you complete a task, how often do you take a moment to acknowledge your effort?"
    ]
  },
  {
    title: "How Do You Respond to Challenges?",
    slug: "how-do-you-respond-to-challenges",
    description: "Reflect on your everyday approach to setbacks, problem-solving and learning from difficult situations.",
    category: "Personal Growth",
    questions: [
      "When a task becomes difficult, how often do you try a different strategy?",
      "When you need information, how often do you look for reliable guidance?",
      "When you receive constructive feedback, how often do you consider how it could help?",
      "When a challenge takes longer than expected, how often do you review your progress?"
    ]
  },
  {
    title: "What Helps You Build Confidence?",
    slug: "what-helps-you-build-confidence",
    description: "Explore everyday habits that support self-trust, learning and taking manageable steps toward new experiences.",
    category: "Personal Growth",
    questions: [
      "When learning something new, how often do you focus on improvement rather than perfection?",
      "When you achieve a small goal, how often do you acknowledge your progress?",
      "When you have an idea, how often do you give yourself a chance to express it?",
      "When you make a mistake, how often do you treat it as part of learning?"
    ]
  }
];

function makeResults(topic) {
  return [
    {
      id: "taking-small-steps",
      title: "Taking It One Step at a Time",
      description: `Your answers suggest that building a few small, manageable habits around ${topic.toLowerCase()} may be a useful place to begin. Give yourself time and choose one practical step.`,
      minScore: 0,
      maxScore: 4
    },
    {
      id: "building-awareness",
      title: "Building Your Awareness",
      description: `You show a developing approach to ${topic.toLowerCase()}. Keep noticing what works in different situations and practise the habits that feel helpful.`,
      minScore: 5,
      maxScore: 8
    },
    {
      id: "thoughtful-habits",
      title: "A Thoughtful Everyday Approach",
      description: `Your answers show that you often make an effort with ${topic.toLowerCase()}. Continue adapting your habits to your needs and remember that flexibility matters too.`,
      minScore: 9,
      maxScore: 12
    }
  ];
}

async function main() {
  console.log("\n========== PUBLISHING 12 QUIZZES ==========\n");

  const collection = db.collection("quizzes");
  let published = 0;
  let skipped = 0;

  for (const item of quizData) {
    const existing = await collection.where("slug", "==", item.slug).limit(1).get();

    if (!existing.empty) {
      console.log("SKIPPED (already exists): " + item.title);
      skipped++;
      continue;
    }

    const questions = item.questions.map((prompt, index) => ({
      id: `question-${index + 1}`,
      prompt,
      options: frequencyOptions.map(option => ({ ...option }))
    }));

    const quiz = {
      title: item.title,
      slug: item.slug,
      description: item.description,
      category: item.category,
      status: "published",
      estimatedMinutes: 3,
      questions,
      results: makeResults(item.title.replace(/^What Is Your |^How Do You |^Discover Your /i, "")),
      batchId: BATCH_ID,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    };

    await collection.add(quiz);
    console.log("PUBLISHED: " + item.title);
    published++;
  }

  console.log("\n========== FIRESTORE VERIFICATION ==========");

  const snapshot = await collection.where("batchId", "==", BATCH_ID).get();
  let valid = 0;

  for (const doc of snapshot.docs) {
    const data = doc.data();
    const good =
      data.status === "published" &&
      Array.isArray(data.questions) &&
      data.questions.length === 4 &&
      Array.isArray(data.results) &&
      data.results.length === 3 &&
      data.questions.every(q => Array.isArray(q.options) && q.options.length === 4);

    if (good) valid++;
    console.log(`${good ? "VERIFIED" : "CHECK FAILED"}: ${data.title || doc.id}`);
  }

  console.log("\n========== FINAL RESULT ==========");
  console.log("Newly published: " + published);
  console.log("Already existed: " + skipped);
  console.log("Verified this batch: " + valid + " / " + published);

  if (valid !== published) {
    throw new Error("Some newly published quizzes did not pass verification.");
  }

  console.log("\nSUCCESS: All newly published quizzes passed verification.");
}

main().then(() => process.exit(0)).catch(error => {
  console.error("\nQUIZ PUBLISH FAILED:");
  console.error(error);
  process.exit(1);
});
