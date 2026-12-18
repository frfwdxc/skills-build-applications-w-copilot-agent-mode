import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = { name: string; mascot: string; members?: string[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false));
  }, []);
  return <section><h2 className="h4">Teams</h2>{loading && <p role="status">Loading teams...</p>}{error && <p role="alert">Unable to load teams: {error}</p>} {!loading && !error && teams.length === 0 && <p>No teams found.</p>}<ul className="list-group">{teams.map((team, index) => <li className="list-group-item" key={index}>{team.name}{team.mascot ? ` - ${team.mascot}` : ''}{team.members?.length ? ` (${team.members.length} members)` : ''}</li>)}</ul></section>;
}
