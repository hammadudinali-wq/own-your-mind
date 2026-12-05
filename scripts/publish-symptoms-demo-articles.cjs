const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

const batchId = "demo-symptoms-20261202";

const articles = [
  ["Understanding Common Symptoms: A Helpful Introduction", "An introduction to understanding symptoms, noticing changes, and knowing when to seek reliable guidance."],
  ["Physical Symptoms and Emotional Wellbeing", "How emotional experiences and physical wellbeing can influence one another, without assuming that every symptom has the same cause."],
  ["Understanding Changes in Sleep", "An educational guide to common sleep changes and how to discuss ongoing concerns with a qualified professional."],
  ["Why Energy Levels Can Change", "Everyday factors that may affect energy levels and why persistent changes deserve appropriate attention."],
  ["Understanding Changes in Appetite", "A balanced overview of appetite changes, possible everyday influences, and when professional guidance may help."],
  ["Recognising Stress-Related Changes", "How stress can affect daily experiences and why symptoms should not automatically be attributed to stress."],
  ["Understanding Headaches and Everyday Triggers", "General information about headaches, common triggers, and reasons to seek medical assessment."],
  ["When Concentration Feels Difficult", "An introduction to factors that may affect focus and concentration, and practical ways to discuss concerns."],
  ["Understanding Mood Changes", "A non-judgmental overview of mood changes and the importance of looking at context, duration, and impact."],
  ["Why Symptoms Can Differ From Person to Person", "Why people can have different experiences and why comparing symptoms is not a reliable way to diagnose a condition."],
  ["Keeping a Helpful Symptom Journal", "How simple notes about timing, patterns, and daily context can support a conversation with a healthcare professional."],
  ["When to Seek Professional Guidance", "How to decide when a new, persistent, worsening, or concerning symptom deserves professional attention."]
];

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function makeContent(title, excerpt) {
  const paragraphs = [
    "This article is part of the OWN YOUR MIND educational demo collection. It is general information, not a diagnosis or a substitute for professional healthcare advice.",
    excerpt,
    "Symptoms can have many possible explanations. The same experience may affect different people in different ways, and a single symptom does not confirm a particular condition.",
    "It can be useful to notice when a change began, how often it happens, whether anything seems to affect it, and how it influences everyday activities. Keep notes factual and avoid trying to diagnose yourself.",
    "If a symptom is persistent, worsening, unusual, or concerning, speak with a qualified healthcare professional. Seek urgent local medical help for a severe or sudden health concern.",
    "Be patient and compassionate with yourself. Reliable information and an appropriate professional assessment are more helpful than assumptions or comparisons."
  ];

  return {
    type: "doc",
    content: [
      { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: title }] },
      ...paragraphs.map((p) => ({
        type: "paragraph",
        content: [{ type: "text", text: p }]
      })),
      { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "A helpful reminder" }] },
      {
        type: "paragraph",
        content: [{ type: "text", text: "This demo article is for general awareness only. A qualified healthcare professional is the right person to assess individual symptoms and recommend care." }]
      }
    ]
  };
}

async function main() {
  if (!process.env.FIREBASE_PROJECT_ID ||
      !process.env.FIREBASE_CLIENT_EMAIL ||
      !process.env.FIREBASE_PRIVATE_KEY) {
    throw new Error("Firebase credentials missing. Check .env.local.");
  }

  if (!getApps().length) {
    initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
      })
    });
  }

  const db = getFirestore();
  const now = FieldValue.serverTimestamp();

  let categoryId = "";
  const categorySnap = await db.collection("categories")
    .where("slug", "==", "symptoms")
    .limit(1)
    .get();

  if (!categorySnap.empty) {
    categoryId = categorySnap.docs[0].id;
  }

  console.log("Category: Symptoms");
  console.log("Category document:", categoryId || "Not found; using Symptoms category text");
  console.log("Batch:", batchId);
  console.log("----------------------------------------");

  let published = 0;
  let failed = 0;

  for (const [title, excerpt] of articles) {
    const slug = slugify(title);

    try {
      const existing = await db.collection("posts")
        .where("slug", "==", slug)
        .limit(1)
        .get();

      if (!existing.empty) {
        console.log("SKIPPED (slug already exists):", title);
        continue;
      }

      const ref = db.collection("posts").doc();

      await ref.set({
        title,
        slug,
        excerpt,
        content: makeContent(title, excerpt),
        author: "OWN YOUR MIND Editorial Team",
        category: "Symptoms",
        categoryName: "Symptoms",
        categorySlug: "symptoms",
        categoryId,
        featuredImage: null,
        tags: ["Symptoms", "Health Awareness", "DEMO", batchId],
        seoTitle: title.slice(0, 70),
        seoDescription: excerpt.slice(0, 160),
        status: "published",
        isDemoArticle: true,
        demoBatchId: batchId,
        createdAt: now,
        updatedAt: now,
        publishedAt: now
      });

      published++;
      console.log("PUBLISHED:", title, "| ID:", ref.id);
    } catch (error) {
      failed++;
      console.log("FAILED:", title, "|", error.message);
    }
  }

  console.log("----------------------------------------");
  console.log("PUBLISHED:", published);
  console.log("FAILED:", failed);
  console.log("BATCH ID:", batchId);
  console.log("Only documents marked with this batch ID are demo articles.");
}

main().catch((error) => {
  console.error("SCRIPT ERROR:", error);
  process.exitCode = 1;
});

