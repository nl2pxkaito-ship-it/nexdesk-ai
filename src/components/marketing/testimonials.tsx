"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";

type Testimonial = {
  id: string;
  name: string;
  role: string | null;
  content: string;
  rating: number;
  createdAt: string;
};

export function TestimonialsSection() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [content, setContent] = useState("");
  const [role, setRole] = useState("");
  const [rating, setRating] = useState(5);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadTestimonials() {
    setLoading(true);
    try {
      const response = await fetch("/api/testimonials", { cache: "no-store" });
      if (!response.ok) throw new Error("Impossible de charger les avis.");
      const data = (await response.json()) as {
        testimonials: Testimonial[];
        canReview: boolean;
        isAuthenticated: boolean;
      };
      setTestimonials(data.testimonials);
      setCanReview(data.canReview);
      setIsAuthenticated(data.isAuthenticated);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTestimonials();
  }, []);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, role, rating }),
      });
      const data = (await response.json()) as {
        testimonial?: Testimonial;
        error?: string | { fieldErrors?: Record<string, string[]> };
      };
      const newTestimonial = data.testimonial;
      if (!response.ok || !newTestimonial) {
        const message =
          typeof data.error === "string"
            ? data.error
            : "Vérifie ton avis et réessaie.";
        throw new Error(message);
      }

      setTestimonials((current) => [newTestimonial, ...current].slice(0, 6));
      setCanReview(false);
      setShowForm(false);
      setContent("");
      setRole("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12 text-center"
        >
          <div className="mb-4 inline-block rounded-full border border-red-500/30 bg-red-500/10 px-4 py-1.5 text-sm text-red-400">
            Avis
          </div>
          <h2 className="mb-4 text-4xl font-bold md:text-5xl">
            Ce qu’en pense <span className="text-gradient">la communauté</span>
          </h2>
        </motion.div>

        {loading ? (
          <p className="text-center text-sm text-white/50">Chargement des avis…</p>
        ) : testimonials.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <motion.article
                key={testimonial.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition-all hover:border-red-500/30"
              >
                <div className="mb-4 flex gap-1" aria-label={`Note : ${testimonial.rating} sur 5`}>
                  {Array.from({ length: 5 }, (_, starIndex) => (
                    <Star
                      key={starIndex}
                      className={`h-4 w-4 ${
                        starIndex < testimonial.rating
                          ? "fill-red-500 text-red-500"
                          : "text-white/20"
                      }`}
                    />
                  ))}
                </div>
                <p className="mb-6 text-sm leading-relaxed text-white/80">
                  “{testimonial.content}”
                </p>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-red-900 font-semibold text-white">
                    {testimonial.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{testimonial.name}</div>
                    {testimonial.role && (
                      <div className="text-xs text-white/50">{testimonial.role}</div>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <p className="text-center text-white/60">
            Pas encore d’avis. Connecte-toi pour être le premier.
          </p>
        )}

        <div className="mt-10 flex flex-col items-center gap-3">
          {canReview && (
            <Button onClick={() => setShowForm((visible) => !visible)}>
              {showForm ? "Annuler" : "Laisser un avis"}
            </Button>
          )}
          {!isAuthenticated && !loading && (
            <Link
              href="/login?callbackUrl=%2F"
              className="text-sm text-red-300 underline underline-offset-4"
            >
              Connecte-toi pour laisser un avis
            </Link>
          )}
          {isAuthenticated && !canReview && !loading && testimonials.length > 0 && (
            <p className="text-sm text-white/50">
              Tu as déjà envoyé ton avis. Un seul avis est autorisé par compte.
            </p>
          )}

          {showForm && canReview && (
            <form
              onSubmit={submitReview}
              className="mt-3 w-full max-w-xl space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6"
            >
              <label className="block space-y-2 text-sm">
                <span>Ton avis (15 à 500 caractères)</span>
                <textarea
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  minLength={15}
                  maxLength={500}
                  required
                  rows={4}
                  className="w-full resize-y rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                />
              </label>
              <label className="block space-y-2 text-sm">
                <span>Ton métier ou statut (facultatif)</span>
                <input
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  maxLength={80}
                  className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                />
              </label>
              <div>
                <span className="block text-sm">Ta note</span>
                <div className="mt-2 flex gap-1">
                  {Array.from({ length: 5 }, (_, index) => (
                    <button
                      key={index}
                      type="button"
                      aria-label={`${index + 1} étoile${index ? "s" : ""}`}
                      aria-pressed={rating === index + 1}
                      onClick={() => setRating(index + 1)}
                    >
                      <Star
                        className={`h-6 w-6 ${
                          index < rating
                            ? "fill-red-500 text-red-500"
                            : "text-white/30"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-xs text-white/50">
                Ton nom de compte et ton avis seront visibles publiquement.
              </p>
              {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
              <Button type="submit" disabled={submitting}>
                {submitting ? "Envoi…" : "Publier mon avis"}
              </Button>
            </form>
          )}
          {error && !showForm && <p role="alert" className="text-sm text-red-400">{error}</p>}
        </div>
      </div>
    </section>
  );
}
