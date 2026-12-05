const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

if (!projectId || !clientEmail || !privateKey) {
  throw new Error("Firebase Admin credentials missing in .env.local");
}

const app = getApps().length ? getApps()[0] : initializeApp({
  credential: cert({ projectId, clientEmail, privateKey })
});

const db = getFirestore(app);
const BATCH_ID = "demo-anxiety-20261202";

const articles = [
  {
    title: "Understanding Anxiety: A Beginner's Guide",
    excerpt: "DEMO ARTICLE — An introductory look at anxiety, common experiences, and ways to understand emotional wellbeing.",
    sections: [
      ["What Is Anxiety?", "Anxiety is a word people often use when describing worry, nervousness, or uncertainty. These feelings can arise during everyday situations such as exams, important conversations, or periods of change.", "People experience emotions differently. This sample article introduces the topic without attempting to diagnose anyone."],
      ["Everyday Experiences", "Some people describe feeling distracted, restless, or concerned about what might happen next. Others notice that uncertainty makes ordinary tasks feel more demanding.", "Recognising and naming an emotion can be a useful starting point for reflecting on personal experiences."],
      ["A Supportive Perspective", "Taking breaks, keeping a manageable routine, and talking with someone trustworthy may support general wellbeing.", "Persistent or overwhelming concerns deserve attention from a qualified healthcare professional."]
    ]
  },
  {
    title: "Everyday Stress and Anxiety: Knowing the Difference",
    excerpt: "DEMO ARTICLE — A simple educational comparison of everyday stress and feelings commonly described as anxiety.",
    sections: [
      ["Understanding Stress", "Stress is often connected to a particular demand or situation, such as a deadline, a busy schedule, or a difficult decision.", "Once a situation changes, some people find that their stress becomes easier to manage."],
      ["Understanding Anxiety", "Anxiety can involve worry about events that have not happened yet. It may appear even when there is no single obvious cause.", "Stress and anxiety can overlap, and personal experiences are not always easy to separate."],
      ["When Support Can Help", "Reflecting on patterns and discussing concerns with a trusted person can help someone decide what support they need.", "A healthcare professional can help assess ongoing symptoms and discuss appropriate options."]
    ]
  },
  {
    title: "How to Create a Calmer Daily Routine",
    excerpt: "DEMO ARTICLE — Practical ideas for building a realistic routine that leaves room for rest and flexibility.",
    sections: [
      ["Start With Small Steps", "A daily routine does not need to be complicated. Choosing a regular time to wake up, eat, study, or relax can provide a helpful sense of structure.", "Begin with one manageable habit rather than trying to change everything at once."],
      ["Make Space for Breaks", "Short breaks between tasks can make a busy day feel more manageable. A little time away from screens may also help create variety.", "Rest is a normal part of a balanced routine, not a reward that must be earned."],
      ["Keep Your Routine Flexible", "Unexpected events are part of life. A useful routine should be adjustable when plans change.", "Notice what works for you and make gradual changes instead of expecting perfection."]
    ]
  },
  {
    title: "Understanding Overthinking and Uncertainty",
    excerpt: "DEMO ARTICLE — An educational introduction to repetitive thoughts and the difficulty of dealing with uncertainty.",
    sections: [
      ["What Overthinking Can Feel Like", "Overthinking is commonly used to describe repeatedly reviewing a situation, decision, or possible outcome.", "It can become tiring when the same questions return without producing a useful next step."],
      ["Notice the Pattern", "Writing down a concern may help separate what is known from what is being imagined or predicted.", "This is a reflection exercise, not a test or a way to diagnose a condition."],
      ["Choose One Practical Step", "When a decision is difficult, identifying one small action can make the situation feel less vague.", "Some concerns are outside personal control, and it is reasonable to seek support when they become difficult to manage."]
    ]
  },
  {
    title: "Building Healthy Habits During Difficult Days",
    excerpt: "DEMO ARTICLE — Gentle ideas for maintaining everyday habits when life feels demanding.",
    sections: [
      ["Keep Expectations Realistic", "Difficult days can affect concentration, energy, and motivation. It is okay to adjust expectations when circumstances are challenging.", "A smaller version of a task can sometimes be a useful alternative to abandoning a routine completely."],
      ["Focus on Everyday Needs", "Regular meals, sufficient rest, hydration, and appropriate movement are common parts of general wellbeing.", "Individual needs differ, so avoid treating one routine as suitable for everyone."],
      ["Ask for Help When Needed", "Support from friends, family, teachers, or professionals can make difficult periods less isolating.", "Reaching out is a reasonable choice, even when you cannot explain exactly how you feel."]
    ]
  },
  {
    title: "The Connection Between Sleep and Emotional Wellbeing",
    excerpt: "DEMO ARTICLE — General educational information about sleep routines and emotional wellbeing.",
    sections: [
      ["Why Sleep Matters", "Sleep is an important part of everyday health. Rest can influence attention, mood, and the ability to handle daily responsibilities.", "People have different sleep needs, and occasional disrupted nights are a common experience."],
      ["Creating a Bedtime Routine", "A consistent wind-down routine may help make bedtime more predictable. Some people prefer reading, quiet music, or putting away screens.", "A comfortable sleep environment and a regular schedule can be useful starting points."],
      ["When Sleep Problems Continue", "Ongoing sleep difficulties can have many possible causes.", "If sleep concerns persist or affect daily life, a healthcare professional can help explore them."]
    ]
  },
  {
    title: "Talking About Anxiety: Why Support Matters",
    excerpt: "DEMO ARTICLE — Encouraging open, respectful conversations about emotional wellbeing and support.",
    sections: [
      ["Finding the Right Person", "A trusted friend, relative, teacher, or counsellor may provide a comfortable starting point for a conversation.", "You can choose how much you want to share and when you feel ready."],
      ["Putting Feelings Into Words", "Simple phrases such as 'I have been feeling overwhelmed' can communicate a concern without needing a perfect explanation.", "It is okay to take time when discussing something personal."],
      ["Professional Support", "Qualified professionals can listen, assess concerns, and explain available support options.", "Seeking professional guidance does not mean someone has failed to manage their feelings."]
    ]
  },
  {
    title: "Mindfulness and Present-Moment Awareness",
    excerpt: "DEMO ARTICLE — An introduction to mindfulness as a general reflection and awareness practice.",
    sections: [
      ["What Mindfulness Means", "Mindfulness generally refers to paying attention to present experiences with openness and without rushing to judge them.", "People explore it in different ways, and it does not need to involve a particular belief or routine."],
      ["A Simple Awareness Exercise", "You might pause and notice the sounds around you, the objects in the room, or the feeling of your feet resting on the floor.", "The purpose is simply to notice the present moment, not to force thoughts or feelings to disappear."],
      ["Keep Expectations Gentle", "Some people enjoy mindfulness practices, while others prefer different approaches to relaxation.", "It is one possible wellbeing practice, not a replacement for professional care."]
    ]
  },
  {
    title: "Managing Busy Schedules Without Feeling Overwhelmed",
    excerpt: "DEMO ARTICLE — Planning ideas for busy days, competing priorities, and realistic expectations.",
    sections: [
      ["Identify Your Priorities", "A long task list can make everything seem equally urgent. Identifying the most important responsibilities can help bring clarity.", "Consider which tasks have genuine deadlines and which can wait."],
      ["Break Work Into Sections", "Large responsibilities may feel easier to approach when divided into smaller steps.", "Completing one step at a time can make progress easier to recognise."],
      ["Leave Room for Rest", "A schedule should include breaks, meals, and time away from responsibilities.", "If your workload remains unmanageable, consider discussing adjustments with someone who can help."]
    ]
  },
  {
    title: "Self-Compassion During Uncertain Times",
    excerpt: "DEMO ARTICLE — Exploring kindness toward yourself when plans change or outcomes feel uncertain.",
    sections: [
      ["Understanding Self-Compassion", "Self-compassion means responding to personal difficulties with the same basic kindness and understanding you might offer another person.", "It does not mean ignoring responsibilities or pretending that everything is easy."],
      ["Changing Harsh Self-Talk", "Notice whether your inner language is more critical than the way you would speak to someone you care about.", "Trying a more balanced statement can create room for a fairer perspective."],
      ["Accepting Imperfection", "Plans sometimes change, and mistakes are part of learning.", "A difficult moment does not define a person's entire story."]
    ]
  },
  {
    title: "Understanding Common Anxiety Triggers",
    excerpt: "DEMO ARTICLE — An educational overview of situations and experiences that some people find stressful.",
    sections: [
      ["What Is a Trigger?", "People sometimes use the word trigger to describe a situation, thought, or experience that brings up a strong emotional response.", "Triggers differ between individuals and can change over time."],
      ["Recognising Personal Patterns", "Keeping a private journal of situations and feelings may help someone notice recurring patterns.", "Avoid assuming that the same experience will affect everyone in the same way."],
      ["Responding With Support", "Understanding a pattern may help someone decide whether a conversation, adjustment, or professional support would be useful.", "A qualified professional can help when emotional responses are persistent or disruptive."]
    ]
  },
  {
    title: "Creating a Supportive Environment at Home",
    excerpt: "DEMO ARTICLE — Small ways families and housemates can encourage respectful communication and wellbeing.",
    sections: [
      ["Make Conversations Welcoming", "Listening without immediately judging or interrupting can make it easier for people to share concerns.", "Not every conversation needs an instant solution."],
      ["Respect Personal Space", "People may need different amounts of quiet time, privacy, and social interaction.", "Respectful boundaries can help everyone feel heard."],
      ["Know When More Help Is Needed", "Supportive relationships matter, but friends and family are not substitutes for qualified healthcare professionals.", "When concerns are serious or ongoing, help from an appropriate professional may be important."]
    ]
  }
];

function slugify(value) {
  return value.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function makeContent(article) {
  const content = [
    { type: "paragraph", content: [{ type: "text", text: "DEMO ARTICLE — This sample content is published for website testing and educational layout purposes. It is not a diagnosis or a substitute for professional healthcare advice." }] }
  ];

  for (const [heading, first, second] of article.sections) {
    content.push({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: heading }] });
    content.push({ type: "paragraph", content: [{ type: "text", text: first }] });
    content.push({ type: "paragraph", content: [{ type: "text", text: second }] });
  }

  return { type: "doc", content };
}

async function main() {
  const categorySnapshot = await db.collection("categories")
    .where("slug", "==", "anxiety").limit(1).get();

  let categoryId = "";
  let categoryName = "Anxiety";
  let categorySlug = "anxiety";

  if (!categorySnapshot.empty) {
    const categoryDoc = categorySnapshot.docs[0];
    const categoryData = categoryDoc.data();
    if (categoryData.status === "hidden" || categoryData.isActive === false) {
      throw new Error("Anxiety category exists but is inactive. No posts created.");
    }
    categoryId = categoryDoc.id;
    categoryName = categoryData.name || categoryData.title || "Anxiety";
    categorySlug = categoryData.slug || "anxiety";
  }

  const now = Timestamp.now();
  const created = [];

  for (const article of articles) {
    let slug = slugify(article.title);
    const existing = await db.collection("posts").where("slug", "==", slug).limit(1).get();

    if (!existing.empty) {
      slug = `${slug}-demo-20261202`;
      const secondCheck = await db.collection("posts").where("slug", "==", slug).limit(1).get();
      if (!secondCheck.empty) {
        console.log(`SKIPPED (slug already exists): ${article.title}`);
        continue;
      }
    }

    const data = {
      title: article.title,
      slug,
      excerpt: article.excerpt,
      content: makeContent(article),
      categoryId,
      category: categoryName,
      categorySlug,
      author: {
        id: "own-your-mind-demo-team",
        name: "OWN YOUR MIND Editorial Team",
        email: "",
        slug: "own-your-mind-editorial-team",
        bio: "Demo editorial content created for website testing.",
        image: ""
      },
      authorId: "own-your-mind-demo-team",
      featuredImage: null,
      tags: ["Anxiety", "Mental Wellbeing", "DEMO", "demo-anxiety-20261202"],
      seoTitle: `${article.title} | OWN YOUR MIND`,
      seoDescription: article.excerpt.slice(0, 300),
      status: "published",
      isDemoArticle: true,
      demoBatchId: BATCH_ID,
      createdAt: now,
      updatedAt: now,
      publishedAt: now
    };

    const ref = await db.collection("posts").add(data);
    created.push({ id: ref.id, title: article.title, slug });
    console.log(`PUBLISHED: ${article.title}`);
  }

  console.log("\n========== PUBLISH RESULT ==========");
  console.log(`Published: ${created.length} / ${articles.length}`);
  console.log(`Batch ID: ${BATCH_ID}`);
  console.log("Save this batch ID to identify these demo posts for later deletion.");
  console.log(JSON.stringify(created, null, 2));
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error("PUBLISH FAILED:", error);
    process.exit(1);
  });
