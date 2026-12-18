import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Suggestion = { title: string; reason: string };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ suggestions: Suggestion[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => setSuggestions(data.suggestions))
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false));
  }, []);
  return <section><h2 className="h4">Workout suggestions</h2>{loading && <p role="status">Loading workout suggestions...</p>}{error && <p role="alert">Unable to load workout suggestions: {error}</p>} {!loading && !error && suggestions.length === 0 && <p>No workout suggestions found.</p>}<div className="row g-3">{suggestions.map((suggestion, index) => <article className="col-12 col-md-6" key={index}><div className="card h-100"><div className="card-body"><h3 className="h5">{suggestion.title}</h3><p>{suggestion.reason}</p></div></div></article>)}</div></section>;
}
