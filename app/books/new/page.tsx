"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { apiUrl } from "@/app/lib/api";

type BookStatus = "want_to_read" | "reading" | "read";
type BookRating = 1 | 2 | 3 | 4 | 5;

export default function NewBookPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [status, setStatus] = useState<BookStatus>("want_to_read");
  const [rating, setRating] = useState<BookRating | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        title: title.trim(),
        author: author.trim(),
        status,
        rating: status === "read" ? rating : null,
      };

      const url = apiUrl("/books");
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const message = await res.text();
        throw new Error(
          `Failed to create book at ${url}: ${res.status} ${res.statusText}${
            message ? ` - ${message}` : ""
          }`
        );
      }

      router.push("/books");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error creating book");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleStatusChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const nextStatus = e.target.value as BookStatus;
    setStatus(nextStatus);

    if (nextStatus !== "read") {
      setRating(null);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            Add New Book
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Fill out the form below to create a new book entry.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="title"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Title
            </label>
            <input
              id="title"
              name="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter book title"
              required
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
            />
          </div>

          <div>
            <label
              htmlFor="author"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Author
            </label>
            <input
              id="author"
              name="author"
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Enter author name"
              required
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
            />
          </div>

          <div>
            <label
              htmlFor="status"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Status
            </label>
            <select
              id="status"
              name="status"
              value={status}
              onChange={handleStatusChange}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
            >
              <option value="want_to_read">Want to Read</option>
              <option value="reading">Reading</option>
              <option value="read">Read</option>
            </select>
          </div>

          {status === "read" && (
            <div>
              <label
                htmlFor="rating"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Rating
              </label>
              <select
                id="rating"
                name="rating"
                value={rating ?? ""}
                onChange={(e) =>
                  setRating(
                    e.target.value ? (Number(e.target.value) as BookRating) : null
                  )
                }
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
              >
                <option value="" disabled>
                  Select a rating
                </option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || (status === "read" && rating === null)}
            className="inline-flex w-full items-center justify-center rounded-xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 focus:outline-none focus:ring-4 focus:ring-sky-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Creating..." : "Submit"}
          </button>
        </form>
      </div>
    </main>
  );
}
