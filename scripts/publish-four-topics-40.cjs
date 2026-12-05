const fs = require("fs");
const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

const BATCH = "oym-topics-40-20261202";

const env = fs.readFileSync(".env.local", "utf8");
for (const line of env.split(/\r?\n/)) {
  const m = line.match(/^\s*(FIREBASE_PROJECT_ID|FIREBASE_CLIENT_EMAIL|FIREBASE_PRIVATE_KEY)\s*=\s*(.*)\s*$/);
  if (m) {
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    process.env[m[1]] = v;
  }
}

if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_PRIVATE_KEY) {
  throw new Error("Firebase credentials missing hain.");
}

const app = getApps().length ? getApps()[0] : initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
  })
});

const db = getFirestore(app);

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
  "https://res.cloudinary.com/upmd8ysx/image/upload/v1795701297/jjbr3v5v0hlnnaxwid3t.jpg"
];

const topics = [
  {
    key: "stress",
    categorySlug: "stress",
    categoryName: "Stress",
    tag: "Stress",
    articles: [
      ["Understanding the Signs of Everyday Stress", "understanding-signs-everyday-stress", "Stress can affect concentration, mood, energy and everyday routines. Recognising changes in your own experience can help you understand when life is feeling particularly demanding.", "Notice patterns without judging yourself. Consider whether schoolwork, responsibilities, relationships or changes in routine may be contributing to the pressure.", "Try identifying one manageable priority instead of attempting to solve everything at once. A short break or a conversation with someone supportive may also help."],
      ["How to Create a More Balanced Daily Routine", "create-balanced-daily-routine", "A balanced routine makes room for responsibilities as well as rest, hobbies and relationships. It does not need to be perfectly organised to be useful.", "Start by noticing which parts of the day feel rushed. A simple plan for important tasks can make expectations clearer and help reduce last-minute pressure.", "Keep your routine flexible. Unexpected events happen, and changing a plan is not a failure. Review what worked and adjust one small part when needed."],
      ["School Pressure and Healthy Ways to Cope", "school-pressure-healthy-ways-to-cope", "School can bring deadlines, exams, social expectations and new responsibilities. Feeling pressure sometimes is understandable, especially when several demands happen together.", "Write down the tasks that need attention and separate larger assignments into smaller steps. If instructions or expectations are unclear, asking a teacher for clarification can help.", "Talk with a trusted adult if pressure feels difficult to manage. Support can include help with planning, study expectations or other challenges affecting school life."],
      ["The Connection Between Stress and Sleep", "connection-between-stress-and-sleep", "Busy thoughts and demanding days can sometimes make it harder to settle into a restful routine. Sleep and stress can influence each other in different ways.", "A predictable wind-down routine may help create a calmer transition toward bedtime. Some people enjoy reading, quiet music or preparing belongings for the next day.", "If sleep difficulties continue or affect everyday activities, consider speaking with a healthcare professional. Sleep concerns can have many possible causes."],
      ["Taking Breaks Without Feeling Guilty", "taking-breaks-without-feeling-guilty", "Breaks are a normal part of learning and daily life. They can provide an opportunity to pause, change focus and return to a task with a clearer perspective.", "A useful break does not have to be elaborate. Stretching comfortably, getting some water, looking outside or having a brief conversation are simple possibilities.", "Try treating rest as part of a realistic schedule rather than something that must be earned through constant productivity."],
      ["Understanding What Triggers Your Stress", "understanding-what-triggers-your-stress", "Stress can be connected to particular situations, expectations or changes. Noticing repeated patterns may help you understand which circumstances need attention.", "You might reflect on when pressure tends to appear, what was happening beforehand and which parts of the situation were within your control.", "The purpose is understanding, not blaming yourself. A trusted person can help you think through difficult situations and possible changes."],
      ["Communication Skills for Stressful Situations", "communication-skills-stressful-situations", "Difficult conversations can feel more demanding when people are already under pressure. Clear and respectful communication can help everyone understand what is needed.", "Try describing the situation calmly and explaining what would be helpful. Listening to another person's perspective can also reveal information you had not considered.", "If a conversation feels too difficult to manage alone, a trusted adult, teacher or counsellor may help support a constructive discussion."],
      ["Managing Expectations and Avoiding Perfectionism", "managing-expectations-and-perfectionism", "High expectations can sometimes make ordinary tasks feel overwhelming. Wanting to do well is understandable, but expecting perfection in every situation can create unnecessary pressure.", "Consider what a realistic and useful outcome would look like. Focus on learning and effort rather than treating every small mistake as a measure of your ability.", "It is okay to ask for feedback or adjust a goal. Progress often involves trying, reviewing and learning along the way."],
      ["Simple Ways to Make Busy Days Feel Manageable", "simple-ways-busy-days-manageable", "A busy day can feel easier to approach when responsibilities are made more visible and manageable. A little structure can reduce uncertainty.", "Choose a few important tasks and give each one a clear starting point. If something is too large, identify the first small action rather than planning every detail.", "Leave some flexibility for delays and rest. If the workload regularly feels unmanageable, talk with someone who can help review your responsibilities."],
      ["Building a Support Network During Difficult Times", "building-support-network-during-difficult-times", "Supportive relationships can make challenging periods feel less isolating. Different people may offer practical help, encouragement or a listening ear.", "Think about trusted people you can approach, such as a family member, friend, teacher or school counsellor. You do not need to explain everything perfectly to begin a conversation.", "If one person is unavailable, another trusted source of support may be able to help. Asking for support is a reasonable part of looking after yourself."]
    ]
  },
  {
    key: "activities",
    categorySlug: "activities",
    categoryName: "Activities",
    tag: "Activities",
    articles: [
      ["Creative Activities That Encourage Self-Expression", "creative-activities-encourage-self-expression", "Creative activities offer different ways to explore ideas and express experiences. Drawing, writing, music and crafts can be enjoyable even when there is no finished product.", "Choose an activity based on curiosity rather than skill. There is no requirement to produce something impressive or share it with anyone.", "Give yourself permission to experiment. The value can come from the process of exploring colours, sounds, words or materials."],
      ["Journaling Prompts for Everyday Reflection", "journaling-prompts-everyday-reflection", "Writing can provide a private space to organise thoughts and notice experiences. A journal does not need perfect grammar, long entries or a strict schedule.", "You could write about something you learned, a moment you appreciated or a question you are thinking about. A few sentences can be enough.", "Keep your writing private if that feels right. If a reflection raises difficult feelings, consider discussing them with someone you trust."],
      ["Outdoor Activities and Everyday Wellbeing", "outdoor-activities-everyday-wellbeing", "Spending time outdoors can offer a change of environment and an opportunity to notice the world around you. Activities can be adapted to different interests and abilities.", "A walk with a trusted person, time in a garden or simply sitting outside are possible ways to enjoy an outdoor setting.", "Choose activities that feel comfortable and safe in your circumstances. The aim is enjoyment and connection, not competition or performance."],
      ["Reading as a Calm and Enjoyable Daily Activity", "reading-calm-enjoyable-daily-activity", "Reading can introduce new ideas, stories and perspectives. Some people enjoy fiction, while others prefer biographies, science, poetry or practical guides.", "Choose something that genuinely interests you. A few pages at a convenient time can be a satisfying starting point.", "Reading should be enjoyable rather than another demanding target. It is fine to change books or explore a different format."],
      ["Mindful Everyday Activities for Better Focus", "mindful-everyday-activities-better-focus", "Mindful activities involve giving attention to what you are doing in the present moment. Everyday tasks can provide opportunities to practise noticing details.", "You might pay attention to the sounds around you while walking, the steps involved in preparing a snack or the details of an object you are drawing.", "There is no need to make the experience perfect. If your attention wanders, gently return to the activity without criticising yourself."],
      ["Learning a New Skill Through Small Projects", "learning-new-skill-through-small-projects", "Learning a skill can become more approachable when it is connected to a small project. Practical goals provide a way to practise and notice what you have learned.", "Choose something that interests you, such as a simple craft, a language exercise, a basic recipe with appropriate supervision or a beginner creative project.", "Expect mistakes as part of learning. Ask for guidance when needed and recognise the effort involved in developing something new."],
      ["Group Activities That Build Connection", "group-activities-build-connection", "Shared activities can create opportunities to meet people and enjoy common interests. They may include clubs, games, community projects or creative sessions.", "Look for an activity where participation feels welcoming. A shared task can make conversation easier because everyone has something to focus on.", "Respect different comfort levels and make room for everyone to contribute. A healthy group activity should be considerate and inclusive."],
      ["Music and Creativity as Forms of Expression", "music-creativity-forms-of-expression", "Music can be a meaningful part of everyday life. Listening, learning an instrument or exploring rhythm can offer enjoyment and a way to express ideas.", "Choose music that suits your interests and the moment. You could create a playlist, explore a new genre or learn a simple musical concept.", "There is no need to compare your skills with anyone else. Enjoyment and curiosity are worthwhile reasons to explore music."],
      ["Building a Hobby Into Your Weekly Routine", "building-hobby-into-weekly-routine", "A hobby can provide a welcome change from responsibilities and create time for personal interests. It might involve art, reading, gardening, puzzles or another enjoyable activity.", "Choose a realistic time that fits your schedule. Keeping materials accessible or planning a small activity can make it easier to begin.", "Allow your interests to change. A hobby should offer enjoyment and flexibility rather than becoming another source of pressure."],
      ["Family Activities That Encourage Quality Time", "family-activities-encourage-quality-time", "Shared activities can create opportunities for conversation and connection within families. Simple experiences can be meaningful without requiring elaborate plans.", "Consider cooking together with suitable supervision, playing a board game, sharing a story or working on a small household project.", "Invite everyone's ideas and respect different preferences. The goal is to spend considerate time together, not to make every activity perfect."]
    ]
  },
  {
    key: "depression",
    categorySlug: "depression",
    categoryName: "depression",
    tag: "Depression",
    articles: [
      ["Understanding Depression and Emotional Wellbeing", "understanding-depression-emotional-wellbeing", "Depression is more than an occasional low mood. It is a health condition that can affect emotions, thoughts, energy and everyday activities.", "People experience depression differently. Only a qualified healthcare professional can assess symptoms and discuss whether a person may be experiencing depression.", "If low mood or loss of interest continues or affects daily life, speaking with a trusted adult and a qualified professional is an important step toward support."],
      ["Recognising When Low Mood Needs Extra Support", "recognising-low-mood-needs-extra-support", "Everyone has difficult days, but ongoing changes in mood, interest, energy or daily routines may deserve attention.", "It can help to notice how long a change has lasted and whether it is affecting school, relationships, sleep or everyday responsibilities.", "You do not need to work out the cause alone. A trusted adult or healthcare professional can listen and help consider suitable support."],
      ["How to Support a Friend Who Feels Low", "how-to-support-a-friend-who-feels-low", "When a friend seems withdrawn or unhappy, kindness and patient listening can help them feel less alone. You do not need to have all the answers.", "Give them room to speak without judgement. Avoid dismissing their feelings or promising that everything will immediately improve.", "Encourage them to talk with a trusted adult or qualified professional, especially if their difficulties are continuing or affecting everyday life."],
      ["Depression and the Importance of Social Connection", "depression-importance-social-connection", "When someone is experiencing ongoing low mood, connecting with others may feel difficult. Supportive relationships can still be an important part of care.", "A small conversation, a message to someone trusted or spending time with a supportive person may be a manageable starting point.", "Social connection is not a replacement for professional care. If someone is struggling, encourage them to seek appropriate support."],
      ["Understanding Changes in Motivation and Energy", "understanding-changes-motivation-energy", "Motivation and energy can change for many reasons. Persistent changes alongside low mood or reduced interest may be worth discussing with a healthcare professional.", "Rather than judging yourself for having a difficult day, consider whether responsibilities can be broken into smaller, clearer steps.", "If changes continue, affect daily life or feel difficult to explain, speak with a trusted adult or qualified professional. Support can be tailored to individual needs."],
      ["Talking About Depression Without Stigma", "talking-about-depression-without-stigma", "Respectful conversations can help reduce misunderstandings about depression. A person experiencing emotional difficulties deserves compassion rather than blame.", "Use considerate language, listen to what the person says and avoid making assumptions about their experience.", "Learning from reliable health information and encouraging professional support can help create a more understanding environment."],
      ["How Families Can Offer Compassionate Support", "how-families-can-offer-compassionate-support", "Family support can make a difference when someone is dealing with persistent emotional difficulties. Patience, understanding and practical help can all be valuable.", "Ask what kind of support would feel useful. Some people may appreciate help with appointments or routines, while others may first want someone to listen.", "A healthcare professional can help families understand suitable next steps. Support should respect the person's needs and circumstances."],
      ["Depression, School Life and Asking for Help", "depression-school-life-and-asking-for-help", "Emotional difficulties can sometimes affect concentration, attendance, motivation or relationships at school. These challenges should be approached with understanding.", "A student may benefit from talking with a trusted adult, school counsellor or healthcare professional about what has become difficult.", "With appropriate support, school expectations and practical arrangements may be discussed. A young person should not have to manage persistent difficulties alone."],
      ["Professional Support for Ongoing Emotional Difficulties", "professional-support-ongoing-emotional-difficulties", "Persistent emotional difficulties can have many contributing factors. A qualified professional can listen, assess individual needs and explain possible forms of support.", "An initial conversation can include questions about mood, daily routines, health and the kinds of difficulties a person has noticed.", "There is no shame in asking for help. The right support depends on individual circumstances and should be discussed with a qualified professional."],
      ["Creating a Supportive Environment During Difficult Days", "creating-supportive-environment-difficult-days", "A considerate environment can help someone feel heard and respected during a difficult period. Small practical adjustments may make everyday responsibilities easier to approach.", "Clear communication, patience and predictable support can be helpful. Ask the person what feels comfortable rather than assuming what they need.", "Encourage ongoing support from trusted people and qualified professionals. Compassion is important, but one friend or family member does not need to handle everything alone."]
    ]
  },
  {
    key: "mood",
    categorySlug: "mood-swing",
    categoryName: "Mood Swing",
    tag: "Mood Swings",
    articles: [
      ["Understanding Mood Swings and Emotional Changes", "understanding-mood-swings-emotional-changes", "Mood can change in response to experiences, relationships, tiredness and everyday events. Occasional changes are part of being human.", "It may help to notice the circumstances around a mood change without immediately assuming that something is wrong.", "If changes are intense, persistent or affecting everyday life, a qualified healthcare professional can help explore possible explanations."],
      ["Common Factors That Can Influence Your Mood", "common-factors-influence-your-mood", "Mood can be influenced by many factors, including stress, sleep, health, social experiences and changes in routine.", "Reflecting on patterns may help you identify whether certain situations tend to affect how you feel. This is about understanding, not blaming yourself.", "If you are concerned about repeated or difficult mood changes, discuss them with a trusted adult or healthcare professional."],
      ["How Sleep and Rest Relate to Mood", "how-sleep-and-rest-relate-to-mood", "Rest is one part of everyday wellbeing. Changes in sleep can affect energy, attention and how someone responds to daily experiences.", "A comfortable routine and a regular wind-down period may support a more predictable transition toward bedtime.", "Ongoing sleep or mood concerns deserve attention. A healthcare professional can help consider possible causes and suitable support."],
      ["Communicating Your Feelings During Mood Changes", "communicating-feelings-during-mood-changes", "Explaining feelings can be challenging when emotions are changing. Clear and respectful communication can help others understand what is happening.", "You might begin with a simple statement about how you feel and what would be helpful, such as needing time to think or wanting someone to listen.", "If conversations feel difficult, a trusted adult or counsellor may help you find words and plan a supportive discussion."],
      ["Emotional Awareness and Understanding Your Patterns", "emotional-awareness-understanding-your-patterns", "Emotional awareness involves noticing feelings and the situations around them. It can help people understand their experiences with greater clarity.", "You could reflect on what happened, what you felt and what support might have helped. Keep the reflection gentle and avoid judging yourself.", "Patterns are not always easy to explain. A professional can help explore persistent concerns in the context of a person's overall wellbeing."],
      ["Supporting a Teen Through Changing Emotions", "supporting-teen-through-changing-emotions", "Young people experience many changes in school, relationships and daily responsibilities. Supportive adults can help make conversations about emotions feel safe and respectful.", "Listen without rushing to correct the feeling. Ask open questions and give the young person time to explain their experience.", "When emotional changes are persistent or disruptive, involving an appropriate healthcare professional can help identify the support needed."],
      ["Stress and Its Relationship With Mood Changes", "stress-relationship-with-mood-changes", "Periods of pressure can affect patience, energy and emotional responses. People may notice changes in mood when several demands happen together.", "Consider which responsibilities or situations are contributing to pressure. It may help to ask for clarification, practical assistance or a more manageable plan.", "If mood changes continue after circumstances improve or interfere with daily life, consider speaking with a qualified professional."],
      ["Healthy Ways to Respond to Strong Emotions", "healthy-ways-respond-strong-emotions", "Strong emotions can feel demanding, but they do not need to define a person's identity. Understanding a feeling can be a useful first step toward choosing a response.", "When possible, pause and give yourself time to understand what is happening. A quiet activity or a conversation with someone trusted may help.", "If strong emotions regularly feel difficult to manage, a counsellor or healthcare professional can help explore appropriate support."],
      ["Mood Changes and Healthy Relationship Habits", "mood-changes-healthy-relationship-habits", "Changes in mood can affect communication with friends and family. Respectful relationships make room for honest conversations and reasonable personal boundaries.", "Try explaining what you need without blaming others. Listening and asking questions can also reduce misunderstandings.", "If relationship difficulties and mood concerns continue, a trusted adult or counsellor may help everyone consider constructive next steps."],
      ["When Mood Changes May Need Professional Attention", "when-mood-changes-need-professional-attention", "Mood changes can have many possible explanations. When they are persistent, unusually intense or affecting daily responsibilities, it is worth seeking professional guidance.", "You can prepare for a conversation by noting what changes you have noticed and how they affect school, relationships, sleep or everyday routines.", "A qualified healthcare professional can assess the situation and explain suitable options. Seeking guidance is a sensible way to understand your wellbeing."]
    ]
  }
];

function makeContent(article, topic) {
  return {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [{
          type: "text",
          text: `This educational article is part of the OWN YOUR MIND ${topic.categoryName} collection. It provides general information and is not a diagnosis or a substitute for individual medical or mental health advice.`
        }]
      },
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: "Understanding the Topic" }]
      },
      {
        type: "paragraph",
        content: [{ type: "text", text: article[2] }]
      },
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: "A Helpful Perspective" }]
      },
      {
        type: "paragraph",
        content: [{ type: "text", text: article[3] }]
      },
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: "A Gentle Next Step" }]
      },
      {
        type: "paragraph",
        content: [{ type: "text", text: article[4] }]
      },
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: "A Helpful Reminder" }]
      },
      {
        type: "paragraph",
        content: [{
          type: "text",
          text: "Everyone's circumstances are different. If a concern is persistent, distressing or affecting everyday life, consider speaking with a trusted adult or suitably qualified healthcare or mental health professional."
        }]
      }
    ]
  };
}

async function main() {
  const postsRef = db.collection("posts");

  const [categoriesSnap, existingPosts, batchCheck] = await Promise.all([
    db.collection("categories").get(),
    postsRef.get(),
    postsRef.where("topicDemoBatch", "==", BATCH).get()
  ]);

  if (!batchCheck.empty) {
    throw new Error(`Batch already exists: ${batchCheck.size} posts. Duplicate publishing stopped.`);
  }

  const categoryDocs = categoriesSnap.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));

  const categoryMap = {};
  for (const topic of topics) {
    const found = categoryDocs.find(c =>
      c.slug === topic.categorySlug ||
      String(c.name || c.title || "").toLowerCase() === topic.categoryName.toLowerCase()
    );

    if (!found) throw new Error(`Category not found: ${topic.categoryName}`);
    if (found.status === "hidden" || found.isActive === false) {
      throw new Error(`Category inactive: ${topic.categoryName}`);
    }
    categoryMap[topic.key] = found;
  }

  const usedSlugs = new Set(existingPosts.docs.map(d => d.data().slug).filter(Boolean));
  const allArticles = [];

  for (const topic of topics) {
    if (topic.articles.length !== 10) {
      throw new Error(`${topic.categoryName} must contain exactly 10 articles.`);
    }

    for (const article of topic.articles) {
      if (usedSlugs.has(article[1])) {
        throw new Error(`Slug already exists: ${article[1]}`);
      }
      usedSlugs.add(article[1]);
      allArticles.push({ topic, article });
    }
  }

  if (allArticles.length !== 40) {
    throw new Error(`Expected 40 articles, found ${allArticles.length}.`);
  }

  const batch = db.batch();

  allArticles.forEach(({ topic, article }, index) => {
    const ref = postsRef.doc();
    const category = categoryMap[topic.key];
    const title = article[0];
    const slug = article[1];
    const excerpt = article[2].slice(0, 155);

    batch.set(ref, {
      title,
      slug,
      excerpt,
      content: makeContent(article, topic),
      categoryId: category.id,
      category: category.name || category.title,
      categorySlug: category.slug,
      author: AUTHOR,
      authorId: AUTHOR.id,
      featuredImage: {
        url: images[index % images.length],
        altText: title,
        caption: title
      },
      tags: [topic.tag, topic.categoryName, "OWN YOUR MIND"],
      seoTitle: title,
      seoDescription: excerpt,
      status: "published",
      topicDemoBatch: BATCH,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      publishedAt: FieldValue.serverTimestamp()
    });
  });

  await batch.commit();

  const [published, counts] = await Promise.all([
    postsRef.where("topicDemoBatch", "==", BATCH).get(),
    Promise.all(topics.map(async topic => {
      const snap = await postsRef
        .where("topicDemoBatch", "==", BATCH)
        .where("categorySlug", "==", topic.categorySlug)
        .get();
      return { topic: topic.categoryName, count: snap.size };
    }))
  ]);

  console.log("\n========== 40 ARTICLES PUBLISH RESULT ==========");
  console.log("Batch:", BATCH);
  console.log("New posts:", published.size);

  counts.forEach(c => console.log(`${c.topic}: ${c.count} published`));

  published.docs.forEach(doc => {
    const d = doc.data();
    console.log(`PUBLISHED: ${d.title} | /blogs/${d.slug}`);
  });

  if (published.size !== 40 || counts.some(c => c.count !== 10)) {
    throw new Error("Verification failed. Expected 10 articles in each category.");
  }

  console.log("\nSUCCESS: All 40 articles published.");
  console.log("No existing posts were modified.");
  process.exit(0);
}

main().catch(error => {
  console.error("\nPUBLISHING FAILED:", error.message || error);
  process.exit(1);
});
