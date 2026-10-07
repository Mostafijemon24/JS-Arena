// The five authored Foundations lessons, written in Bangla for Bangladeshi
// learners. Learner-facing prose is stored as localized leaves { bn: "..." }
// and resolved at read time; JavaScript code, visualize `line`/`vars`, and
// review `syntax` stay in real English JavaScript and are never translated.
// Stage order: Learn -> Example -> Visualize -> Practice -> Quiz -> Review ->
// Mastery. Practice/Quiz/Mastery reference question ids.

export default [
  {
    id: "lesson.variables",
    skillId: "foundations.variables",
    title: { bn: "ভেরিয়েবল: let ও const" },
    objective: { bn: "let ও const দিয়ে মান ঘোষণা করা এবং কখন কোনটি মানায় তা বোঝা।" },
    estMinutes: 8,
    stages: {
      learn: {
        blocks: [
          { type: "text", body: { bn: "ভেরিয়েবল হলো এমন একটি নামযুক্ত জায়গা যেখানে আমরা কোনো তথ্য বা মান ধরে রাখতে পারি। একবার মান রাখলে, নাম ধরে যতবার খুশি সেটি পড়া যায়।" } },
          { type: "code", caption: { bn: "ঘোষণা" }, code: "let score = 10;\nconst name = \"Ada\";" },
          { type: "terms", items: [
            { term: "let", def: { bn: "এমন ভেরিয়েবল ঘোষণা করে যা পরে আবার অ্যাসাইন করা যায়।" } },
            { term: "const", def: { bn: "এমন ভেরিয়েবল ঘোষণা করে যার বাইন্ডিং কখনো বদলায় না।" } },
            { term: "declaration", def: { bn: "নামটি তৈরি করা। initialization হলো তাকে প্রথম মান দেওয়া।" } },
          ] },
          { type: "callout", tone: "bad", title: { bn: "সাধারণ ভুল" }, body: { bn: "const মানটিকে জমিয়ে রাখে না, বরং বাইন্ডিংকে স্থির করে। তবুও const x = 1; এরপর x = 2; করা যায় না।" } },
        ],
      },
      example: {
        runnable: true,
        code: "let score = 10;\nconsole.log(score);\nscore = score + 5;\nconsole.log(score);\n\nconst name = \"Ada\";\nconsole.log(`Hi, ${name}`);",
        notes: [
          { bn: "score let দিয়ে ঘোষিত, তাই এটিকে 15-এ আবার অ্যাসাইন করা যায়।" },
          { bn: "name const দিয়ে ঘোষিত, কারণ এটি কখনো বদলায় না।" },
          { bn: "চালিয়ে দেখুন: প্রথমে 10, এরপর 15, তারপর শুভেচ্ছা বার্তা।" },
        ],
      },
      visualize: {
        caption: { bn: "কোড চলার সময় বাইন্ডিং কীভাবে বদলায় দেখুন।" },
        steps: [
          { line: "let score = 10;", note: { bn: "score তৈরি হয়ে 10-এ বাইন্ড হলো।" }, vars: { score: "10" } },
          { line: "score = score + 5;", note: { bn: "score আবার 10 + 5-এ অ্যাসাইন হলো।" }, vars: { score: "15" } },
          { line: "const name = \"Ada\";", note: { bn: "name 'Ada'-তে বাইন্ড হলো এবং আর পুনরায় বাইন্ড করা যাবে না।" }, vars: { score: "15", name: "\"Ada\"" } },
        ],
      },
      practice: { questionIds: ["q.variables.choose-keyword", "q.variables.predict-reassign"] },
      quiz: { questionIds: ["q.variables.declare-complete", "q.variables.naming"] },
      review: {
        summary: { bn: "ডিফল্টভাবে const ব্যবহার করুন। মান বদলাতেই হবে কেবল তখন let নিন।" },
        rules: [
          { bn: "const আবার অ্যাসাইন করা যায় না; let যায়।" },
          { bn: "নাম সংখ্যা দিয়ে শুরু বা হাইফেনযুক্ত হতে পারে না।" },
          { bn: "declaration নামটি তৈরি করে; initialization প্রথম মান দেয়।" },
        ],
        mistakes: [
          { bn: "ভাবা যে const অবজেক্টের ভেতরের মানও জমিয়ে রাখে।" },
          { bn: "অভ্যাসবশত var ব্যবহার করা।" },
        ],
        syntax: ["let count = 0;", "const PI = 3.14;"],
      },
      mastery: { questionIds: ["q.variables.const-reassign", "q.variables.tdz", "q.variables.mastery-predict"], passScore: 0.6 },
    },
  },
  {
    id: "lesson.data-types",
    skillId: "foundations.data-types",
    title: { bn: "ডেটা টাইপ" },
    objective: { bn: "primitive টাইপগুলো চেনা এবং typeof দিয়ে সেগুলো যাচাই করা।" },
    estMinutes: 10,
    stages: {
      learn: {
        blocks: [
          { type: "text", body: { bn: "JavaScript-এ প্রতিটি মানের একটি টাইপ থাকে। সাতটি primitive টাইপ এবং এর বাইরে object আছে। টাইপই ঠিক করে একটি মান নিয়ে আপনি কী করতে পারবেন।" } },
          { type: "terms", items: [
            { term: "string", def: { bn: "টেক্সট, কোট বা ব্যাকটিকের ভেতরে লেখা।" } },
            { term: "number", def: { bn: "যেকোনো সংখ্যা, পূর্ণসংখ্যা বা দশমিক।" } },
            { term: "boolean", def: { bn: "true অথবা false।" } },
            { term: "undefined", def: { bn: "যে মান কখনো সেট করা হয়নি।" } },
            { term: "null", def: { bn: "ইচ্ছাকৃত খালি মান।" } },
            { term: "bigint / symbol", def: { bn: "বড় পূর্ণসংখ্যা ও ইউনিক কী। এগুলো পরে শিখবেন।" } },
          ] },
          { type: "code", caption: { bn: "টাইপ যাচাই" }, code: "typeof \"hello\"; // 'string'\ntypeof 42;      // 'number'\ntypeof true;    // 'boolean'" },
          { type: "callout", tone: "bad", title: { bn: "বিখ্যাত ফাঁদ" }, body: { bn: "typeof null হলো 'object', 'null' নয়। শুধু মনে রাখুন।" } },
        ],
      },
      example: {
        runnable: true,
        code: "console.log(typeof \"hello\");\nconsole.log(typeof 42);\nconsole.log(typeof true);\nconsole.log(typeof undefined);\nconsole.log(typeof null);",
        notes: [
          { bn: "typeof টাইপের নাম ছোট হাতের স্ট্রিং হিসেবে ফেরত দেয়।" },
          { bn: "শেষ লাইনটি খেয়াল করুন: typeof null হলো 'object'।" },
        ],
      },
      visualize: {
        caption: { bn: "প্রতিটি মান একটি টাইপ-ট্যাগ বহন করে।" },
        steps: [
          { line: "typeof \"hello\"", note: { bn: "টেক্সট হলো string।" }, vars: { result: "'string'" } },
          { line: "typeof 42", note: { bn: "পূর্ণ হোক বা দশমিক, দুটোই number।" }, vars: { result: "'number'" } },
          { line: "typeof null", note: { bn: "ভাষার একটি ঐতিহাসিক খামখেয়ালি।" }, vars: { result: "'object'" } },
        ],
      },
      practice: { questionIds: ["q.data-types.typeof-string", "q.data-types.primitive"] },
      quiz: { questionIds: ["q.data-types.boolean-complete"] },
      review: {
        summary: { bn: "7টি primitive আছে: string, number, boolean, undefined, null, bigint, symbol। বাকি সবকিছু object।" },
        rules: [
          { bn: "typeof ছোট হাতের স্ট্রিং ফেরত দেয়।" },
          { bn: "undefined মানে সেট করা হয়নি; null মানে ইচ্ছাকৃত খালি।" },
        ],
        mistakes: [
          { bn: "typeof null-কে 'null' আশা করা।" },
          { bn: "অ্যারেকে একটি primitive টাইপ ভাবা।" },
        ],
        syntax: ["typeof value", "let done = false;"],
      },
      mastery: { questionIds: ["q.data-types.null-typeof", "q.data-types.undefined-vs-null", "q.data-types.mastery-count"], passScore: 0.6 },
    },
  },
  {
    id: "lesson.operators",
    skillId: "foundations.operators",
    title: { bn: "অপারেটর" },
    objective: { bn: "গাণিতিক, তুলনামূলক ও লজিক্যাল অপারেটর সঠিক precedence সহ ব্যবহার করা।" },
    estMinutes: 10,
    stages: {
      learn: {
        blocks: [
          { type: "text", body: { bn: "অপারেটর মানগুলোকে একত্র করে। আপনি নিয়মিত গাণিতিক (+ - * / %), তুলনামূলক (=== !== > <) ও লজিক্যাল (&& || !) অপারেটর ব্যবহার করবেন।" } },
          { type: "code", caption: { bn: "তুলনা" }, code: "1 === 1;   // true\n1 === '1'; // false (different types)\n10 % 3;    // 1 (remainder)" },
          { type: "callout", tone: "info", title: { bn: "=== ব্যবহার করুন" }, body: { bn: "=== কোয়ের্সন ছাড়াই মান ও টাইপ তুলনা করে। চমক এড়াতে == এর বদলে এটি ব্যবহার করুন।" } },
          { type: "callout", tone: "bad", title: { bn: "সাধারণ ভুল" }, body: { bn: "যোগের আগে গুণ ও ভাগ চলে। 2 + 3 * 4 হলো 14, 20 নয়।" } },
        ],
      },
      example: {
        runnable: true,
        code: "console.log(2 + 3 * 4);\nconsole.log(10 % 3);\nconsole.log(1 === '1');\nconsole.log(true && false);",
        notes: [
          { bn: "3 * 4 আগে চলে, এরপর + 2, ফল 14।" },
          { bn: "% ভাগশেষ দেয়, এখানে 1।" },
          { bn: "=== false, কারণ টাইপ ভিন্ন।" },
        ],
      },
      visualize: {
        caption: { bn: "precedence মূল্যায়নের ক্রম ঠিক করে।" },
        steps: [
          { line: "2 + 3 * 4", note: { bn: "পুরো এক্সপ্রেশন দিয়ে শুরু।" }, vars: { step: "2 + 3 * 4" } },
          { line: "3 * 4 = 12", note: { bn: "গুণ যোগের চেয়ে বেশি শক্তভাবে বাঁধে।" }, vars: { step: "2 + 12" } },
          { line: "2 + 12 = 14", note: { bn: "এরপর যোগ চলে।" }, vars: { result: "14" } },
        ],
      },
      practice: { questionIds: ["q.operators.remainder", "q.operators.logical-and"] },
      quiz: { questionIds: ["q.operators.precedence", "q.operators.increment"] },
      review: {
        summary: { bn: "== এর বদলে === নিন, মনে রাখুন % হলো ভাগশেষ, আর অপারেটর precedence মেনে চলুন।" },
        rules: [
          { bn: "=== মান ও টাইপ তুলনা করে।" },
          { bn: "* / % চলে + - এর আগে।" },
          { bn: "&& দুই পাশ true চায়; || এক পাশ চায়।" },
        ],
        mistakes: [
          { bn: "== ব্যবহার করে কোয়ের্স হওয়া ফল পাওয়া।" },
          { bn: "precedence উপেক্ষা করা।" },
        ],
        syntax: ["a === b", "count++", "a && b"],
      },
      mastery: { questionIds: ["q.operators.strict-equality", "q.operators.mastery-loose"], passScore: 0.6 },
    },
  },
  {
    id: "lesson.type-conversion",
    skillId: "foundations.type-conversion",
    title: { bn: "টাইপ কনভার্সন" },
    objective: { bn: "ইচ্ছাকৃতভাবে টাইপ বদলানো এবং সাধারণ coercion অনুমান করা।" },
    estMinutes: 12,
    stages: {
      learn: {
        blocks: [
          { type: "text", body: { bn: "কখনো আপনি নিজে মানের টাইপ বদলান (explicit), আবার কখনো JavaScript নিজেই তা করে (coercion)। দুটোই জানা থাকলে বাগ দূরে থাকে।" } },
          { type: "code", caption: { bn: "স্পষ্ট রূপান্তর" }, code: "Number('42'); // 42\nString(7);     // '7'\nBoolean(0);    // false" },
          { type: "callout", tone: "bad", title: { bn: "+ এর ফাঁদ" }, body: { bn: "'5' + 3 হলো '53', কারণ এক পাশ স্ট্রিং হলে + জোড়া লাগায়। যোগ করতে চাইলে আগে রূপান্তর করুন।" } },
          { type: "terms", items: [
            { term: "falsy", def: { bn: "যে মানগুলো false-এ রূপান্তরিত হয়: 0, '', null, undefined, NaN, false।" } },
            { term: "NaN", def: { bn: "Not a Number। Number('hello') দিলে NaN হয়।" } },
          ] },
        ],
      },
      example: {
        runnable: true,
        code: "console.log(Number('42') + 1);\nconsole.log('5' + 3);\nconsole.log(Boolean(0));\nconsole.log(Number('hello'));",
        notes: [
          { bn: "Number('42') আগে রূপান্তর করে, তাই 43 পান।" },
          { bn: "'5' + 3 জোড়া লেগে '53' হয়।" },
          { bn: "Boolean(0) হলো false; Number('hello') হলো NaN।" },
        ],
      },
      visualize: {
        caption: { bn: "যোগ করার আগে স্ট্রিংটি রূপান্তর করুন।" },
        steps: [
          { line: "'5' + 3", note: { bn: "স্ট্রিংসহ + জোড়া লাগায়।" }, vars: { result: "'53'" } },
          { line: "Number('5') + 3", note: { bn: "আগে স্ট্রিংটি রূপান্তর করুন।" }, vars: { result: "8" } },
        ],
      },
      practice: { questionIds: ["q.type-conversion.number-cast"] },
      quiz: { questionIds: ["q.type-conversion.implicit-concat", "q.type-conversion.boolean-cast"] },
      review: {
        summary: { bn: "Number(), String() ও Boolean() দিয়ে স্পষ্টভাবে রূপান্তর করুন। স্ট্রিংয়ের সাথে + অপারেটরে সাবধান থাকুন।" },
        rules: [
          { bn: "এক পাশ স্ট্রিং হলে + জোড়া লাগায়।" },
          { bn: "Falsy: 0, '', null, undefined, NaN, false।" },
          { bn: "অ-সংখ্যা স্ট্রিংয়ের Number হলো NaN।" },
        ],
        mistakes: [
          { bn: "স্ট্রিং ও সংখ্যা যোগ করে অঙ্ক আশা করা।" },
          { bn: "ভুলে যাওয়া যে NaN একটি number টাইপ।" },
        ],
        syntax: ["Number('42')", "String(7)", "Boolean(value)"],
      },
      mastery: { questionIds: ["q.type-conversion.string-cast", "q.type-conversion.mastery-nan"], passScore: 0.6 },
    },
  },
  {
    id: "lesson.template-literals",
    skillId: "foundations.template-literals",
    title: { bn: "টেমপ্লেট লিটারেল" },
    objective: { bn: "ব্যাকটিক দিয়ে interpolation ও মাল্টি-লাইন টেক্সট ব্যবহার করে স্ট্রিং তৈরি করা।" },
    estMinutes: 8,
    stages: {
      learn: {
        blocks: [
          { type: "text", body: { bn: "Template literal কোটের বদলে ব্যাকটিক ব্যবহার করে। এগুলো মান ও এক্সপ্রেশন সরাসরি স্ট্রিংয়ের ভেতর বসাতে এবং একাধিক লাইনে লিখতে দেয়।" } },
          { type: "code", caption: { bn: "ইন্টারপোলেশন" }, code: "const name = 'Ada';\n`Hi, ${name}!`;      // 'Hi, Ada!'\n`Sum: ${2 + 3}`;     // 'Sum: 5'" },
          { type: "callout", tone: "info", title: { bn: "এক্সপ্রেশন চলে" }, body: { bn: "${}-এর ভেতরের যা-ই থাকুক তা মূল্যায়িত হয়, তাই সেখানে অঙ্ক করা বা ফাংশন কল করা যায়।" } },
        ],
      },
      example: {
        runnable: true,
        code: "const name = 'Ada';\nconsole.log(`Hi, ${name}!`);\nconsole.log(`Sum: ${2 + 3}`);\nconsole.log(`Line one\nLine two`);",
        notes: [
          { bn: "${name} name-এর মান দিয়ে প্রতিস্থাপিত হয়।" },
          { bn: "${2 + 3} মূল্যায়িত হয়ে 5 হয়।" },
          { bn: "ব্যাকটিক আসল লাইন-ব্রেক রাখে, তাই মাল্টি-লাইন স্ট্রিং হয়।" },
        ],
      },
      visualize: {
        caption: { bn: "টেমপ্লেটটি ধাপে ধাপে পূরণ হয়।" },
        steps: [
          { line: "`Hi, ${name}!`", note: { bn: "name-এ আছে 'Ada'।" }, vars: { name: "'Ada'" } },
          { line: "`Hi, Ada!`", note: { bn: "প্লেসহোল্ডারটি মান দিয়ে প্রতিস্থাপিত হলো।" }, vars: { result: "'Hi, Ada!'" } },
        ],
      },
      practice: { questionIds: ["q.template-literals.interpolate"] },
      quiz: { questionIds: ["q.template-literals.expression", "q.template-literals.backtick"] },
      review: {
        summary: { bn: "ব্যাকটিক ${} interpolation, ইনলাইন এক্সপ্রেশন ও মাল্টি-লাইন স্ট্রিং সম্ভব করে।" },
        rules: [
          { bn: "Template literal ব্যাকটিক দিয়ে মোড়ান।" },
          { bn: "${expression} মূল্যায়িত হয়ে বসে।" },
          { bn: "ব্যাকটিকের ভেতরের লাইন-ব্রেক রাখা হয়।" },
        ],
        mistakes: [
          { bn: "সাধারণ কোট ব্যবহার করে interpolation হারানো।" },
          { bn: "ব্রেসের আগে $ ভুলে যাওয়া।" },
        ],
        syntax: ["`Hi, ${name}`", "`Total: ${a + b}`"],
      },
      mastery: { questionIds: ["q.template-literals.complete", "q.template-literals.mastery-multiline"], passScore: 0.6 },
    },
  },
];
