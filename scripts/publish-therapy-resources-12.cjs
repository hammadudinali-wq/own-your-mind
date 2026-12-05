const fs = require("fs");
const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

const BATCH_ID = "oym-therapy-resources-12-20261202";

const envText = fs.readFileSync(".env.local", "utf8");
for (const line of envText.split(/\r?\n/)) {
  const m = line.match(/^\s*(FIREBASE_PROJECT_ID|FIREBASE_CLIENT_EMAIL|FIREBASE_PRIVATE_KEY)\s*=\s*(.*)\s*$/);
  if (m) {
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    process.env[m[1]] = v;
  }
}

if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_PRIVATE_KEY) {
  throw new Error("Firebase credentials .env.local mein missing hain.");
}

const app = getApps().length ? getApps()[0] : initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
  })
});

const db = getFirestore(app);

const CATEGORIES = {
  anxiety: { id: "6QWvn1A9NJB5pyytCLtg", name: "Anxiety", slug: "anxiety" },
  therapy: { id: "VEMsR9DyD5cJhiYVrLyA", name: "Therapy", slug: "therapy" },
  treatments: { id: "WTGGjsGpUDXEIn9rO14A", name: "Treatments", slug: "treatments" },
  growth: { id: "gAKK8hgu1Ih6fhOUOcKs", name: "Personal Growth", slug: "personal-growth" }
};

const AUTHOR = {
  id: "own-your-mind-editorial-team",
  name: "OWN YOUR MIND Editorial Team",
  email: "",
  slug: "own-your-mind-editorial-team",
  bio: "Educational content from the OWN YOUR MIND Editorial Team.",
  image: ""
};

const images = [
  "https://res.cloudinary.com/upmd8ysx/image/upload/v1796154609/u8sxrqmrjwwap5uiadec.png",
  "https://res.cloudinary.com/upmd8ysx/image/upload/v1795274124/bmx3yt1dsxxj4zjlcqfc.jpg",
  "https://res.cloudinary.com/upmd8ysx/image/upload/v1795531086/z0xiqks7kjerjhrx258c.jpg",
  "https://res.cloudinary.com/upmd8ysx/image/upload/v1795171116/yqmotvovqwdh0mvoqkon.jpg",
  "https://res.cloudinary.com/upmd8ysx/image/upload/v1795170578/eooxkkonuu9rjd6qf0ih.png",
  "https://res.cloudinary.com/upmd8ysx/image/upload/v1796115452/lwooir6hrdkxbwxs8sho.png",
  "https://res.cloudinary.com/upmd8ysx/image/upload/v1795701297/jjbr3v5v0hlnnaxwid3t.jpg",
  "https://res.cloudinary.com/upmd8ysx/image/upload/v1795430944/own-your-mind/podcasts/tickxkhxj13hylebpqns.jpg"
];

const articles = [
  {
    title: "Understanding Anxiety: A Gentle Guide",
    slug: "understanding-anxiety-a-gentle-guide",
    excerpt: "Understand what anxiety can feel like, why it happens and how supportive everyday habits may help.",
    category: "anxiety", tag: "Teens",
    sections: [
      ["What Is Anxiety?", [
        "Anxiety is a human response to uncertainty, pressure or situations that feel challenging. It can involve thoughts, emotions and physical sensations.",
        "Everyone experiences worry from time to time. The experience differs from person to person, and having anxious feelings does not mean someone has failed."
      ]],
      ["Common Experiences", [
        "Some people notice repeated worrying, difficulty concentrating, restlessness or changes in sleep. Others may feel uncomfortable in particular situations.",
        "These experiences can have different causes. An article cannot determine whether someone has an anxiety condition."
      ]],
      ["Finding Support", [
        "Talking with a trusted adult, school counsellor or qualified healthcare professional can be a helpful first step when worry feels difficult to manage.",
        "Support should be respectful and suited to the person's circumstances. No single strategy works for everyone."
      ]]
    ]
  },
  {
    title: "Managing Everyday Stress in Healthy Ways",
    slug: "managing-everyday-stress-in-healthy-ways",
    excerpt: "Explore realistic ways to recognise everyday stress, organise responsibilities and make room for rest.",
    category: "therapy", tag: "Guide",
    sections: [
      ["Recognising Stress", [
        "Stress can appear when responsibilities, changes or expectations feel demanding. It may affect mood, concentration and energy.",
        "Noticing what is contributing to pressure can make it easier to decide what kind of support or adjustment may help."
      ]],
      ["Small Helpful Steps", [
        "Breaking a large task into smaller parts, taking a short break and speaking with someone supportive may make a busy day feel more manageable.",
        "A simple plan can help clarify what needs attention first. It is also reasonable to ask for help when responsibilities feel overwhelming."
      ]],
      ["Making Space for Recovery", [
        "Rest, enjoyable activities and supportive relationships are important parts of a balanced routine.",
        "If stress continues to interfere with everyday life, consider discussing it with a trusted adult or qualified professional."
      ]]
    ]
  },
  {
    title: "Building Self-Confidence Through Small Steps",
    slug: "building-self-confidence-through-small-steps",
    excerpt: "Learn how practice, self-respect and achievable goals can support confidence over time.",
    category: "growth", tag: "Guide",
    sections: [
      ["What Confidence Means", [
        "Confidence is not the absence of doubt. It can mean being willing to learn, participate and try even when something feels unfamiliar.",
        "People develop confidence in different areas at different times. There is no single timetable for personal growth."
      ]],
      ["Learning Through Practice", [
        "Choosing a manageable goal can create an opportunity to practise a skill. Progress may come through repeated effort, feedback and patience.",
        "It can help to focus on what you are learning rather than expecting every attempt to be perfect."
      ]],
      ["A Supportive Inner Voice", [
        "Try speaking to yourself with the same fairness you would offer a friend. Mistakes are part of learning and do not define a person's worth.",
        "Encouragement from trusted people can also help someone recognise their abilities and next steps."
      ]]
    ]
  },
  {
    title: "Understanding and Naming Your Emotions",
    slug: "understanding-and-naming-your-emotions",
    excerpt: "Discover why recognising emotions can support communication, self-understanding and healthy relationships.",
    category: "therapy", tag: "Counseling",
    sections: [
      ["Emotions Carry Information", [
        "Emotions are part of how people respond to experiences, relationships and changes. They can offer clues about what matters or what may need attention.",
        "There are no emotions that make a person bad. Feelings can be uncomfortable while still being a normal part of human experience."
      ]],
      ["Finding Words for Feelings", [
        "Sometimes it is easier to begin with simple descriptions such as worried, disappointed, excited or uncertain.",
        "Writing a few sentences or talking with a trusted person may help organise thoughts when feelings are difficult to describe."
      ]],
      ["Responding With Care", [
        "A feeling does not have to determine what someone says or does next. Pausing and considering the situation can support thoughtful communication.",
        "If emotions feel persistently overwhelming, a qualified professional can help explore appropriate support."
      ]]
    ]
  },
  {
    title: "Healthy Boundaries: Respecting Your Needs",
    slug: "healthy-boundaries-respecting-your-needs",
    excerpt: "An introduction to personal boundaries, respectful communication and mutual consideration.",
    category: "therapy", tag: "Counseling",
    sections: [
      ["What Are Boundaries?", [
        "Boundaries are ways people communicate their needs, limits and preferences. They can relate to time, privacy, personal space and communication.",
        "Healthy boundaries are not about controlling others. They help people understand how to treat one another respectfully."
      ]],
      ["Communicating Clearly", [
        "Simple and respectful language can make a boundary easier to understand. For example, someone might explain that they need time to finish a task before joining an activity.",
        "It is also important to listen when another person communicates a reasonable boundary."
      ]],
      ["When Support Is Needed", [
        "Some situations make boundaries difficult to communicate, especially when there is a power difference or someone feels unsafe.",
        "A trusted adult, counsellor or appropriate support professional can help someone consider safe and respectful options."
      ]]
    ]
  },
  {
    title: "Understanding Grief and Finding Support",
    slug: "understanding-grief-and-finding-support",
    excerpt: "A compassionate introduction to grief, personal differences and the importance of supportive relationships.",
    category: "therapy", tag: "Grief",
    sections: [
      ["Grief Is Personal", [
        "Grief can follow the loss of someone or something important. People may experience many different emotions, and their responses can change over time.",
        "There is no universal schedule for grief. Comparing one person's experience with another's rarely captures what either person needs."
      ]],
      ["Allowing Different Feelings", [
        "Some people want to talk, while others prefer quiet company or familiar routines. What feels supportive can vary from day to day.",
        "Listening without judgement and avoiding pressure to feel better quickly can help create a supportive environment."
      ]],
      ["Finding Caring Support", [
        "Trusted family members, friends, school counsellors and qualified professionals may offer different kinds of support.",
        "If grief is making everyday responsibilities especially difficult, reaching out to a suitable professional can help identify additional support."
      ]]
    ]
  },
  {
    title: "Overthinking and Mindful Everyday Awareness",
    slug: "overthinking-and-mindful-everyday-awareness",
    excerpt: "Learn about repetitive thinking and gentle ways to reconnect with the present moment.",
    category: "anxiety", tag: "Guide",
    sections: [
      ["When Thoughts Keep Repeating", [
        "Overthinking can involve returning to the same question, replaying a conversation or imagining many possible outcomes.",
        "Thinking carefully can be useful, but repeated thoughts may become tiring when they do not lead to new understanding or a practical next step."
      ]],
      ["Creating a Little Distance", [
        "Some people find it useful to write down a concern and identify what is known, what is uncertain and what can be addressed later.",
        "Paying attention to an ordinary activity, such as reading or listening to a conversation, can also provide a gentle point of focus."
      ]],
      ["Choosing Supportive Next Steps", [
        "Not every question needs an immediate answer. It can be reasonable to pause, ask someone for perspective or return to a concern when there is more information.",
        "If repetitive worries interfere with daily life, a counsellor or qualified professional can help explore them."
      ]]
    ]
  },
  {
    title: "Creating a Healthier Relationship With Technology",
    slug: "creating-a-healthier-relationship-with-technology",
    excerpt: "Explore balanced screen habits, online boundaries and ways to make room for offline activities.",
    category: "growth", tag: "Teens",
    sections: [
      ["Technology Has Benefits and Challenges", [
        "Digital tools can support learning, creativity and connection. At the same time, constant notifications and long periods online can make it harder to focus on other activities.",
        "A healthy relationship with technology is about balance and purpose rather than following one strict rule."
      ]],
      ["Building Intentional Habits", [
        "People may choose to silence non-essential notifications during study time, take breaks between activities or keep devices away during certain conversations.",
        "It can be useful to notice how different online activities affect concentration, mood and time."
      ]],
      ["Keeping Offline Connections", [
        "Time for hobbies, movement, sleep, learning and face-to-face conversations can support a varied daily routine.",
        "Families can discuss technology expectations together and agree on boundaries that are realistic and respectful."
      ]]
    ]
  },
  {
    title: "Healthy Sleep Habits for Everyday Wellbeing",
    slug: "healthy-sleep-habits-for-everyday-wellbeing",
    excerpt: "Understand the role of rest and explore practical habits that may support a consistent sleep routine.",
    category: "anxiety", tag: "Guide",
    sections: [
      ["Why Rest Matters", [
        "Sleep supports learning, attention, memory and everyday wellbeing. Sleep needs vary with age and individual circumstances.",
        "Occasional changes in sleep are common. A difficult night does not mean that a person's routine has failed."
      ]],
      ["Creating a Consistent Routine", [
        "A regular wind-down period may make bedtime feel more predictable. Quiet reading, calming music or preparing for the next day are possible options.",
        "A comfortable environment and a routine that fits daily responsibilities can be useful starting points."
      ]],
      ["When Sleep Difficulties Continue", [
        "Sleep can be affected by many factors, including schedules, stress, health and the environment.",
        "If sleep concerns continue or affect everyday activities, a healthcare professional can help explore possible causes and appropriate support."
      ]]
    ]
  },
  {
    title: "Positive Self-Talk Without Ignoring Difficult Feelings",
    slug: "positive-self-talk-without-ignoring-difficult-feelings",
    excerpt: "Learn how balanced and compassionate self-talk can support resilience without dismissing real challenges.",
    category: "growth", tag: "Guide",
    sections: [
      ["What Is Self-Talk?", [
        "Self-talk is the internal language people use when thinking about themselves and their experiences. It can influence how a situation feels and how someone approaches a challenge.",
        "Everyone has critical thoughts sometimes. The aim is not to force constant positivity, but to develop a fairer and more supportive perspective."
      ]],
      ["Making Thoughts More Balanced", [
        "Instead of treating one mistake as proof of failure, consider what happened and what could be learned from it.",
        "A balanced statement might recognise that something was difficult while also acknowledging that improvement is possible."
      ]],
      ["Practising Self-Respect", [
        "Self-respect includes recognising strengths, accepting that learning takes time and asking for help when needed.",
        "Supportive self-talk can be one useful habit, alongside encouragement and understanding from other people."
      ]]
    ]
  },
  {
    title: "Healthy Relationships and Better Communication",
    slug: "healthy-relationships-and-better-communication",
    excerpt: "Explore trust, listening, mutual respect and communication habits that support healthy connections.",
    category: "therapy", tag: "Counseling",
    sections: [
      ["What Supports a Healthy Relationship?", [
        "Healthy relationships are built through respect, honesty, trust and consideration. People should be able to express thoughts and preferences without being regularly dismissed.",
        "Friendships and family relationships can include disagreements. A disagreement does not automatically mean a relationship is unhealthy."
      ]],
      ["Listening and Speaking Respectfully", [
        "Listening carefully, asking questions and explaining feelings without insults can make conversations more constructive.",
        "It can help to discuss one concern at a time and allow everyone an opportunity to speak."
      ]],
      ["Recognising When Help Is Needed", [
        "Repeated disrespect, pressure or fear in a relationship should not be ignored. People deserve support and respectful treatment.",
        "A trusted adult or qualified professional can help someone think through difficult relationship concerns."
      ]]
    ]
  },
  {
    title: "Personal Growth Through Small, Meaningful Changes",
    slug: "personal-growth-through-small-meaningful-changes",
    excerpt: "Discover how realistic goals, reflection and patience can make personal development more manageable.",
    category: "growth", tag: "Guide",
    sections: [
      ["Growth Is Not a Race", [
        "Personal growth can involve learning a skill, developing a habit, improving communication or understanding yourself better.",
        "Progress is rarely identical for everyone. Changes in circumstances may mean that goals need to be adjusted."
      ]],
      ["Choosing Realistic Goals", [
        "A useful goal is clear enough to understand and flexible enough to fit real life. Breaking a large aim into smaller actions can make it easier to begin.",
        "It can be helpful to focus on actions within your control rather than expecting every outcome to be predictable."
      ]],
      ["Reflecting and Continuing", [
        "Reflection can help identify what worked, what felt difficult and what support might be useful next time.",
        "Personal growth includes rest, mistakes and changing direction. Patience and supportive relationships can make the process more sustainable."
      ]]
    ]
  }
];

function slugify(value) {
  return value.toLowerCase().trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function makeContent(article) {
  const content = [
    {
      type: "paragraph",
      content: [{
        type: "text",
        text: "This educational article is part of the OWN YOUR MIND Therapy Resources collection. It offers general information and is not a diagnosis or a substitute for individual medical or mental health advice."
      }]
    }
  ];

  for (const [heading, paragraphs] of article.sections) {
    content.push({
      type: "heading",
      attrs: { level: 2 },
      content: [{ type: "text", text: heading }]
    });

    for (const paragraph of paragraphs) {
      content.push({
        type: "paragraph",
        content: [{ type: "text", text: paragraph }]
      });
    }
  }

  content.push({
    type: "heading",
    attrs: { level: 2 },
    content: [{ type: "text", text: "A Helpful Reminder" }]
  });

  content.push({
    type: "paragraph",
    content: [{
      type: "text",
      text: "Everyone's circumstances are different. If a concern is persistent, distressing or affecting everyday life, consider speaking with a trusted adult or suitably qualified healthcare or mental health professional."
    }]
  });

  return { type: "doc", content };
}

async function main() {
  const postsRef = db.collection("posts");
  const resourcesRef = db.collection("therapyResources");

  const [existingBatchPosts, existingBatchResources, allPosts, allResources] = await Promise.all([
    postsRef.where("demoBatch", "==", BATCH_ID).get(),
    resourcesRef.where("demoBatch", "==", BATCH_ID).get(),
    postsRef.get(),
    resourcesRef.get()
  ]);

  if (!existingBatchPosts.empty || !existingBatchResources.empty) {
    throw new Error(
      `Batch pehle se maujood hai. Posts: ${existingBatchPosts.size}, Resources: ${existingBatchResources.size}. Duplicate publishing rok di gayi.`
    );
  }

  const existingSlugs = new Set(allPosts.docs.map(d => d.data().slug).filter(Boolean));
  const existingResourcePostIds = new Set(allResources.docs.map(d => d.data().postId).filter(Boolean));

  for (const article of articles) {
    if (!CATEGORIES[article.category]) {
      throw new Error(`Unknown category: ${article.category}`);
    }
    if (existingSlugs.has(article.slug)) {
      throw new Error(`Article slug pehle se use ho raha hai: ${article.slug}`);
    }
    if (existingResourcePostIds.has(article.slug)) {
      throw new Error(`Unexpected duplicate resource reference: ${article.slug}`);
    }
  }

  for (const category of Object.values(CATEGORIES)) {
    const snap = await db.collection("categories").doc(category.id).get();
    if (!snap.exists || snap.data().status === "hidden" || snap.data().isActive === false) {
      throw new Error(`Category missing ya inactive hai: ${category.name}`);
    }
  }

  const batch = db.batch();
  const startOrder = allResources.size;

  articles.forEach((article, index) => {
    const category = CATEGORIES[article.category];
    const postRef = postsRef.doc();

    const postData = {
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      content: makeContent(article),
      categoryId: category.id,
      category: category.name,
      categorySlug: category.slug,
      author: AUTHOR,
      authorId: AUTHOR.id,
      featuredImage: {
        url: images[index % images.length],
        altText: article.title,
        caption: article.title
      },
      tags: ["Therapy Resources", article.tag, category.name],
      seoTitle: article.title,
      seoDescription: article.excerpt,
      status: "published",
      demoBatch: BATCH_ID,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      publishedAt: FieldValue.serverTimestamp()
    };

    batch.set(postRef, postData);

    batch.set(resourcesRef.doc(postRef.id), {
      postId: postRef.id,
      tag: article.tag,
      order: startOrder + index,
      isActive: true,
      demoBatch: BATCH_ID,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });
  });

  await batch.commit();

  const [publishedPosts, addedResources] = await Promise.all([
    postsRef.where("demoBatch", "==", BATCH_ID).get(),
    resourcesRef.where("demoBatch", "==", BATCH_ID).get()
  ]);

  console.log("\n========== THERAPY RESOURCES PUBLISHING RESULT ==========");
  console.log("Batch:", BATCH_ID);
  console.log("Articles published:", publishedPosts.size);
  console.log("Therapy Resources added:", addedResources.size);
  console.log("Existing posts before publishing:", allPosts.size);
  console.log("Existing resources before publishing:", allResources.size);

  publishedPosts.docs.forEach(doc => {
    const d = doc.data();
    console.log(`PUBLISHED: ${d.title} | /blogs/${d.slug}`);
  });

  if (publishedPosts.size !== 12 || addedResources.size !== 12) {
    throw new Error("Verification failed: expected exactly 12 posts and 12 resources.");
  }

  console.log("\nSUCCESS: 12 articles published and added to Therapy Resources.");
  console.log("Existing posts and existing resources were not modified.");
  process.exit(0);
}

main().catch(error => {
  console.error("\nPUBLISHING FAILED:", error.message || error);
  process.exit(1);
});
