"use client";

import { useEffect, useState } from "react";

import { apiUrl } from "@/app/lib/api";

interface Book {
  id: number;
  title: string;
  author: string;
  status: string;
  rating: number | null;
}

export default function BooksPage() {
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
          throw new Error(`Failed to load books: ${response.status} ${response.statusText}`);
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
    <main className="min-h-screen bg-slate-50 py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-slate-900">Books</h1>
          <p className="mt-2 text-slate-600">Browse the latest book collection from the API.</p>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-lg text-slate-700 shadow-sm">
            Loading books...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center text-lg text-rose-900 shadow-sm">
            {error}
          </div>
        ) : books.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-lg text-slate-700 shadow-sm">
            No books found.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {books.map((book) => (
              <article
                key={book.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-4 flex items-center justify-between gap-4">
                  <h2 className="text-xl font-semibold text-slate-900">{book.title}</h2>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
                    {book.status}
                  </span>
                </div>
                <p className="text-sm text-slate-600">Author: {book.author}</p>
                <div className="mt-6 flex items-center justify-between gap-3 text-sm text-slate-700">
                  <span className="rounded-2xl bg-slate-100 px-3 py-2">Rating: {book.rating ?? "—"}</span>
                  <span className="text-slate-500">ID: {book.id}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
