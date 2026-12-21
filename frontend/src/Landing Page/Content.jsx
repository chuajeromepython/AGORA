import React from "react";
import { Link } from "react-router-dom";

// Temporary animation (swap this one line to try Animation2.svg or Animation3.svg)
import heroImage from "../../assets/animations/Animation4.svg";

export default function Content() {
  return (
    <main className="bg-white text-black">
      <section className="mx-auto grid min-h-[70vh] max-w-5xl items-center gap-10 px-5 py-12 sm:px-8 md:grid-cols-2">
        <div className="flex flex-col items-start gap-5">
          <span className="rounded-full bg-lime-100 px-3 py-1 text-xs font-semibold text-lime-800">
            Coming soon
          </span>

          <h1 className="text-4xl font-semibold text-lime-500 sm:text-5xl">
            Content
          </h1>

          <p className="max-w-sm text-xl font-semibold leading-snug sm:text-2xl">
            How AGORA works, how it is built, and the research behind it.
          </p>

          <p className="max-w-sm text-sm leading-relaxed text-gray-700">
            This page is still being prepared. Soon you will find the teacher
            workflow, system diagrams, the technology stack and the research
            documents here.
          </p>

          <Link
            to="/features"
            className="inline-flex items-center gap-2 rounded-lg bg-green-900 px-5 py-3 text-sm font-semibold text-white! shadow-sm transition-all hover:-translate-y-0.5 hover:bg-green-800 hover:text-white! active:translate-y-0 active:scale-95 active:bg-green-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2"
          >
            Explore Features
          </Link>
        </div>

        <div className="flex justify-center md:justify-end">
          <div className="flex h-64 w-full max-w-sm items-center justify-center sm:h-80">
            <img
              src={heroImage}
              alt="Illustration for the Content page"
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      </section>
    </main>
  );
}