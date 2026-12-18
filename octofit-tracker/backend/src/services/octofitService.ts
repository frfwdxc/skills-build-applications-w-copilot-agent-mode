import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') throw httpError(400, 'Activity data is required');
  const body = input as { userId?: unknown; teamId?: unknown; type?: unknown; minutes?: unknown };
  const userId = typeof body.userId === 'string' ? body.userId : '';
  const teamId = typeof body.teamId === 'string' ? body.teamId : '';
  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw httpError(400, 'Valid userId and teamId are required');
  }
  if (typeof body.type !== 'string' || !body.type.trim()) throw httpError(400, 'Activity type is required');
  if (typeof body.minutes !== 'number' || !Number.isFinite(body.minutes) || body.minutes < 1) {
    throw httpError(400, 'Minutes must be a positive number');
  }
  const [user, team] = await Promise.all([User.findById(userId).lean(), Team.findById(teamId).lean()]);
  if (!user) throw httpError(404, 'User not found');
  if (!team) throw httpError(404, 'Team not found');
  const activity = await Activity.create({
    user: user._id,
    team: team._id,
    type: body.type.trim(),
    minutes: body.minutes,
    points: body.minutes,
    occurredAt: new Date(),
  });
  return activity.toObject();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object') throw httpError(400, 'Team data is required');
  const body = input as { name?: unknown; mascot?: unknown; members?: unknown };
  if (typeof body.name !== 'string' || !body.name.trim()) throw httpError(400, 'Team name is required');
  if (typeof body.mascot !== 'string' || !body.mascot.trim()) throw httpError(400, 'Team mascot is required');
  const members = Array.isArray(body.members)
    ? body.members.filter((id): id is string => typeof id === 'string' && mongoose.isValidObjectId(id))
    : [];
  const team = await Team.create({ name: body.name.trim(), mascot: body.mascot.trim(), members });
  return team.toObject();
}

export async function getLeaderboard() {
  const teams = await Team.find().lean();
  const entries = await Promise.all(teams.map(async (team) => ({
    teamName: team.name,
    totalPoints: await Activity.aggregate([
      { $match: { team: team._id } },
      { $group: { _id: null, total: { $sum: '$points' } } },
    ]).then((rows) => rows[0]?.total ?? 0),
  })));
  entries.sort((a, b) => b.totalPoints - a.totalPoints || a.teamName.localeCompare(b.teamName));
  return entries.map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.trim().toLowerCase() }).lean();
  if (!user) throw httpError(404, 'User not found');
  const recent = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const focusByActivity: Record<string, string> = {
    run: 'endurance',
    cycle: 'endurance',
    walk: 'mobility',
    strength: 'strength',
  };
  const targetFocus = (recent?.type && focusByActivity[recent.type.toLowerCase()])
    ?? user.fitnessGoal?.toLowerCase()
    ?? '';
  const workouts = await Workout.find().lean();
  const ordered = [...workouts].sort((a, b) => {
    const aMatch = a.focus.toLowerCase() === targetFocus ? 0 : 1;
    const bMatch = b.focus.toLowerCase() === targetFocus ? 0 : 1;
    return aMatch - bMatch;
  });
  return ordered.map((workout) => ({
    ...workout,
    reason: recent?.type
      ? `Recent ${recent.type} activity supports this ${workout.focus} workout.`
      : `Matches your ${user.fitnessGoal} fitness goal.`,
  }));
}

export { User };
