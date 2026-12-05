const fs = require("fs");
const crypto = require("crypto");
const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

const envText = fs.readFileSync(".env.local", "utf8");
for (const line of envText.split(/\r?\n/)) {
  const match = line.match(/^\s*(FIREBASE_PROJECT_ID|FIREBASE_CLIENT_EMAIL|FIREBASE_PRIVATE_KEY)\s*=\s*(.*)\s*$/);
  if (match) {
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[match[1]] = value;
  }
}

if (!process.env.FIREBASE_PROJECT_ID ||
    !process.env.FIREBASE_CLIENT_EMAIL ||
    !process.env.FIREBASE_PRIVATE_KEY) {
  throw new Error("Firebase credentials missing in .env.local");
}

const app = getApps().length ? getApps()[0] : initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
  })
});

const db = getFirestore(app);
const collection = db.collection("personalStories");
const batchId = "fictional-personal-stories-20261202";

const stories = [
  {
    title: "Learning to Take Life One Day at a Time",
    content: `This is a fictional demonstration story created for OWN YOUR MIND. For a long time, the person in this story believed that every problem needed an immediate solution. A busy schedule and constant expectations made ordinary days feel overwhelming. Eventually, they began dividing large responsibilities into smaller, manageable steps. They started writing down the most important task for each day and allowed themselves to pause between activities. Some days were still difficult, but the pressure to solve everything at once slowly became easier to manage. The biggest lesson was that progress does not always happen in dramatic moments. Sometimes it means taking one thoughtful step, asking for help when needed, and accepting that tomorrow is another opportunity to continue.`
  },
  {
    title: "Finding Confidence After a Setback",
    content: `This is a fictional demonstration story created for OWN YOUR MIND. The person in this story once treated every mistake as proof that they were not capable enough. After an important disappointment, they wanted to give up on a goal they had worked towards for months. With time, they began looking at the experience differently. They wrote down what went well, what could be improved, and what support might help next time. Instead of comparing their progress with everyone else's, they focused on learning one new skill at a time. Confidence did not appear overnight. It grew through small promises kept to themselves. They learned that a setback can be part of a learning process rather than a final judgement of someone's ability.`
  },
  {
    title: "The Importance of Saying No",
    content: `This is a fictional demonstration story created for OWN YOUR MIND. In this story, a person regularly agreed to requests even when their schedule was already full. They worried that saying no would disappoint friends and family. Over time, they noticed that constantly agreeing left very little room for rest or personal priorities. They began practising respectful, simple responses such as, "I cannot take that on right now." They also learned that a boundary does not need a long explanation to be valid. Not everyone understood immediately, but clear communication helped make expectations more realistic. The experience taught them that caring about other people and respecting personal limits can exist together. A healthy boundary can protect time, energy, and important relationships.`
  },
  {
    title: "Making Space for My Own Voice",
    content: `This is a fictional demonstration story created for OWN YOUR MIND. The character in this story often stayed quiet during conversations because they were afraid of being misunderstood. They usually knew what they wanted to say, but waited for the perfect moment that never seemed to arrive. They started with small steps: sharing an opinion with a trusted friend, asking a question in a group, and explaining their preferences calmly. Not every conversation went perfectly, yet each attempt made communication feel a little more familiar. They discovered that speaking honestly does not mean being unkind or having every answer. It means allowing their thoughts to be part of the conversation. Their progress came from practice, patience, and supportive relationships.`
  },
  {
    title: "A Friendship That Made Listening Easier",
    content: `This is a fictional demonstration story created for OWN YOUR MIND. The person in this story used to believe that they had to solve every problem alone. When life became stressful, they withdrew from friends and assumed that nobody would understand. One day, they chose to talk honestly with someone they trusted. The friend did not offer a perfect solution; they simply listened without rushing the conversation. That experience helped the person understand the value of supportive connections. They also learned to ask what kind of support someone needs instead of assuming. Over time, they became more comfortable having honest conversations and offering the same patience to others. The lesson was that meaningful support often begins with listening and making room for another person's experience.`
  },
  {
    title: "Starting Again After a Big Change",
    content: `This is a fictional demonstration story created for OWN YOUR MIND. A major change in routine left the character in this story feeling uncertain about what came next. Familiar places, schedules, and relationships had shifted, and it took time to feel settled. Instead of expecting everything to feel normal immediately, they created a few simple routines: preparing for the next morning, keeping in touch with supportive people, and setting aside time for an activity they enjoyed. They reminded themselves that adjusting to change is a process, not a race. Slowly, unfamiliar days became more predictable. They learned that starting again does not require having a complete plan. It can begin with one small routine and the willingness to adapt along the way.`
  },
  {
    title: "Discovering the Value of Small Achievements",
    content: `This is a fictional demonstration story created for OWN YOUR MIND. The person in this story often ignored small achievements because they were focused only on distant goals. Finishing a difficult task or keeping a useful routine never felt important enough to celebrate. They decided to change that habit by keeping a short record of things they had completed each week. The list included ordinary moments: asking for clarification, finishing a task, taking a needed break, and making time for learning. Looking back helped them recognise steady progress that they had previously overlooked. They learned that meaningful growth is not always visible to other people. Small achievements can build momentum and remind someone that consistent effort deserves acknowledgement.`
  },
  {
    title: "Learning to Ask for Help",
    content: `This is a fictional demonstration story created for OWN YOUR MIND. The character in this story thought that asking for help meant they had failed to handle a situation independently. As responsibilities increased, keeping every concern private became difficult. They eventually spoke with a trusted person and explained what they were finding challenging. The conversation helped them identify practical next steps and understand which tasks could be shared. They also learned that different situations may call for different kinds of support, including guidance from a qualified professional. Asking for help did not remove every challenge, but it made the next step clearer. The experience showed that independence does not mean doing everything alone; it can also mean recognising when support would be useful.`
  },
  {
    title: "Creating a Healthier Relationship with Technology",
    content: `This is a fictional demonstration story created for OWN YOUR MIND. The person in this story noticed that checking notifications had become part of almost every quiet moment. It sometimes interrupted conversations, hobbies, and time set aside for rest. Rather than making unrealistic rules, they chose a few practical changes. They turned off non-essential notifications, kept some activities screen-free, and decided when to check messages instead of responding to every alert immediately. The changes were flexible and adjusted when necessary. They found it easier to give attention to one activity at a time and be more present with people around them. The lesson was not that technology is bad, but that using it intentionally can help create more balanced daily routines.`
  },
  {
    title: "Accepting That Growth Takes Time",
    content: `This is a fictional demonstration story created for OWN YOUR MIND. The character in this story expected personal growth to follow a straight line. Whenever an old worry or difficult day returned, they felt that all their previous effort had been wasted. With encouragement, they began to understand that learning and change can involve both easier and harder days. They focused on noticing patterns, using helpful coping strategies, and being patient with themselves. They stopped treating one difficult moment as a complete picture of their progress. When something felt especially challenging, they considered talking with someone they trusted or seeking qualified support. Their main discovery was that growth is not a competition. It is an ongoing process shaped by practice, reflection, and support.`
  }
];

function slugify(value) {
  return value.toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 75);
}

async function main() {
  let created = 0;
  let skipped = 0;

  console.log("\n========== PUBLISHING 10 PERSONAL STORIES ==========\n");

  for (const story of stories) {
    if (story.title.length < 8 || story.content.length < 100 || story.content.length > 12000) {
      throw new Error(`Invalid story content: ${story.title}`);
    }

    const slug = slugify(story.title);
    const existing = await collection.where("slug", "==", slug).limit(1).get();

    if (!existing.empty) {
      console.log(`SKIPPED (already exists): ${story.title}`);
      skipped++;
      continue;
    }

    const normalizedTitle = story.title.toLowerCase().replace(/\s+/g, " ");
    const demoEmail = `demo-${slug}@ownyourmind.example`;
    const emailHash = crypto.createHash("sha256").update(demoEmail).digest("hex");

    await collection.add({
      title: story.title,
      slug,
      excerpt: story.content.replace(/\s+/g, " ").slice(0, 177) + "...",
      content: story.content,
      authorName: "OWN YOUR MIND Editorial Team",
      authorDisplayName: "Anonymous",
      authorEmail: demoEmail,
      emailHash,
      normalizedTitle,
      isAnonymous: true,
      consentToPublish: true,
      status: "approved",
      demoBatch: batchId,
      isFictionalDemo: true,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      publishedAt: FieldValue.serverTimestamp()
    });

    console.log(`PUBLISHED: ${story.title}`);
    created++;
  }

  const verification = await collection.where("demoBatch", "==", batchId).get();
  const approved = verification.docs.filter(doc => doc.data().status === "approved");

  console.log("\n========== FIRESTORE VERIFICATION ==========");
  console.log(`Newly published: ${created}`);
  console.log(`Already existed: ${skipped}`);
  console.log(`Approved demo stories verified: ${approved.length}/10`);

  for (const doc of approved) {
    console.log(`OK: ${doc.data().title} | /personal-stories/${doc.data().slug}`);
  }

  if (approved.length !== 10) {
    throw new Error(`Verification incomplete: expected 10, found ${approved.length}`);
  }

  console.log("\nSUCCESS: All 10 fictional demo stories are approved in Firestore.");
  process.exitCode = 0;
}

main().catch(error => {
  console.error("\nPERSONAL STORIES PUBLISH FAILED:");
  console.error(error);
  process.exitCode = 1;
});
