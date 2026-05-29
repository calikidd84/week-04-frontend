"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { apiUrl } from "@/app/lib/api";

interface Book {
  id: number;
  title: string;
  author: string;
  status: string;
  rating: number | null;
}

export default function BooksPage() {
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadBooks() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(apiUrl("/books"));

        if (!response.ok) {
          throw new Error(
            `Failed to load books: ${response.status} ${response.statusText}`
          );
        }

        const data = (await response.json()) as Book[];
        setBooks(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "An unexpected error occurred while fetching books."
        );
      } finally {
        setLoading(false);
      }
    }

    loadBooks();
  }, []);

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
              Books
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Browse the latest book collection from the API.
            </p>
          </div>

          <Link
            href="/books/new"
            className="inline-flex items-center justify-center rounded-xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-700"
          >
            Add Book
          </Link>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <p className="text-sm text-slate-600">Loading books...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        ) : books.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <p className="text-sm text-slate-600">No books found.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <article
                key={book.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-xl font-semibold text-slate-900">
                    {book.title}
                  </h2>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-700">
                    {book.status}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <p>
                    <span className="font-medium text-slate-800">Author:</span>{" "}
                    {book.author}
                  </p>
                  <p>
                    <span className="font-medium text-slate-800">Rating:</span>{" "}
                    {book.rating ?? "—"}
                  </p>
                  <p>
                    <span className="font-medium text-slate-800">ID:</span>{" "}
                    {book.id}
                  </p>
                </div>

                <div className="mt-6">
                  <Link
                    href={`/books/${book.id}`}
                    className="inline-flex w-full items-center justify-center rounded-xl bg-sky-100 px-4 py-3 text-sm font-semibold text-sky-700 transition hover:bg-sky-200"
                  >
                    View Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}