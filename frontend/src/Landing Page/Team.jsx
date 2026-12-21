import React from "react";
import { Link } from "react-router-dom";

// Hero illustration (swap this one line to try Animation2.svg or Animation4.svg)
import heroImage from "../../assets/animations/Animation3.svg";

// Member photos
import jeromePhoto from "../../assets/groupmembers/GM-Jerome_Chua.jpg";
import lucillePhoto from "../../assets/groupmembers/GM-Lucille_Torres.png";
import ajPhoto from "../../assets/groupmembers/GM-AJ_Anciete.jpg";
import emersonPhoto from "../../assets/groupmembers/GM-Emerson_Abua.jpg";
import ericsonPhoto from "../../assets/groupmembers/GM-Ericson_Malabag.jpg";
import aijayPhoto from "../../assets/groupmembers/GM-Aijay_Bombay.jpg";
import jonathanPhoto from "../../assets/groupmembers/GM-Jonathan_Algunas.jpg";

const SCHOOL_URL = "https://www.actscc.edu.ph/";

// "!" keeps the color even if a global stylesheet sets a color on links.
const greenLink =
  "font-medium !text-lime-500 underline-offset-2 transition-colors hover:!text-lime-600 hover:underline";

const members = [
  {
    name: "Jerome S. Chua",
    photo: jeromePhoto,
    roles: ["Lead Developer", "Database Master", "Assistant Project Manager"],
    email: "chuajerome583@gmail.com",
  },
  {
    name: "Lucille R. Torres",
    photo: lucillePhoto,
    roles: ["Project Manager", "Figma Designer", "Frontend Developer", "QA Lead"],
    email: "rebenquelucille@gmail.com",
  },
  {
    name: "Lovely AJ C. Anciete",
    photo: ajPhoto,
    roles: ["Documentor", "System Analyst"],
    email: "ajaniciete10@gmail.com",
  },
  {
    name: "Emerson A. Abua",
    photo: emersonPhoto,
    roles: ["Documentor", "System Analyst"],
    email: "emersonabua014@gmail.com",
  },
  {
    name: "Ericson A. Malabag",
    photo: ericsonPhoto,
    roles: ["Documentor", "System Analyst"],
    email: "ericmalabag1@gmail.com",
  },
  {
    name: "Aijay L. Bombay",
    photo: aijayPhoto,
    roles: ["Documentor", "System Analyst"],
    email: "aijaybombay2@gmail.com",
  },
  {
    name: "Jonathan C. Algunas",
    photo: jonathanPhoto,
    roles: ["Documentor", "System Analyst"],
    email: "jonathanalgunas12@gmail.com",
  },
];

function MemberCard({ name, photo, roles, email }) {
  return (
    <article className="flex items-center gap-5 rounded-2xl border border-gray-200 bg-white p-4 transition-shadow hover:shadow-md">
      <img
        src={photo}
        alt={`Portrait of ${name}`}
        className="h-40 w-32 shrink-0 rounded-xl border border-gray-300 object-cover object-top"
        loading="lazy"
      />

      <div className="flex min-w-0 flex-col gap-3">
        <h2 className="text-lg font-semibold leading-snug">{name}</h2>

        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-lime-600">
            Role
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {roles.map((r) => (
              <li
                key={r}
                className="rounded-full bg-lime-100 px-2.5 py-1 text-xs font-medium text-green-900"
              >
                {r}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-lime-600">
            Email Address
          </p>
          <a
            href={`mailto:${email}`}
            className="break-all text-sm !text-gray-900 hover:!text-lime-600 hover:underline"
          >
            {email}
          </a>
        </div>
      </div>
    </article>
  );
}

export default function Team() {
  return (
    <main className="bg-white text-black">
      {/* Hero */}
      <section className="mx-auto grid max-w-5xl items-center gap-8 px-5 pb-6 pt-10 sm:px-8 md:grid-cols-2 md:pt-14">
        <div className="flex flex-col gap-4">
          <h1 className="text-3xl font-semibold sm:text-4xl">
            The <span className="text-lime-500">TEAM</span>
          </h1>
          <p className="text-xl font-semibold leading-snug">
            The people behind{" "}
            <Link to="/" className={greenLink}>
              AGORA
            </Link>
          </p>
          <p className="max-w-sm text-sm leading-relaxed text-gray-900">
            A team of computer science students at{" "}
            <a
              href={SCHOOL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={greenLink}
            >
              ACTS Computer College
            </a>{" "}
            building tools to give teachers their time back.
          </p>
        </div>

        <div className="flex justify-center md:justify-end">
          <img
            src={heroImage}
            alt="Illustration of a person working at a computer"
            className="h-auto w-full max-w-xs md:max-w-sm"
          />
        </div>
      </section>

      {/* Members */}
      <section className="mx-auto max-w-5xl px-5 pb-16 pt-8 sm:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {members.map((m) => (
            <MemberCard key={m.email} {...m} />
          ))}
        </div>
      </section>
    </main>
  );
}