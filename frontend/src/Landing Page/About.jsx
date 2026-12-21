import React from "react";
import { Link } from "react-router-dom";

// Hero illustration (swap this one line to try Animation2.svg, Animation3.svg or Animation4.svg)
import heroImage from "../../assets/animations/AboutPage_LOGO.svg";

// "Who It Serves" illustrations
import programmerImg from "../../assets/static_images/programmer.png";
import adminImg from "../../assets/static_images/admin.png";
import teacherImg from "../../assets/static_images/teacher.png";
import studentsImg from "../../assets/static_images/students.png";

const sections = [
  {
    id: "problem",
    title: "The Problem",
    paragraphs: [
      "Assessment is a cornerstone of education. It lets teachers measure learning objectives, identify students who need more support, and gives learners a chance to show what they have learned. Yet the work behind assessment is heavy, especially in institutions that still depend on paper-based testing and manual record-keeping, such as ACTS Computer College, the research setting of this study. Teachers must check objective items against answer keys, read and judge written responses, compute grades, and organize records across several class sections, all on top of their regular teaching duties. Done entirely by hand, this routine work takes up a large share of their working hours and is prone to inconsistency.",
      "Written responses are the most demanding part. Short-answer and essay items test higher-order comprehension, analysis, and written communication, but each handwritten answer has to be read and judged against the expected content. Automated essay scoring has advanced, yet a recent survey notes that the task remains largely unsolved. Scores can still be uncertain for unique or ambiguous responses, so teacher review stays necessary. Teachers are therefore left with the slowest checking work of all, with no reliable way to lighten it.",
      "Checking is only one part of the burden. Teachers must also prepare quizzes and instructional materials aligned with their intended learning outcomes, and drafting these from lengthy lesson materials for every class and grading period is time-consuming. Generative AI could ease this, but many teachers lack the time or technical familiarity to write effective prompts. Once assessments are done, teachers still have to record results, apply the correct weights, and compute grades for each grading period.",
      "Schools also need to monitor student performance over time to spot learners who are falling behind. In practice, attendance and assessment scores are usually reviewed manually and separately by teachers and guidance personnel. This makes it difficult to identify at-risk students consistently across a class or an institution, and it can delay the support those students need.",
      "These problems are made worse by how they are handled today. Checking assessments, preparing instructional materials, organizing records, and monitoring students are each done with separate, disconnected tools or by hand. Scores from one source do not automatically reach the class record, and attendance data does not meet performance data. Teachers must move information between tools themselves, which adds more clerical work.",
      "The result is that teachers have less time for instructional planning and direct student support, the work that most improves learning. The problem this study addresses is therefore the lack of a single, teacher-controlled system that can reduce this manual and fragmented workload while keeping teachers in charge of final academic decisions. AGORA is proposed to meet that need.",
    ],
  },
  {
    id: "solution",
    title: "Our Solution",
    subtitle: "AGORA, One Platform for Assessment, Instruction, and Student Support",
    paragraphs: [
      "To address the manual and fragmented workload described above, this study proposes AGORA, a web-based platform that brings a teacher’s assessment, instructional, record-keeping, and monitoring tasks into one system. Teachers no longer have to move between separate tools and copy information from one to another. Every function sits behind one application, with one login, one database, and role-based access, so each user sees only the modules and data their role allows.",
      "At the center of the platform is assessment checking. Objective items such as multiple-choice and true/false questions are checked by direct comparison with the teacher’s answer key. For handwritten short-answer and essay responses, AGORA reads scanned or photographed answer sheets with optical character recognition, corrects the words the reader gets wrong, and scores the cleaned text with a natural language processing model. Typed answers skip the reading step and go straight to the scorer. Words the system reads with low confidence are flagged, and every AI score stays a suggestion until the teacher reviews, corrects, or overrides it.",
      "AGORA also reduces the work of preparing instruction. Through the Agentic Console, a teacher can make a request in plain language, and a pipeline of cooperating AI agents turns it into a generated quiz. Nothing is sent to students until the teacher approves it, and quizzes are delivered through signed, expiring links sent by email. The same console can also pull class performance information from stored records. The AGORA NoteBook takes the teacher’s own lecture files and weekly goals or course outcomes and generates an editable, outcome-based lesson plan aligned to Bloom’s Taxonomy, which can be downloaded as a Word or PDF file. In both cases the teacher does not need to know how to write technical AI prompts.",
      "Records and analytics tie these functions together. Scores from scanned sheets, typed answers, quizzes, and code checks all flow into a digital E-Class Record. It organizes grades by grading period, applies the teacher’s weighted components, computes results automatically, converts them to the college’s grading scale, and exports to Excel. The same data feeds class performance analytics, such as averages, score distributions, and most-missed questions. It also feeds retention analytics, which compares each student’s grades with their attendance and labels them Safe, For Counseling, or At Risk. Teachers and administrators can then spot struggling students early, using a single view instead of separate attendance and score records. These labels are never shown to students.",
      "AGORA is also built to be affordable for schools. It runs on open-weight models and has no per-call commercial API billing. The language model runs locally, and the checker models are hosted on the project’s own Hugging Face Space, so using the system more does not mean paying for each AI request. This keeps the platform within reach of institutions with limited budgets.",
      "Together, these features let AGORA take over repetitive checking, drafting, computing, and tracking, while teachers keep the final say on academic outcomes. The aim is to give teachers back time for instructional planning and direct support of their students.",
    ],
  },
  {
    id: "principle",
    title: "Our Principle: Teacher-in-the-Loop",
    paragraphs: [
      "AGORA is built on one principle: the teacher makes the final academic decision. Automated tools can read handwriting, score essays, and draft quizzes quickly, but they can also make mistakes. The accuracy of text reading depends on how legible the handwriting is and how good the scan or photo is, and automated scoring can be uncertain for unusual or ambiguous answers. Grades affect students’ academic standing, so AGORA does not treat any automated output as final. Every score the system produces is a suggestion, and a score becomes part of the record only when the teacher confirms it.",
      "To make that review practical, AGORA shows teachers where their attention is needed. Words the system reads with low confidence are flagged so the teacher can correct the extracted text before it is scored. Scores the system is unsure about are highlighted for review. Teachers can therefore spend their effort on the uncertain cases instead of rereading every answer from scratch.",
      "The teacher’s control continues after scoring. Teachers can correct, edit, or override any AI score and its feedback. AI-scored essays stay pending until the teacher confirms them, and only confirmed scores reach the E-Class Record. The same rule applies to what students see. A generated quiz is not sent until the teacher approves it, and students can view only results that have been approved. Retention labels follow the same logic. They are system-defined categories based only on grades and attendance, meant to help teachers and administrators notice who may need attention, not to replace their understanding of a student’s circumstances. Students never see them.",
      "This approach follows from the aim of the whole study. AGORA is meant to support teachers and does not replace their professional judgment. It takes on the repetitive work of checking, drafting, computing, and tracking, so teachers have more time for planning lessons and helping their students. By keeping the teacher in the loop, AGORA aims to make assessment faster while keeping the results fair and reliable.",
    ],
  },
  {
    id: "context",
    title: "Research Context",
    paragraphs: [
      "AGORA was developed as a thesis study that follows a developmental research approach. Under this approach, the researchers design and build a working system through a defined software engineering process and then evaluate how well it works. The study is not limited to describing a problem. It delivers a system meant to address it, and then measures how acceptable that system is to the people who would use it.",
      "ACTS Computer College serves as the research setting and institutional context. The study’s requirements and workflows come from the college’s actual practices, gathered through four methods: interviews with teachers, students, college deans, and administrators; observation in classrooms and faculty offices; analysis of existing documents such as traditional class records, syllabi, and manual quizzes; and a survey questionnaire. Using these methods together lets the researchers compare what users say, what they actually do, and what the records show, so that the system reflects real needs and not assumptions.",
      "Although the college grounds the study, AGORA is not meant to be exclusive to it. It is designed as an adaptable system blueprint that other schools can implement to fit their own requirements, such as different grading systems, academic calendars, or assessment formats. For this reason, a college can set its own grading scale and its own retention thresholds. The study also acknowledges a limit: it does not establish how far its underlying assumptions hold for other institutions without modification.",
      "The system is built with the Agile Scrum methodology, using short, time-boxed sprints of two to four weeks. Each sprint starts with planning from a prioritized backlog and ends with a review and testing of the completed work, followed by a retrospective. At the end of every sprint, the researchers gather feedback from teachers, college administrators, and students, and use it to reprioritize the backlog for the next sprint. This feedback loop lets features such as the OCR module, the agentic console, and retention analytics be refined continuously, and not tested only at the end of the project.",
      "Once the system is built, its acceptability is evaluated against the ISO 9126 software quality standard. The standard covers six attributes: functionality, reliability, usability, efficiency, maintainability, and portability. An evaluation instrument aligned with these attributes collects responses from the system’s intended users. Using a recognized standard gives the results a clear structure and makes them easier to compare with other studies. The study also develops an implementation plan for putting AGORA into use at ACTS Computer College.",
    ],
  },
];

const audience = [
  { name: "Super/Master Admin", text: "Registers colleges", img: programmerImg },
  {
    name: "College Admin",
    text: "Manages accounts, catalog, classes, and thresholds",
    img: adminImg,
  },
  {
    name: "Teacher",
    text: "Assessment, instruction, records, and analytics",
    img: teacherImg,
  },
  { name: "Student", text: "Quizzes and approved results", img: studentsImg },
];

const SCHOOL_URL = "https://www.actscc.edu.ph/";

// "!" keeps the green even if a global stylesheet sets a color on links.
const linkClass =
  "font-medium !text-lime-500 underline-offset-2 transition-colors hover:!text-lime-600 hover:underline";

// "AGORA" links to the home page. "ACTS Computer College" links to the school website.
function Highlight({ text }) {
  const parts = text.split(/(AGORA|ACTS Computer College)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part === "AGORA") {
          return (
            <Link key={i} to="/" className={linkClass}>
              {part}
            </Link>
          );
        }
        if (part === "ACTS Computer College") {
          return (
            <a
              key={i}
              href={SCHOOL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              {part}
            </a>
          );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </>
  );
}

const heroText =
  "A thesis presented to the department of computer studies and college dean at ACTS Computer College. AGORA aims to assist teachers and school administrators to fulfill their daily job.";

function SectionTitle({ children }) {
  return (
    <h2 className="w-full max-w-md rounded-sm bg-gray-100 px-5 py-3 text-lg font-semibold text-black">
      {children}
    </h2>
  );
}

export default function About() {
  return (
    <>
      <main className="bg-white text-black">
        {/* Hero */}
        <section className="mx-auto grid max-w-5xl items-center gap-8 px-5 pb-4 pt-10 sm:px-8 md:grid-cols-2 md:pt-14">
          <div className="flex flex-col gap-4">
            <h1 className="text-3xl font-semibold text-lime-500 sm:text-4xl">
              AGORA
            </h1>
            <p className="max-w-xs text-2xl font-semibold leading-snug">
              Assess smarter. Teach faster. Support every student.
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-gray-900">
              <Highlight text={heroText} />
            </p>
          </div>

          <div className="flex justify-center md:justify-end">
            <img
              src={heroImage}
              alt="A robot assistant and a teacher working on laptops"
              className="h-auto w-full max-w-sm"
            />
          </div>
        </section>

        {/* Text sections */}
        <div className="mx-auto flex max-w-4xl flex-col gap-12 px-5 pb-12 pt-8 sm:px-8">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="flex flex-col gap-6">
              <SectionTitle>{s.title}</SectionTitle>

              <div className="flex flex-col gap-5 text-sm leading-relaxed text-gray-900 sm:text-justify">
                {s.subtitle && (
                  <p className="font-semibold text-lime-600">{s.subtitle}</p>
                )}
                {s.paragraphs.map((p, i) => (
                  <p key={i}>
                    <Highlight text={p} />
                  </p>
                ))}
              </div>
            </section>
          ))}

          {/* Who it serves */}
          <section id="audience" className="flex flex-col gap-8">
            <SectionTitle>Who It Serves</SectionTitle>

            <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
              {audience.map((a) => (
                <figure key={a.name} className="flex flex-col gap-4">
                  <div className="flex h-36 items-end justify-center">
                    <img
                      src={a.img}
                      alt=""
                      className="max-h-full w-auto max-w-full object-contain"
                      loading="lazy"
                    />
                  </div>
                  <figcaption className="flex flex-col gap-1">
                    <p className="text-sm font-semibold">{a.name}</p>
                    <p className="text-xs italic leading-relaxed text-gray-800">
                      {a.text}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}