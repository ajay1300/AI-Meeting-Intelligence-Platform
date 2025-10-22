import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listMeetings, Meeting } from '../services/api';
import UploadForm from '../components/UploadForm';
import MeetingCard from '../components/MeetingCard';
import SearchBar from '../components/SearchBar';
import { Loader2 } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchMeetings = async () => {
    try {
      const data = await listMeetings();
      setMeetings(data);
    } catch (err) {
      console.error('Failed to fetch meetings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
    // Poll for updates every 5 seconds
    const interval = setInterval(fetchMeetings, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSearchResultClick = (meetingId: string) => {
    navigate(`/meeting/${meetingId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            AI Meeting Intelligence Platform
          </h1>
          <p className="text-gray-600">
            Upload, transcribe, and analyze your meeting recordings
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <SearchBar onResultClick={handleSearchResultClick} />
          </div>
          <div className="lg:col-span-1"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-1">
            <UploadForm onUploadSuccess={fetchMeetings} />
          </div>
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Recent Meetings</h2>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
              ) : meetings.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  No meetings yet. Upload your first recording to get started!
                </div>
              ) : (
                <div className="space-y-4">
                  {meetings.map((meeting) => (
                    <MeetingCard key={meeting.id} meeting={meeting} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

