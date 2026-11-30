import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { cards, courses, type Card } from "../content";
import { type Rating, schedule } from "../algorithms/study";
import { shuffle } from "../algorithms/exams";
import { db, repo } from "../database/db";
import { useRows } from "../database/hooks";
import { usePrefs } from "../app/prefs";
import { Empty, Heading, message } from "../components/ui";

const ratings: Rating[] = ["Again", "Hard", "Good", "Easy"];
export default function Flashcards() {
  const [query, setQuery] = useSearchParams();
  const [deck, setDeck] = useState(query.get("deck") ?? ""),
    [mode, setMode] = useState("due"),
    [queue, setQueue] = useState<string[]>(() =>
      query.get("card") ? [query.get("card")!] : [],
    ),
    [index, setIndex] = useState(0),
    [flipped, setFlipped] = useState(false),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState("");
  const [deckName, setDeckName] = useState(""),
    [front, setFront] = useState(""),
    [back, setBack] = useState(""),
    [customDeck, setCustomDeck] = useState("");
  const progress = useRows("cards"),
    decks = useRows("decks"),
    custom = useRows("customCards"),
    saved = useRows("cardBookmarks"),
    reviews = useRows("reviews");
  const limit = usePrefs((state) => state.reviewLimit);
  const all: Card[] = [
    ...cards,
    ...custom.map(({ id, data }) => ({ id, ...data })),
  ];
  const card = all.find((item) => item.id === queue[index]);
  const state = progress.find(({ id }) => id === card?.id)?.data;
  const isSaved = saved.some(({ id }) => id === card?.id);
  const pool = all.filter(
    (item) =>
      (!deck || item.deck === deck) &&
      (mode === "all" ||
        (mode === "bookmarks"
          ? saved.some(({ id }) => id === item.id)
          : (progress.find(({ id }) => id === item.id)?.data.due ?? 0) <=
            Date.now())),
  );
  async function rate(rating: Rating) {
    if (!card || busy || !flipped) return;
    setBusy(true);
    try {
      const now = Date.now();
      await db.transaction("rw", db.records, async () => {
        await repo("cards").update(card.id, (prior) =>
          schedule(prior, rating, now),
        );
        await repo("reviews").put(crypto.randomUUID(), {
          card: card.id,
          rating,
          at: now,
        });
      });
      setIndex(index + 1);
      setFlipped(false);
      setStatus(rating + " saved.");
    } catch (error) {
      setStatus(message(error));
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        !card ||
        event.ctrlKey ||
        event.metaKey ||
        ["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(
          (event.target as HTMLElement)?.tagName,
        )
      )
        return;
      if (event.code === "Space") {
        event.preventDefault();
        setFlipped((value) => !value);
      }
      if (/^[1-4]$/.test(event.key) && flipped) {
        event.preventDefault();
        void rate(ratings[Number(event.key) - 1]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  useEffect(() => {
    const id = query.get("card");
    if (id) {
      setQueue([id]);
      setIndex(0);
      setFlipped(false);
      setDeck(query.get("deck") ?? "");
    }
  }, [query]);
  return (
    <>
      <Heading
        title="Flashcards"
        description="Build recall with a local spaced-repetition review queue."
      />
      <section className="panel">
        <div className="form-grid">
          <label>
            Deck
            <select
              value={deck}
              onChange={(event) => setDeck(event.target.value)}
            >
              <option value="">All decks</option>
              {courses.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.short}
                </option>
              ))}
              {decks.map(({ id, data }) => (
                <option key={id} value={id}>
                  {data.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Review mode
            <select
              value={mode}
              onChange={(event) => setMode(event.target.value)}
            >
              <option value="due">Due now</option>
              <option value="all">Random practice</option>
              <option value="bookmarks">Bookmarked cards</option>
            </select>
          </label>
        </div>
        <button
          disabled={!pool.length}
          onClick={() => {
            const dueDate = (id: string) =>
              progress.find((item) => item.id === id)?.data.due ?? 0;
            setQuery({});
            setQueue(
              (mode === "all"
                ? shuffle(pool)
                : [...pool].sort((a, b) => dueDate(a.id) - dueDate(b.id))
              )
                .slice(0, limit)
                .map((item) => item.id),
            );
            setIndex(0);
            setFlipped(false);
            setStatus("");
          }}
        >
          Start review ({pool.length} available)
        </button>
      </section>
      {card ? (
        <article className="panel flashcard">
          <div className="section-head">
            <small>
              Card {index + 1} of {queue.length} ·{" "}
              {state?.repetitions && state.interval >= 21
                ? "Mastered"
                : state
                  ? "Learning"
                  : "New"}
            </small>
            <button
              className="secondary"
              onClick={() =>
                void (
                  isSaved
                    ? repo("cardBookmarks").remove(card.id)
                    : repo("cardBookmarks").put(card.id, { card: card.id })
                ).catch((error) => setStatus(message(error)))
              }
            >
              {isSaved ? "Remove bookmark" : "Bookmark card"}
            </button>
          </div>
          <h2>{card.front}</h2>
          {flipped && <p className="callout">{card.back}</p>}
          <button className="secondary" onClick={() => setFlipped(!flipped)}>
            {flipped ? "Hide answer" : "Show answer"}
          </button>
          {flipped && (
            <div className="actions">
              {ratings.map((rating, index) => (
                <button
                  disabled={busy}
                  key={rating}
                  onClick={() => void rate(rating)}
                >
                  {index + 1} · {rating}
                </button>
              ))}
            </div>
          )}
          <p>Space flips the card. Use 1–4 to submit a rating.</p>
        </article>
      ) : queue.length ? (
        <Empty
          title="Review complete"
          detail="Your review schedule has been updated."
        />
      ) : null}
      {status && (
        <p className="notice" role="status">
          {status}
        </p>
      )}
      <section className="dashboard-grid">
        <form
          className="panel"
          onSubmit={(event) => {
            event.preventDefault();
            const id = crypto.randomUUID();
            void repo("decks")
              .put(id, { name: deckName.trim() })
              .then(
                () => {
                  setDeckName("");
                  setCustomDeck(id);
                },
                (error) => setStatus(message(error)),
              );
          }}
        >
          <h2>Create a deck</h2>
          <label>
            Deck name
            <input
              required
              value={deckName}
              onChange={(event) => setDeckName(event.target.value)}
              maxLength={100}
            />
          </label>
          <button disabled={!deckName.trim()}>Create deck</button>
        </form>
        <form
          className="panel"
          onSubmit={(event) => {
            event.preventDefault();
            void repo("customCards")
              .put(crypto.randomUUID(), {
                deck: customDeck,
                front: front.trim(),
                back: back.trim(),
              })
              .then(
                () => {
                  setFront("");
                  setBack("");
                  setStatus("Card added.");
                },
                (error) => setStatus(message(error)),
              );
          }}
        >
          <h2>Add a flashcard</h2>
          <label>
            Custom deck
            <select
              required
              value={customDeck}
              onChange={(event) => setCustomDeck(event.target.value)}
            >
              <option value="">Choose deck</option>
              {decks.map(({ id, data }) => (
                <option key={id} value={id}>
                  {data.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Front
            <textarea
              required
              value={front}
              onChange={(event) => setFront(event.target.value)}
              maxLength={5000}
            />
          </label>
          <label>
            Back
            <textarea
              required
              value={back}
              onChange={(event) => setBack(event.target.value)}
              maxLength={5000}
            />
          </label>
          <button disabled={!customDeck || !front.trim() || !back.trim()}>
            Add card
          </button>
        </form>
      </section>
      <section className="panel">
        <h2>Recent reviews</h2>
        {reviews.length ? (
          <ul>
            {reviews.slice(0, 8).map(({ id, data }) => (
              <li key={id}>
                {new Date(data.at).toLocaleDateString()} · {data.rating} ·{" "}
                {all.find((item) => item.id === data.card)?.front ??
                  "Custom card"}
              </li>
            ))}
          </ul>
        ) : (
          <p>Ratings and dates will appear after your first review.</p>
        )}
      </section>
    </>
  );
}
