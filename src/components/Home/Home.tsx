import { useEffect, useState } from "react";

const QUOTE_API = "https://dummyjson.com/quotes/random";

// The shape of the data the API sends back (we only use these two fields)
type Quote = {
  quote: string;
  author: string;
};

// Plain helper: fetch one quote. No React here, so it's easy to reuse or test.
async function fetchQuote(signal: AbortSignal): Promise<Quote> {
  const response = await fetch(QUOTE_API, { signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  return response.json();
}

export default function Home() {
  // 1. STATE: everything the quote box can show
  const [quote, setQuote] = useState<Quote | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Bumping this number tells the effect below to fetch again
  const [requestId, setRequestId] = useState(0);

  // 2. EFFECT: runs after the first render, and again whenever requestId changes
  useEffect(() => {
    const controller = new AbortController();

    async function loadQuote() {
      try {
        const data = await fetchQuote(controller.signal);
        setQuote(data);
        setError(null);
      } catch (err) {
        if (controller.signal.aborted) return; // we cancelled it on purpose
        setError("Sorry, we couldn't load a quote right now.");
        console.error(err);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadQuote();

    // CLEANUP: if the user leaves the page (or clicks again) mid-request,
    // cancel the old request so it can't overwrite newer state.
    return () => controller.abort();
  }, [requestId]);

  // 3. EVENT HANDLER: the button changes state; the effect does the fetching
  function handleNewQuote() {
    setIsLoading(true);
    setRequestId((id) => id + 1);
  }

  return (
    <div className="space-y-space-xl">
      <section className="space-y-3">
        <h1 className="font-headline-xl text-headline-xl text-primary">
          Welcome to Butter &amp; Banana
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">
          A little cozy moment just for you.
        </p>
      </section>

      <section className="bg-surface-container-lowest rounded-2xl p-8 shadow-md">
        <h2 className="font-headline-md text-headline-md text-primary mb-4">
          Sweet Thought of the Day
        </h2>

        {/* 4. RENDER: show one of three states */}
        {isLoading ? (
          <p className="font-body-lg text-body-lg italic text-on-surface-variant mb-6">
            Loading a sweet thought...
          </p>
        ) : error ? (
          <p className="font-body-lg text-body-lg text-error mb-6">{error}</p>
        ) : (
          quote && (
            <blockquote className="mb-6">
              <p className="font-body-lg text-body-lg italic text-on-surface mb-2">
                "{quote.quote}"
              </p>
              <footer className="font-label-md text-label-md text-secondary uppercase">
                - {quote.author}
              </footer>
            </blockquote>
          )
        )}

        <button
          type="button"
          onClick={handleNewQuote}
          disabled={isLoading}
          className="px-6 py-3 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Loading..." : "New Quote"}
        </button>
      </section>
    </div>
  );
}