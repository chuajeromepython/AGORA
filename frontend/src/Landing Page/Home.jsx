import React from "react";
import { Link } from "react-router-dom";

// Animation
import heroAnimation from "../../assets/animations/Heo-Animation.svg";

// Tech stack logos
import reactLogo from "../../assets/static_images/React_LOGO.png";
import fastApiLogo from "../../assets/static_images/FastAPI_LOGO.png";
import nodeLogo from "../../assets/static_images/NodeJS_LOGO.png";
import huggingFaceLogo from "../../assets/static_images/HuggingFace_LOGO.png";
import cloudflareLogo from "../../assets/static_images/CloudFlare_LOGO.png";
import ollamaLogo from "../../assets/static_images/Ollama_LOGO.png";
import dockerLogo from "../../assets/static_images/Docker_LOGO (2).png";
import langGraphLogo from "../../assets/static_images/LangGraph_LOGO.png";

// Feature card images
import aiAssistedImg from "../../assets/static_images/AI-Assisted.png";
import automationImg from "../../assets/static_images/Automation.png";
import unifiedImg from "../../assets/static_images/Unified.png";
import userFriendlyImg from "../../assets/static_images/User-Friendly.png";
import harmonyImg from "../../assets/static_images/Harmony.png";
import ocrImg from "../../assets/static_images/OCR-based.png";

// CTA banner image
import bottomAsset from "../../assets/static_images/bottom_asset.png";
import ContactSection from "./ContactSection";

const techStack = [
  { name: "React", src: reactLogo },
  { name: "FastAPI", src: fastApiLogo },
  { name: "Node.js", src: nodeLogo },
  { name: "Hugging Face", src: huggingFaceLogo },
  { name: "Cloudflare", src: cloudflareLogo },
  { name: "Ollama", src: ollamaLogo },
  { name: "Docker", src: dockerLogo },
  { name: "LangGraph", src: langGraphLogo },
];

const features = [
  {
    title: "AI-Assisted",
    img: aiAssistedImg,
    tone: "lime",
    text: "Language models draft quizzes and lesson plans and score written answers, but every score stays a suggestion until the teacher confirms it.",
  },
  {
    title: "Automation",
    img: automationImg,
    tone: "gray",
    text: "Routine tasks like checking sheets, sending quizzes, computing grades, and updating analytics run on their own from a plain-language request.",
  },
  {
    title: "Unified",
    img: unifiedImg,
    tone: "lime",
    text: "Assessment, quiz generation, lesson planning, grade records, and analytics sit together in one platform with one database.",
  },
  {
    title: "User-Friendly",
    img: userFriendlyImg,
    tone: "gray",
    text: "Teachers ask in everyday language instead of writing technical prompts, with clear on-screen guides and key functions within three clicks.",
  },
  {
    title: "Harmony",
    img: harmonyImg,
    tone: "lime",
    text: "Every module and role works as one connected flow, so scores from every source land in the E-Class Record and feed analytics and retention insights.",
  },
  {
    title: "OCR-Based",
    img: ocrImg,
    tone: "gray",
    text: "Handwritten answers on scanned or photographed sheets are read through optical character recognition, so paper assessments can be checked digitally.",
  },
];

function ArrowCircle({ dark = false }) {
  return (
    <span
      className={`flex h-6 w-6 items-center justify-center rounded-full ${dark ? "bg-green-900" : "bg-lime-300"
        }`}
      aria-hidden="true"
    >
      <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
        <path
          d="M3 11 11 3M5 3h6v6"
          stroke={dark ? "#B6F069" : "#14532d"}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function UsersIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="7" r="3" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M4 16c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Home() {
  return (
    <main className="bg-white text-black">
      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-10 pt-10 sm:px-6 md:grid-cols-2 lg:px-8 lg:pt-16">
        <div>
          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            The <span className="text-lime-500">A</span>gentic{" "}
            <span className="text-lime-500">G</span>enerator and{" "}
            <span className="text-lime-500">O</span>CR-based{" "}
            <span className="text-lime-500">R</span>ecognition{" "}
            <span className="text-lime-500">A</span>ssistant.
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-gray-700 sm:text-base">
            OCR-Based Checking Assistant and an Agentic Console for assessment
            automation, AI-Assisted Learning Plan Generation and Student
            Retention Analytics.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/features"
              className="inline-flex items-center gap-3 rounded-lg bg-green-900 px-5 py-3 text-sm font-semibold text-white! hover:text-white! transition-colors hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2"
            >
              Explore Features
              <ArrowCircle />
            </Link>
            <Link
              to="/team"
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-black! hover:text-black! transition-colors hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2"
            >
              <UsersIcon />
              Meet the Team
            </Link>
          </div>
        </div>

        <div className="flex justify-center md:justify-end">
          <img
            src={heroAnimation}
            alt="Teacher working at a desk with the AGORA assistant"
            className="w-full max-w-md md:max-w-lg"
          />
        </div>
      </section>

      {/* Tech stack strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 rounded-2xl bg-gray-100 px-6 py-5 sm:justify-between">
          {techStack.map((t) => (
            <img
              key={t.name}
              src={t.src}
              alt={t.name}
              className="h-6 w-auto object-contain sm:h-7"
              loading="lazy"
            />
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-block rounded-md bg-lime-300 px-3 py-1 text-xs font-semibold text-green-900">
            AGORA
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            Your Institution&rsquo;s Accessible Agentic Assistant
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Explore what the system has to offer.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <article
              key={f.title}
              className={`flex flex-col rounded-2xl border p-6 ${f.tone === "lime"
                ? "border-lime-400 bg-lime-200"
                : "border-gray-200 bg-gray-50"
                }`}
            >
              <img
                src={f.img}
                alt=""
                className="h-16 w-16 object-contain"
                loading="lazy"
              />
              <h3 className="mt-4 text-base font-bold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-800">
                {f.text}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* CTA banner */}
      <section className="mx-auto max-w-5xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="grid items-center gap-5 overflow-hidden rounded-2xl border-2 border-green-500 bg-green-900 p-5 text-white sm:p-7 md:grid-cols-[1fr_auto]">
          <div>
            <h2 className="text-xl font-bold leading-tight sm:text-2xl">
              Join Your Institution To Benefit From This Project
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-green-100">
              Register your institution by clicking the button below. Prepare
              important documents to verify your identity.
            </p>
            <Link
              to="/request-access"
              className="mt-5 inline-flex items-center gap-3 rounded-lg bg-lime-300 px-4 py-2.5 text-sm font-semibold text-green-950! hover:text-green-950! transition-colors hover:bg-lime-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-green-900"
            >
              Request Access
              <ArrowCircle dark />
            </Link>
          </div>

          <div className="flex justify-center md:justify-end">
            <img
              src={bottomAsset}
              alt=""
              className="h-auto w-28 sm:w-36 md:w-40"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      <ContactSection />
    </main>
  );
}