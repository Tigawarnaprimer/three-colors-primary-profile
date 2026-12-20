
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Article = {
  id: number;
  judul: string;
  slug: string;
  kategori: string;
  tanggal: string;
  ringkasan: string;
  isi: string;
  gambar_url: string | null;
  status: "Aktif" | "Nonaktif";
};

const ARTICLES_PER_PAGE = 6;

export default function ArtikelPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    loadArticles();
  }, []);

  async function loadArticles() {
    setLoading(true);

    const { data, error } = await supabase
      .from("artikel")
      .select(
        "id, judul, slug, kategori, tanggal, ringkasan, isi, gambar_url, status"
      )
      .eq("status", "Aktif")
      .order("tanggal", { ascending: false });

    if (error) {
      console.error("Gagal mengambil data artikel:", error);
      setArticles([]);
    } else {
      setArticles((data ?? []) as Article[]);
    }

    setCurrentPage(1);
    setLoading(false);
  }

  function formatDate(date: string) {
    if (!date) return "";

    const [year, month, day] = date.split("-");

    const monthNames = [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ];

    return `${Number(day)} ${monthNames[Number(month) - 1]} ${year}`;
  }

  // =========================
  // PAGINATION
  // =========================

  const totalPages = Math.ceil(articles.length / ARTICLES_PER_PAGE);

  const startIndex = (currentPage - 1) * ARTICLES_PER_PAGE;

  const currentArticles = articles.slice(
    startIndex,
    startIndex + ARTICLES_PER_PAGE
  );

  return (
    <main className="pt-20 bg-white">

      {/* ================= HERO ARTIKEL ================= */}
      <section className="relative overflow-hidden bg-white">

        {/* BACKGROUND IMAGE */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/images/bg.jpg')",
          }}
        />

        {/* CONTENT */}
        <div
          className="
            relative
            mx-auto
            max-w-6xl
            px-6
            py-24
            md:py-28
            lg:px-8
          "
        >
          <div className="max-w-4xl">

            {/* LABEL */}
            <div className="flex items-center gap-4">
              <span className="h-[3px] w-16 bg-yellow-400" />

              <p
                className="
                  text-sm
                  font-bold
                  uppercase
                  tracking-[0.25em]
                  text-yellow-400
                  md:text-base
                "
              >
                Artikel
              </p>
            </div>

            {/* HEADING */}
            <h1
              className="
                mt-7
                max-w-5xl
                text-4xl
                font-bold
                leading-[1.08]
                tracking-tight
                text-white
                md:text-5xl
                lg:text-6xl
              "
            >
              Informasi Seputar
              <span className="block text-yellow-400">
                Industri Tekstil
              </span>
            </h1>

            {/* DESCRIPTION */}
            <p
              className="
                mt-7
                max-w-3xl
                text-base
                leading-8
                text-white
                md:text-lg
                lg:text-xl
              "
            >
              Temukan informasi dan wawasan mengenai pewarna tekstil, bahan kimia
              tekstil, serta perkembangan industri tekstil.
            </p>

          </div>
        </div>
      </section>

      {/* ================= ARTIKEL ================= */}
      <section className="py-16 md:py-20">
        <div className="max-w-6xl mx-auto px-6 lg:px-8">

          <div className="mb-10">
            <p className="text-blue-700 text-sm font-semibold tracking-[0.15em] uppercase">
              Wawasan
            </p>

            <h2 className="mt-2 text-2xl md:text-3xl font-bold text-blue-950">
              Artikel Terbaru
            </h2>
          </div>

          {/* ================= LOADING ================= */}
          {loading && (
            <div className="py-16 text-center">
              <div className="w-8 h-8 mx-auto border-2 border-blue-100 border-t-blue-700 rounded-full animate-spin" />

              <p className="mt-4 text-sm text-gray-400">
                Memuat artikel...
              </p>
            </div>
          )}

          {/* ================= EMPTY ================= */}
          {!loading && articles.length === 0 && (
            <div className="py-16 text-center border border-gray-200 rounded-2xl bg-gray-50">
              <div className="w-14 h-14 mx-auto rounded-full bg-blue-50 flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-blue-300"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 5.5A2.5 2.5 0 016.5 3H20v17H6.5A2.5 2.5 0 014 17.5v-12z"
                  />

                  <path
                    strokeLinecap="round"
                    d="M4 17.5A2.5 2.5 0 016.5 15H20"
                  />
                </svg>
              </div>

              <h3 className="mt-4 text-base font-bold text-gray-700">
                Belum ada artikel
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                Artikel terbaru akan ditampilkan di halaman ini.
              </p>
            </div>
          )}

          {/* ================= ARTICLE GRID ================= */}
          {!loading && articles.length > 0 && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {currentArticles.map((article) => (
                  <article
                    key={article.id}
                    className="group bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                  >

                    {/* IMAGE */}
                    <Link href={`/artikel/${article.slug}`}>
                      <div className="relative h-56 overflow-hidden bg-gray-100">
                        {article.gambar_url ? (
                          <img
                            src={article.gambar_url}
                            alt={article.judul}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <div className="text-center">
                              <svg
                                className="w-8 h-8 mx-auto text-gray-300"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                              >
                                <rect
                                  x="3"
                                  y="3"
                                  width="18"
                                  height="18"
                                  rx="2"
                                />

                                <circle
                                  cx="8.5"
                                  cy="8.5"
                                  r="1.5"
                                />

                                <path d="M21 15l-5-5L5 21" />
                              </svg>

                              <p className="mt-2 text-xs text-gray-400">
                                Tidak ada gambar
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </Link>

                    {/* CONTENT */}
                    <div className="p-6">
                      <div className="flex items-center gap-3 text-xs mb-4">
                        <span className="text-blue-700 font-semibold">
                          {article.kategori}
                        </span>

                        <span className="text-gray-400">
                          {formatDate(article.tanggal)}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-blue-950 leading-snug group-hover:text-blue-700 transition-colors">
                        {article.judul}
                      </h3>

                      <p className="mt-3 text-sm text-gray-600 leading-6 line-clamp-3">
                        {article.ringkasan}
                      </p>

                      <Link
                        href={`/artikel/${article.slug}`}
                        className="inline-flex items-center mt-5 text-sm font-semibold text-blue-700 hover:text-blue-900 transition"
                      >
                        Baca Selengkapnya

                        <span className="ml-2 transition-transform group-hover:translate-x-1">
                          →
                        </span>
                      </Link>
                    </div>
                  </article>
                ))}
              </div>

              {/* ================= PAGINATION ================= */}
              {totalPages > 1 && (
                <div className="mt-12 flex flex-wrap justify-center items-center gap-2">

                  {/* PREVIOUS */}
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={currentPage === 1}
                    className="px-4 py-2 text-sm font-semibold rounded-lg border border-gray-200 text-gray-600 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    Sebelumnya
                  </button>

                  {/* PAGE NUMBERS */}
                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  ).map((page) => (
                    <button
                      key={page}
                      onClick={() => {
                        setCurrentPage(page);
                        window.scrollTo({
                          top: 0,
                          behavior: "smooth",
                        });
                      }}
                      aria-label={`Halaman ${page}`}
                      aria-current={
                        currentPage === page ? "page" : undefined
                      }
                      className={`w-10 h-10 rounded-lg text-sm font-semibold transition ${
                        currentPage === page
                          ? "bg-blue-700 text-white shadow-md"
                          : "bg-white border border-gray-200 text-gray-600 hover:bg-blue-50 hover:text-blue-700"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  {/* NEXT */}
                  <button
                    onClick={() => {
                      setCurrentPage((prev) =>
                        Math.min(prev + 1, totalPages)
                      );
                      window.scrollTo({
                        top: 0,
                        behavior: "smooth",
                      });
                    }}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 text-sm font-semibold rounded-lg border border-gray-200 text-gray-600 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    Selanjutnya
                  </button>

                </div>
              )}

              {/* ARTICLE INFORMATION */}
              <p className="mt-5 text-center text-sm text-gray-400">
                Menampilkan {startIndex + 1}–
                {Math.min(startIndex + ARTICLES_PER_PAGE, articles.length)} dari{" "}
                {articles.length} artikel
              </p>
            </>
          )}

        </div>
      </section>
    </main>
  );
}
