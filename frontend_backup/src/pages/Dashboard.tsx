import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { profileAPI, teamsAPI } from '../services/api';
import { User, Team } from '../types';

const Dashboard: React.FC = () => {
  const { user, signOut, setUser } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editingTeam, setEditingTeam] = useState<string | null>(null);
  const [addingTeam, setAddingTeam] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
  });

  const [teamForm, setTeamForm] = useState({
    teamName: '',
    sport: '',
    league: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError('');

    try {
      const [profileResult, teamsResult] = await Promise.all([
        profileAPI.getProfile(),
        teamsAPI.getTeams(),
      ]);

      if (profileResult.success && profileResult.data) {
        setProfile(profileResult.data);
        setProfileForm({
          firstName: profileResult.data.firstName || '',
          lastName: profileResult.data.lastName || '',
        });
      }

      if (teamsResult.success && teamsResult.data) {
        setTeams(teamsResult.data);
      }
    } catch (error) {
      setError('Failed to load data');
    }

    setLoading(false);
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const result = await profileAPI.updateProfile(profileForm);

    if (result.success && result.data) {
      setProfile(result.data);
      setUser(result.data);
      setEditingProfile(false);
      setSuccess('Profile updated successfully!');
    } else {
      setError(result.error || 'Failed to update profile');
    }
  };

  const handleTeamCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const result = await teamsAPI.createTeam(teamForm);

    if (result.success && result.data) {
      setTeams([...teams, result.data]);
      setTeamForm({ teamName: '', sport: '', league: '' });
      setAddingTeam(false);
      setSuccess('Team added successfully!');
    } else {
      setError(result.error || 'Failed to add team');
    }
  };

  const handleTeamUpdate = async (teamId: string) => {
    setError('');
    setSuccess('');

    const result = await teamsAPI.updateTeam(teamId, teamForm);

    if (result.success && result.data) {
      setTeams(teams.map(team => team.teamId === teamId ? result.data! : team));
      setEditingTeam(null);
      setTeamForm({ teamName: '', sport: '', league: '' });
      setSuccess('Team updated successfully!');
    } else {
      setError(result.error || 'Failed to update team');
    }
  };

  const handleTeamDelete = async (teamId: string) => {
    if (!window.confirm('Are you sure you want to delete this team?')) {
      return;
    }

    setError('');
    setSuccess('');

    const result = await teamsAPI.deleteTeam(teamId);

    if (result.success) {
      setTeams(teams.filter(team => team.teamId !== teamId));
      setSuccess('Team deleted successfully!');
    } else {
      setError(result.error || 'Failed to delete team');
    }
  };

  const startEditingTeam = (team: Team) => {
    setEditingTeam(team.teamId);
    setTeamForm({
      teamName: team.teamName,
      sport: team.sport,
      league: team.league || '',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {profile?.email}</span>
              <button
                onClick={signOut}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
            {success}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-medium">Profile</h2>
              <button
                onClick={() => setEditingProfile(!editingProfile)}
                className="text-indigo-600 hover:text-indigo-900"
              >
                {editingProfile ? 'Cancel' : 'Edit'}
              </button>
            </div>

            {editingProfile ? (
              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={profileForm.firstName}
                    onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={profileForm.lastName}
                    onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
                >
                  Update Profile
                </button>
              </form>
            ) : (
              <div className="space-y-2">
                <p><strong>Email:</strong> {profile?.email}</p>
                <p><strong>First Name:</strong> {profile?.firstName || 'Not set'}</p>
                <p><strong>Last Name:</strong> {profile?.lastName || 'Not set'}</p>
              </div>
            )}
          </div>

          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-medium">Favorite Sports Teams</h2>
              <button
                onClick={() => setAddingTeam(!addingTeam)}
                className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
              >
                {addingTeam ? 'Cancel' : 'Add Team'}
              </button>
            </div>

            {addingTeam && (
              <form onSubmit={handleTeamCreate} className="mb-4 space-y-4 p-4 border rounded">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Team Name
                  </label>
                  <input
                    type="text"
                    required
                    value={teamForm.teamName}
                    onChange={(e) => setTeamForm({ ...teamForm, teamName: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Sport
                  </label>
                  <input
                    type="text"
                    required
                    value={teamForm.sport}
                    onChange={(e) => setTeamForm({ ...teamForm, sport: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    League (Optional)
                  </label>
                  <input
                    type="text"
                    value={teamForm.league}
                    onChange={(e) => setTeamForm({ ...teamForm, league: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  Add Team
                </button>
              </form>
            )}

            <div className="space-y-4">
              {teams.length === 0 ? (
                <p className="text-gray-500">No favorite teams added yet.</p>
              ) : (
                teams.map((team) => (
                  <div key={team.teamId} className="border rounded p-4">
                    {editingTeam === team.teamId ? (
                      <form onSubmit={(e) => { e.preventDefault(); handleTeamUpdate(team.teamId); }} className="space-y-2">
                        <input
                          type="text"
                          value={teamForm.teamName}
                          onChange={(e) => setTeamForm({ ...teamForm, teamName: e.target.value })}
                          className="block w-full border border-gray-300 rounded-md px-3 py-2"
                        />
                        <input
                          type="text"
                          value={teamForm.sport}
                          onChange={(e) => setTeamForm({ ...teamForm, sport: e.target.value })}
                          className="block w-full border border-gray-300 rounded-md px-3 py-2"
                        />
                        <input
                          type="text"
                          value={teamForm.league}
                          onChange={(e) => setTeamForm({ ...teamForm, league: e.target.value })}
                          className="block w-full border border-gray-300 rounded-md px-3 py-2"
                          placeholder="League (optional)"
                        />
                        <div className="flex space-x-2">
                          <button
                            type="submit"
                            className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingTeam(null)}
                            className="bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div>
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-medium">{team.teamName}</h3>
                            <p className="text-sm text-gray-600">{team.sport}</p>
                            {team.league && (
                              <p className="text-sm text-gray-500">{team.league}</p>
                            )}
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => startEditingTeam(team)}
                              className="text-indigo-600 hover:text-indigo-900 text-sm"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleTeamDelete(team.teamId)}
                              className="text-red-600 hover:text-red-900 text-sm"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;