import React from "react";
import Navbar from "../components/navbar";

export default function Features() {
  return (
    <>
      <Navbar />
      <main className="flex min-h-[70vh] items-center justify-center px-4">
        <h1 className="text-center text-4xl font-bold tracking-tight text-black sm:text-5xl">
          Features Page
        </h1>
      </main>
    </>
  );
}