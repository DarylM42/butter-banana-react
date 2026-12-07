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

// Same logic as before, moved out of Home into its own smaller card
export default function QuoteCard() {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadQuote() {
      try {
        const data = await fetchQuote(controller.signal);
        setQuote(data);
        setError(null);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError("Sorry, we couldn't load a quote right now.");
        console.error(err);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadQuote();
    return () => controller.abort();
  }, [requestId]);

  function handleNewQuote() {
    setIsLoading(true);
    setRequestId((id) => id + 1);
  }

  return (
    <section className="h-full bg-surface-container-low rounded-2xl p-space-lg flex flex-col gap-space-md">
      <h2 className="font-label-md text-label-md text-secondary uppercase">Sweet Thought of the Day</h2>

      <div className="flex-1">
        {isLoading ? (
          <p className="font-body-md text-body-md italic text-on-surface-variant">Loading a sweet thought...</p>
        ) : error ? (
          <p className="font-body-md text-body-md text-error">{error}</p>
        ) : (
          quote && (
            <blockquote>
              <p className="font-body-lg text-body-lg italic text-on-surface mb-2">"{quote.quote}"</p>
              <footer className="font-label-sm text-label-sm text-secondary uppercase">- {quote.author}</footer>
            </blockquote>
          )
        )}
      </div>

      <button
        type="button"
        onClick={handleNewQuote}
        disabled={isLoading}
        className="self-start px-4 py-2 rounded-full bg-surface-container-high text-primary font-label-md text-label-md hover:bg-surface-container-highest transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? "Loading..." : "New quote"}
      </button>
    </section>
  );
}
