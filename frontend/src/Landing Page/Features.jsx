import React from "react";

// Hero illustration (swap this one line to try Animation3.svg or Animation4.svg)
import heroImage from "../../assets/animations/Animation2.svg";

// Text between ** ** is shown bold and green.
const sections = [
  {
    id: "assessment",
    letter: "A",
    title: "Core Assessment Features",
    subtitle:
      "From answer sheet to confirmed score, with the teacher in control at every step.",
    features: [
      {
        number: 1,
        title: "Sandbox: Template Mapping",
        lead: "Set up an answer sheet once and reuse it.",
        body: "Teachers define the layout of an answer sheet and save it together with its **answer key**. The template can then be **copied to their other classes** in the same course. Multiple-choice and true/false items are checked by **direct comparison with the answer key**, so **no AI model** is involved. Sheets can be checked one at a time or in bulk.",
        bullets: [
          "Define, save, and **reuse** answer-sheet layouts and answer keys",
          "**Duplicate templates** across classes of the same course",
          "Objective items checked against the answer key, with **no AI model needed**",
          "Check sheets **one by one or in bulk**",
        ],
      },
      {
        number: 2,
        title: "OCR & NLP Essay / Short-Answer Scorer",
        lead: "Handwritten and typed answers, read and scored.",
        body: "Written answers can enter the scorer in two ways. For scanned sheets, **CS-PADDLE-OCR** reads the handwriting, **BERT-Spellchecker** corrects words the reader got wrong, and **BERT-Essaychecker** scores the cleaned text. For answers the teacher types in, the reading and correction steps are skipped and the text goes straight to the scorer. The final score combines a **mechanics score (40% by default)** and a **rubric-based content score (60% by default)**, and teachers can change the split. Every score is a **suggestion** that the teacher can review, correct, or override.",
        bullets: [
          "**Path A (scanned sheets):** CS-PADDLE-OCR → BERT-Spellchecker → BERT-Essaychecker",
          "**Path B (typed answers):** straight to BERT-Essaychecker",
          "Adjustable weights for **mechanics (40%)** and **content (60%)**",
          "**Low-confidence words flagged** so the teacher can correct them before scoring",
        ],
      },
      {
        number: 3,
        title: "Online Code Compiler / Checker",
        tag: "Prototype · grading in development",
        lead: "Programming assessments, checked by what the code produces.",
        body: "For programming subjects, students submit **Python** code, which is syntax-checked and run under **time and output limits**. Grading by comparing the program’s output with **teacher-defined test cases** is planned, using a **Judge0 or Piston** sandbox engine. A working prototype already exists.",
        bullets: [
          "Python submissions, **syntax-checked** and run under time and output limits",
          "**Test-case grading** planned with a Judge0 or Piston sandbox",
        ],
      },
    ],
  },
  {
    id: "instruction",
    letter: "B",
    title: "AI-Assisted Instruction",
    subtitle:
      "Quizzes and lesson plans from plain-language requests and your own materials.",
    features: [
      {
        number: 4,
        title: "AI Agentic Console",
        lead: "Ask in everyday language. Approve before anything is sent.",
        body: "Teachers type a request in **plain language**, and the Console turns it into a finished quiz without any technical prompt writing. A pipeline of **six cooperating agents** does the work: Validator, Completer, Creator, Distributor, Checker, and Recorder. **Qwen 2.5**, running locally through Ollama, powers the generation. The teacher reviews the quiz at a checkpoint, and **nothing reaches students until it is approved**. Quiz links are signed, expire after a set time, and are emailed to students. The Console can also look up class performance information from stored records.",
        bullets: [
          "**Plain-language requests**, with no technical prompts needed",
          "Six-agent **LangGraph** pipeline: Validator → Completer → Creator → Distributor → Checker → Recorder",
          "**Teacher review checkpoint** before anything goes to students",
          "Quiz links are **HMAC-SHA256 signed**, expire, and are emailed via Gmail SMTP",
          "Retrieves **class performance** information",
        ],
      },
      {
        number: 5,
        title: "AGORA NoteBook",
        lead: "Lesson plans built from your own materials.",
        body: "Teachers upload their lecture materials together with their weekly goals or course learning outcomes. The NoteBook, also powered by **Qwen 2.5**, generates an **editable lesson plan** following Outcome-Based Education and aligned to **Bloom’s Taxonomy**. The plan appears **live as it is generated**, and it can be downloaded as a **Word or PDF** file.",
        bullets: [
          "Upload lecture materials (**.pptx, .pdf, .docx**) plus weekly goals or course outcomes",
          "Editable **OBE lesson plan** aligned to Bloom’s Taxonomy",
          "**Live streamed** generation, downloadable as Word or PDF",
        ],
      },
    ],
  },
  {
    id: "records",
    letter: "C",
    title: "Records & Analytics",
    subtitle: "Every score in one place, turned into information teachers can act on.",
    features: [
      {
        number: 6,
        title: "Digital E-Class Record",
        lead: "Grades organized and computed automatically.",
        body: "Scores from scanned sheets, typed answers, quizzes, and code checks flow into **one record** organized by the four grading periods, with an Overall Grade tab. Teachers arrange columns by dragging them, assign **weights** to components, and let the system **compute the results**. The Overall Grade is converted to the college’s own grading scale, and every score shows where it came from. The record can be exported as a **landscape Excel** file.",
        bullets: [
          "Four grading periods (**Prelim, Midterm, Pre-Final, Final**) plus Overall Grade",
          "**Drag-and-drop** columns, weighted components, automatic computation",
          "Conversion to the **college’s grading scale**",
          "**Source labels** on every score, landscape Excel export",
        ],
      },
      {
        number: 7,
        title: "Class Performance Analytics",
        lead: "See how a class is doing at a glance.",
        body: "Each class gets a dashboard showing the **average**, **median**, **score distribution curve**, and the **most-missed questions**. Administrators can see the same information rolled up by department, program, and section.",
        bullets: [
          "Average, median, score distribution curves, **most-missed questions**",
          "**Department, program, and section** roll-ups for administrators",
        ],
      },
      {
        number: 8,
        title: "Student Retention Analytics",
        lead: "Spot struggling students early.",
        body: "Each student’s running average is plotted against their attendance on a **four-zone matrix**. The default threshold is **75%**, and each college can change it. Students are labeled **Safe**, **For Counseling**, or **At Risk**, each with suggested actions. **Only teachers and administrators** can see these labels. Students never do.",
        bullets: [
          "Four-zone matrix of grades vs. attendance (**75% default threshold**, adjustable per college)",
          "Labels: **Safe, For Counseling, At Risk**, with suggested actions",
          "Visible **only to teachers and administrators**, never students",
        ],
      },
    ],
  },
  {
    id: "foundation",
    letter: "D",
    title: "Platform Foundation",
    subtitle: "The structure that keeps everything secure, organized, and connected.",
    features: [
      {
        number: 9,
        title: "Account Registration & Provisioning",
        lead: "Accounts created from the top down, never by public sign-up.",
        body: "A Super/Master Admin registers colleges and creates their College Admin accounts. Each College Admin then creates teacher and student accounts, one by one or by uploading a spreadsheet. There is **no public sign-up**, which keeps out impersonation and spam registrations. Passwords are stored in **encrypted form**, new accounts must change their password on first login, and every bulk upload is logged.",
        bullets: [
          "**Top-down creation** with no public sign-up",
          "**Bulk spreadsheet upload**, with every upload logged",
          "**Encrypted passwords** and forced password change on first login",
        ],
      },
      {
        number: 10,
        title: "Online Classroom Management",
        lead: "The right classes in front of the right people.",
        body: "The college assigns classes to teachers, and students enroll course by course. **Teachers see and manage only the classes assigned to them.** A central dashboard summarizes active classes, pending assessments, and notifications, and it opens on the **current semester**.",
        bullets: [
          "Classes assigned by the college, with **per-course enrollment**",
          "Teachers see **only their assigned classes**",
          "Central dashboard defaulting to the **current semester**",
        ],
      },
      {
        number: 11,
        title: "External API & Data Architecture",
        tag: "Design stage · not yet built",
        lead: "Models and records ready to connect.",
        body: "The three checker models are planned to be exposed as a **documented API** hosted on Hugging Face Spaces. AGORA itself would use it, and so could outside platforms such as a college’s **Virtual Learning Environment**. All records are kept in a **single PostgreSQL database** with automatic daily backups.",
        bullets: [
          "Checker models exposed as a **documented API** on Hugging Face Spaces",
          "Open to **outside platforms** such as a VLE",
          "**Single PostgreSQL database** with automatic daily backups",
        ],
      },
    ],
  },
];

const highlights = [
  "**Role-based access:** every module shows each user only what their role allows",
  "**Expiring, tamper-proof quiz links:** signed and time-limited",
  "**Protected credentials:** hashed tokens and encrypted passwords",
  "**Reliable during school hours:** at least 95% uptime (target)",
  "**Works on any device:** Chrome, Firefox, and Edge, and responsive on phone, tablet, and desktop",
];

const limitations = [
  "**OCR needs flat, upright, well-lit scans**",
  "Retention analytics uses **grades and attendance only**, so it can’t reflect other circumstances in a student’s life",
  "AGORA **never finalizes grades on its own.** Teachers always confirm",
];

// Shows **text** as bold green. Everything else stays normal.
function Rich({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("**") ? (
          <strong key={i} className="font-semibold text-lime-600">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

function BulletList({ items }) {
  return (
    <ul className="flex flex-col gap-2 text-sm leading-relaxed text-gray-900">
      {items.map((item, i) => (
        <li key={i} className="relative pl-4">
          <span
            aria-hidden="true"
            className="absolute left-0 top-[0.6em] h-1.5 w-1.5 rounded-full bg-lime-500"
          />
          <Rich text={item} />
        </li>
      ))}
    </ul>
  );
}

function SectionHeading({ letter, title, subtitle }) {
  return (
    <header className="flex flex-col gap-2">
      <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
        <span className="text-lime-500">{letter}.</span> {title}
      </h2>
      {subtitle && <p className="italic text-gray-700">{subtitle}</p>}
    </header>
  );
}

function Feature({ number, title, tag, lead, body, bullets }) {
  return (
    <article className="flex flex-col gap-3 border-l-4 border-lime-300 pl-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h3 className="text-lg font-semibold">
          <span className="text-lime-500">{number}.</span> {title}
        </h3>
        {tag && (
          <span className="rounded-full bg-lime-100 px-3 py-1 text-xs font-semibold text-lime-800">
            {tag}
          </span>
        )}
      </div>
      <p className="font-semibold text-lime-600">{lead}</p>
      <p className="text-sm leading-relaxed text-gray-900">
        <Rich text={body} />
      </p>
      <BulletList items={bullets} />
    </article>
  );
}

export default function Features() {
  return (
    <main className="bg-white text-black">
      {/* Hero */}
      <section className="mx-auto grid max-w-5xl items-center gap-8 px-5 pb-6 pt-10 sm:px-8 md:grid-cols-2 md:pt-14">
        <div className="flex flex-col gap-4">
          <h1 className="text-4xl font-semibold text-lime-500 sm:text-5xl">
            Features
          </h1>
          <p className="max-w-xs text-2xl font-semibold leading-snug">
            <Rich text="Eleven **modules**, one **platform**, one **database**." />
          </p>
        </div>

        <div className="flex justify-center md:justify-end">
          <img
            src={heroImage}
            alt="Illustration of a teacher working on a laptop beside a chart and a rocket"
            className="h-auto w-full max-w-sm"
          />
        </div>
      </section>

      {/* Feature sections */}
      <div className="mx-auto flex max-w-4xl flex-col gap-16 px-5 pb-16 pt-8 sm:px-8">
        {sections.map((s) => (
          <section key={s.id} id={s.id} className="flex flex-col gap-8">
            <SectionHeading
              letter={s.letter}
              title={s.title}
              subtitle={s.subtitle}
            />
            <div className="flex flex-col gap-10">
              {s.features.map((f) => (
                <Feature key={f.number} {...f} />
              ))}
            </div>
          </section>
        ))}

        {/* E. Security & Reliability */}
        <section id="security" className="flex flex-col gap-6">
          <SectionHeading letter="E" title="Security & Reliability Highlights" />
          <div className="rounded-2xl bg-gray-50 p-6">
            <BulletList items={highlights} />
          </div>
        </section>

        {/* F. Honest Limitations */}
        <section id="limitations" className="flex flex-col gap-6">
          <SectionHeading letter="F" title="Honest Limitations" />
          <div className="flex flex-col gap-4 rounded-2xl border border-lime-200 bg-lime-50 p-6">
            <p className="text-sm italic text-gray-800">
              AGORA is built to support teachers, so here is what to keep in mind:
            </p>
            <BulletList items={limitations} />
          </div>
        </section>
      </div>
    </main>
  );
}