import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Entry = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ leaderboard: Entry[] }>('/api/leaderboard')
      .then((data) => setEntries(data.leaderboard))
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false));
  }, []);
  return <section><h2 className="h4">Leaderboard</h2>{loading && <p role="status">Loading leaderboard...</p>}{error && <p role="alert">Unable to load leaderboard: {error}</p>} {!loading && !error && entries.length === 0 && <p>No leaderboard rankings found.</p>}<ol className="list-group list-group-numbered">{entries.map((entry) => <li className="list-group-item d-flex justify-content-between" key={entry.rank}><span>{entry.teamName}</span><strong>{entry.totalPoints}</strong></li>)}</ol></section>;
}
