"use client";

import { use, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type BookStatus = "want_to_read" | "reading" | "read";
type BookRating = 1 | 2 | 3 | 4 | 5;

type Book = {
  id: number;
  title: string;
  author: string;
  status: BookStatus;
  rating: number | null;
};

export default function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { id: idParam } = use(params);
  const id = Number(idParam);

  const baseUrl = useMemo(
    () =>
      process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
      "http://localhost:8000",
    []
  );

  const [book, setBook] = useState<Book | null>(null);
  const [selectedRating, setSelectedRating] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isMarkingRead, setIsMarkingRead] = useState(false);
  const [isUpdatingRating, setIsUpdatingRating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    async function fetchBook() {
      if (Number.isNaN(id)) {
        setError("Invalid book id.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${baseUrl}/books/${id}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (!res.ok) {
          throw new Error(`Failed to fetch book: ${res.status}`);
        }

        const data: Book = await res.json();
        setBook(data);
        setSelectedRating(data.rating ? String(data.rating) : "");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load book details."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchBook();
  }, [id, baseUrl]);

  async function handleMarkAsRead() {
    if (!book || book.status === "read") return;

    try {
      setIsMarkingRead(true);
      setError("");

      const res = await fetch(`${baseUrl}/books/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "read",
          rating: null,
        }),
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`Failed to update book: ${res.status} ${text}`);
      }

      const updatedBook: Book = await res.json();
      setBook(updatedBook);
      setSelectedRating(updatedBook.rating ? String(updatedBook.rating) : "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to mark book as read."
      );
    } finally {
      setIsMarkingRead(false);
    }
  }

  async function handleUpdateRating() {
    if (!book || book.status !== "read" || !selectedRating) return;

    try {
      setIsUpdatingRating(true);
      setError("");

      const res = await fetch(`${baseUrl}/books/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "read",
          rating: Number(selectedRating) as BookRating,
        }),
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`Failed to update rating: ${res.status} ${text}`);
      }

      const updatedBook: Book = await res.json();
      setBook(updatedBook);
      setSelectedRating(updatedBook.rating ? String(updatedBook.rating) : "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update rating."
      );
    } finally {
      setIsUpdatingRating(false);
    }
  }

  async function handleDelete() {
    if (!book) return;

    const confirmed = window.confirm(
      `Delete "${book.title}" by ${book.author}?`
    );

    if (!confirmed) return;

    try {
      setIsDeleting(true);
      setError("");

      const res = await fetch(`${baseUrl}/books/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`Failed to delete book: ${res.status} ${text}`);
      }

      router.push("/books");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete book.");
      setIsDeleting(false);
    }
  }

  function formatStatus(status: BookStatus) {
    switch (status) {
      case "want_to_read":
        return "Want to Read";
      case "reading":
        return "Reading";
      case "read":
        return "Read";
      default:
        return status;
    }
  }

  function statusBadgeClasses(status: BookStatus) {
    switch (status) {
      case "want_to_read":
        return "bg-amber-100 text-amber-800";
      case "reading":
        return "bg-blue-100 text-blue-800";
      case "read":
        return "bg-emerald-100 text-emerald-800";
      default:
        return "bg-slate-100 text-slate-800";
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-100 px-4 py-10">
        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm text-slate-600">Loading book details...</p>
        </div>
      </main>
    );
  }

  if (error && !book) {
    return (
      <main className="min-h-screen bg-slate-100 px-4 py-10">
        <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-900">Book Details</h1>
          <p className="mt-4 text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => router.push("/books")}
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Back to Books
          </button>
        </div>
      </main>
    );
  }

  if (!book) {
    return (
      <main className="min-h-screen bg-slate-100 px-4 py-10">
        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm text-slate-600">Book not found.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm text-slate-500">ID #{book.id}</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
              {book.title}
            </h1>
            <p className="mt-2 text-base text-slate-600">by {book.author}</p>
          </div>

          <span
            className={`inline-flex w-fit rounded-full px-3 py-1 text-sm font-medium ${statusBadgeClasses(
              book.status
            )}`}
          >
            {formatStatus(book.status)}
          </span>
        </div>

        <div className="mt-8 grid gap-4 rounded-2xl bg-slate-50 p-6 sm:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-slate-500">Status</p>
            <p className="mt-1 text-base text-slate-900">
              {formatStatus(book.status)}
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-slate-500">Rating</p>
            <p className="mt-1 text-base text-slate-900">
              {book.rating ?? "Not rated"}
            </p>
          </div>
        </div>

        {book.status === "read" && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-lg font-semibold text-slate-900">Update Rating</h2>
            <p className="mt-1 text-sm text-slate-600">
              Set a rating from 1 to 5 for this book.
            </p>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <select
                value={selectedRating}
                onChange={(e) => setSelectedRating(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-100 sm:max-w-xs"
              >
                <option value="">Select rating</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5</option>
              </select>

              <button
                type="button"
                onClick={handleUpdateRating}
                disabled={!selectedRating || isUpdatingRating || isDeleting}
                className="inline-flex items-center justify-center rounded-xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isUpdatingRating ? "Saving..." : "Save Rating"}
              </button>
            </div>
          </div>
        )}

        {error && <p className="mt-6 text-sm text-red-600">{error}</p>}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleMarkAsRead}
            disabled={
              book.status === "read" || isMarkingRead || isDeleting || isUpdatingRating
            }
            className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isMarkingRead
              ? "Updating..."
              : book.status === "read"
              ? "Already Read"
              : "Mark as Read"}
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting || isMarkingRead || isUpdatingRating}
            className="inline-flex items-center justify-center rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>

          <button
            type="button"
            onClick={() => router.push("/books")}
            disabled={isDeleting}
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Back to Books
          </button>
        </div>
      </div>
    </main>
  );
}