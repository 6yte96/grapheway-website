"use client";

import { useEffect, useRef, useState } from "react";
import { USE_CASES, USE_CASE_FILTERS } from "./data";
import { ArrowLeft, ArrowRight, CheckIcon } from "./icons";

type Filter = (typeof USE_CASE_FILTERS)[number];

export function UseCases() {
  const [filter, setFilter] = useState<Filter>("All");
  const trackRef = useRef<HTMLDivElement>(null);
  const filtered =
    filter === "All"
      ? USE_CASES
      : USE_CASES.filter((item) => item.category === filter);

  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0, behavior: "auto" });
  }, [filter]);

  const scroll = (direction: "left" | "right") => {
    const track = trackRef.current;
    if (!track) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({
      left: direction === "left" ? -380 : 380,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return (
    <section className="dev-section dev-section--ruled" id="use-cases" aria-labelledby="use-cases-title">
      <div className="dev-wrap">
        <div className="dev-section__head dev-section__head--wide">
          <div>
            <p className="dev-eyebrow">
              <span className="dev-eyebrow__slash">/</span> use cases
            </p>
            <h2 className="dev-h2" id="use-cases-title">
              One graph. Many front doors.
            </h2>
          </div>
          <p className="dev-body dev-section__lede">
            The same primitives cover docs, commerce, APIs and agent tooling. These
            are implementation patterns, not customer claims.
          </p>
        </div>

        <div className="dev-usecases__bar">
          <div className="dev-filters" role="group" aria-label="Filter use cases">
            {USE_CASE_FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                className={filter === item ? "is-active" : ""}
                onClick={() => setFilter(item)}
                aria-pressed={filter === item}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="dev-carousel__nav">
            <button type="button" onClick={() => scroll("left")} aria-label="Scroll use cases left">
              <ArrowLeft size={15} />
            </button>
            <button type="button" onClick={() => scroll("right")} aria-label="Scroll use cases right">
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="dev-empty dev-usecases__empty">
            <strong>No use cases in this category yet.</strong>
            <button type="button" onClick={() => setFilter("All")}>
              Show all
            </button>
          </div>
        ) : (
          <div
            className="dev-carousel"
            ref={trackRef}
            tabIndex={0}
            role="region"
            aria-label="Use case cards, scroll horizontally"
          >
            <div className="dev-carousel__track">
              {filtered.map((item) => (
                <article className="dev-usecase" key={item.title}>
                  <div className="dev-usecase__top">
                    <span className="dev-usecase__tag">{item.tag}</span>
                    <span className="dev-usecase__category">{item.category}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <div className="dev-usecase__foot">
                    <code>{item.footer}</code>
                  </div>
                  <div className="dev-usecase__status">
                    <CheckIcon size={11} />
                    pattern available today
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        <p className="dev-carousel__hint">
          Drag, scroll or use the arrow keys. Every card is a real surface the
          package supports.
        </p>
      </div>
    </section>
  );
}
