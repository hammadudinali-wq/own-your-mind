const fs = require("fs");
const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

const BATCH_ID = "oym-demo-content-20261202";

const envText = fs.readFileSync(".env.local", "utf8");
for (const line of envText.split(/\r?\n/)) {
  const m = line.match(/^\s*(FIREBASE_PROJECT_ID|FIREBASE_CLIENT_EMAIL|FIREBASE_PRIVATE_KEY)\s*=\s*(.*)\s*$/);
  if (m) {
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    process.env[m[1]] = v;
  }
}

if (!process.env.FIREBASE_PROJECT_ID ||
    !process.env.FIREBASE_CLIENT_EMAIL ||
    !process.env.FIREBASE_PRIVATE_KEY) {
  throw new Error("Firebase Admin credentials .env.local mein missing hain.");
}

const app = getApps().length ? getApps()[0] : initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
  })
});

const db = getFirestore(app);

const covers = [
  "https://res.cloudinary.com/upmd8ysx/image/upload/v1796154609/u8sxrqmrjwwap5uiadec.png",
  "https://res.cloudinary.com/upmd8ysx/image/upload/v1795274124/bmx3yt1dsxxj4zjlcqfc.jpg",
  "https://res.cloudinary.com/upmd8ysx/image/upload/v1795531086/z0xiqks7kjerjhrx258c.jpg",
  "https://res.cloudinary.com/upmd8ysx/image/upload/v1795171116/yqmotvovqwdh0mvoqkon.jpg",
  "https://res.cloudinary.com/upmd8ysx/image/upload/v1795170578/eooxkkonuu9rjd6qf0ih.png",
  "https://res.cloudinary.com/upmd8ysx/image/upload/v1796115452/lwooir6hrdkxbwxs8sho.png",
  "https://res.cloudinary.com/upmd8ysx/image/upload/v1795701297/jjbr3v5v0hlnnaxwid3t.jpg",
  "https://res.cloudinary.com/upmd8ysx/image/upload/v1795430944/own-your-mind/podcasts/tickxkhxj13hylebpqns.jpg"
];

const podcastTopics = [
  ["Building Self-Confidence", "A gentle introduction to building confidence through small everyday actions.", "Personal Growth"],
  ["Understanding Your Emotions", "Learn why emotional awareness can help you understand everyday experiences.", "Mental Wellness"],
  ["Creating Healthy Daily Habits", "Explore simple routines that can make daily life feel more organised.", "Healthy Habits"],
  ["Finding Balance With Technology", "A practical conversation about creating a healthier relationship with screens.", "Digital Wellness"],
  ["The Power of Positive Self-Talk", "Discover how supportive inner conversations can encourage personal growth.", "Personal Growth"],
  ["Handling Everyday Stress", "Explore general, healthy ways to approach common daily pressures.", "Stress Management"],
  ["Learning to Set Healthy Boundaries", "An introduction to communicating personal limits respectfully.", "Relationships"],
  ["Small Steps Toward Big Goals", "See how manageable steps can help make long-term goals easier to approach.", "Motivation"],
  ["Building Better Sleep Routines", "Explore everyday habits that can support a more consistent sleep schedule.", "Healthy Habits"],
  ["The Value of Gratitude", "A gentle discussion about noticing positive moments in ordinary daily life.", "Mindfulness"]
];

const webinarTopics = [
  ["Emotional Awareness for Everyday Life", "A demo session introducing emotional awareness and reflection.", "Mental Wellness"],
  ["Building Confidence Step by Step", "A demo session about confidence, learning and personal development.", "Personal Growth"],
  ["Healthy Digital Habits", "A demo session about balanced and mindful technology use.", "Digital Wellness"],
  ["Simple Stress Management Skills", "A general educational session about handling everyday pressure.", "Stress Management"],
  ["Creating a Positive Daily Routine", "A demo session exploring practical and realistic daily routines.", "Healthy Habits"],
  ["Communication and Healthy Boundaries", "An introductory session about respectful communication and boundaries.", "Relationships"],
  ["Goal Setting That Feels Manageable", "A demo session about breaking goals into smaller steps.", "Motivation"],
  ["Understanding the Importance of Rest", "A general educational session about rest and balanced routines.", "Healthy Habits"],
  ["Mindfulness in Everyday Moments", "An introductory session about paying attention to ordinary daily experiences.", "Mindfulness"],
  ["Personal Growth Through Small Changes", "A demo session about learning and making gradual positive changes.", "Personal Growth"]
];

function slugify(value) {
  return value.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function main() {
  const podcastRef = db.collection("podcasts");
  const webinarRef = db.collection("webinars");

  const existingPodcastBatch = await podcastRef.where("demoBatch", "==", BATCH_ID).get();
  const existingWebinarBatch = await webinarRef.where("demoBatch", "==", BATCH_ID).get();

  if (!existingPodcastBatch.empty || !existingWebinarBatch.empty) {
    throw new Error(
      `Is demo batch ke records pehle se maujood hain. Podcasts: ${existingPodcastBatch.size}, Webinars: ${existingWebinarBatch.size}. Duplicate creation rok di gayi.`
    );
  }

  const [allPodcasts, allWebinars] = await Promise.all([
    podcastRef.get(),
    webinarRef.get()
  ]);

  const podcastSlugs = new Set(allPodcasts.docs.map(d => d.data().slug).filter(Boolean));
  const webinarSlugs = new Set(allWebinars.docs.map(d => d.data().slug).filter(Boolean));

  const batch = db.batch();
  const today = new Date("2026-12-02T12:00:00Z");

  podcastTopics.forEach((topic, i) => {
    const [name, description, category] = topic;
    const title = `[DEMO] ${name}`;
    const baseSlug = `demo-${slugify(name)}-20261202`;
    let slug = baseSlug;
    let suffix = 2;
    while (podcastSlugs.has(slug)) slug = `${baseSlug}-${suffix++}`;
    podcastSlugs.add(slug);

    const releaseDate = new Date(today);
    releaseDate.setUTCDate(releaseDate.getUTCDate() - (i + 1));

    const ref = podcastRef.doc();
    batch.set(ref, {
      title,
      slug,
      episodeNumber: 1001 + i,
      category,
      releaseDate: releaseDate.toISOString().slice(0, 10),
      description: `${description} This is clearly labelled demonstration content, not a real recorded episode.`,
      coverImageUrl: covers[i % covers.length],
      audioType: "external",
      audioUrl: "https://youtu.be/s2EYIDY8wSM",
      audioFileName: "",
      audioFileSize: 0,
      status: "published",
      demoBatch: BATCH_ID,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });
  });

  webinarTopics.forEach((topic, i) => {
    const [name, description, category] = topic;
    const title = `[DEMO] ${name}`;
    const baseSlug = `demo-${slugify(name)}-20261202`;
    let slug = baseSlug;
    let suffix = 2;
    while (webinarSlugs.has(slug)) slug = `${baseSlug}-${suffix++}`;
    webinarSlugs.add(slug);

    const webinarDate = new Date(today);
    webinarDate.setUTCDate(webinarDate.getUTCDate() - (i + 1));

    const ref = webinarRef.doc();
    batch.set(ref, {
      title,
      slug,
      description: `${description} This is demonstration content. The event link is a placeholder and does not lead to a real webinar.`,
      speaker: "OWN YOUR MIND Demo Team",
      category,
      status: "published",
      coverImageUrl: covers[(i + 2) % covers.length],
      platform: "recording",
      eventUrl: "https://example.com/",
      webinarDate: webinarDate.toISOString().slice(0, 10),
      demoBatch: BATCH_ID,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });
  });

  await batch.commit();

  const [createdPodcasts, createdWebinars] = await Promise.all([
    podcastRef.where("demoBatch", "==", BATCH_ID).get(),
    webinarRef.where("demoBatch", "==", BATCH_ID).get()
  ]);

  console.log("\n========== PUBLISHING RESULT ==========");
  console.log("Demo batch:", BATCH_ID);
  console.log("Podcasts published:", createdPodcasts.size);
  console.log("Webinars published:", createdWebinars.size);
  console.log("Total demo records:", createdPodcasts.size + createdWebinars.size);

  if (createdPodcasts.size !== 10 || createdWebinars.size !== 10) {
    throw new Error("Verification count expected 10 podcasts and 10 webinars.");
  }

  console.log("\nSUCCESS: 20 demo records Firestore mein publish ho gaye.");
  console.log("Existing records ko modify ya delete nahi kiya gaya.");
  process.exit(0);
}

main().catch(error => {
  console.error("\nPUBLISHING FAILED:", error.message || error);
  process.exit(1);
});
