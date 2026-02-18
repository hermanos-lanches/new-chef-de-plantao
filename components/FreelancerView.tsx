import React, { useState, useEffect } from 'react';
import { User, Job, JobStatus, Application, ApplicationStatus, KYCStatus } from '../types';
import { findNearbyPlaces } from '../services/gemini';
import { MapPin, Clock, DollarSign, AlertTriangle, CheckCircle, Upload, Shield, Star, RefreshCw, User as UserIcon, Search, Navigation } from 'lucide-react';

interface FreelancerViewProps {
  user: User;
  jobs: Job[];
  applications: Application[];
  onApply: (jobId: string) => void;
  onUpdateKYC: () => void;
  onCheckIn: (jobId: string) => void;
  onCheckOut: (jobId: string) => void;
}

export const FreelancerView: React.FC<FreelancerViewProps> = ({ 
  user, jobs, applications, onApply, onUpdateKYC, onCheckIn, onCheckOut 
}) => {
  const [activeTab, setActiveTab] = useState<'find' | 'my-shifts' | 'profile' | 'scout'>('find');
  const [filterRole, setFilterRole] = useState<string>('all');
  
  // Scout State
  const [scoutQuery, setScoutQuery] = useState('');
  const [scoutResult, setScoutResult] = useState('');
  const [isScouting, setIsScouting] = useState(false);

  // Filter available jobs
  const availableJobs = jobs.filter(job => 
    job.status === JobStatus.OPEN && 
    !applications.some(app => app.jobId === job.id && app.freelancerId === user.id)
  );

  const myApplications = applications.filter(app => app.freelancerId === user.id);

  const getJobForApplication = (jobId: string) => jobs.find(j => j.id === jobId);

  const handleScout = async () => {
    if(!scoutQuery) return;
    setIsScouting(true);
    // Hardcoded location for MVP simulation, in real app use user.location
    const result = await findNearbyPlaces(scoutQuery, -23.5505, -46.6333); 
    setScoutResult(result);
    setIsScouting(false);
  }

  return (
    <div className="pb-20">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10 p-4">
        <div className="flex justify-between items-center max-w-2xl mx-auto">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Hello, {user.name.split(' ')[0]} 👋</h1>
            <div className="flex items-center text-sm text-gray-500">
              <Star size={14} className="text-yellow-400 mr-1 fill-yellow-400" />
              <span>{user.rating.toFixed(1)} ({user.ratingCount})</span>
            </div>
          </div>
          <div className="h-10 w-10 bg-brand-100 rounded-full flex items-center justify-center text-brand-600 font-bold">
            {user.name[0]}
          </div>
        </div>
      </header>

      {/* KYC Warning */}
      {user.kycStatus !== KYCStatus.APPROVED && (
        <div className="m-4 p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-start gap-3 max-w-2xl mx-auto">
          <Shield className="text-orange-500 shrink-0" size={20} />
          <div>
            <h3 className="font-semibold text-orange-800">Complete your verification</h3>
            <p className="text-sm text-orange-700 mt-1">
              You need to upload your documents to apply for shifts.
            </p>
            {user.kycStatus === KYCStatus.PENDING && (
              <button 
                onClick={onUpdateKYC}
                className="mt-2 text-sm bg-orange-200 text-orange-800 px-3 py-1 rounded-md font-medium hover:bg-orange-300"
              >
                Upload Docs
              </button>
            )}
            {user.kycStatus === KYCStatus.SUBMITTED && (
              <span className="mt-2 inline-block text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded-md">
                Under Review
              </span>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="p-4 max-w-2xl mx-auto space-y-4">
        
        {/* FIND SHIFTS TAB */}
        {activeTab === 'find' && (
          <>
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {['all', 'Cozinha', 'Salão', 'Bar', 'Limpeza'].map(role => (
                <button
                  key={role}
                  onClick={() => setFilterRole(role)}
                  className={`px-4 py-2 rounded-full text-sm whitespace-nowrap ${
                    filterRole === role 
                      ? 'bg-gray-900 text-white' 
                      : 'bg-white border border-gray-200 text-gray-600'
                  }`}
                >
                  {role === 'all' ? 'All Roles' : role}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {availableJobs.map(job => (
                <div key={job.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 relative overflow-hidden">
                  {job.isUrgent && (
                    <div className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-bl-lg">
                      SOS URGENT
                    </div>
                  )}
                  
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg">{job.role}</h3>
                    <span className="font-semibold text-brand-600">R$ {job.hourlyRate}/h</span>
                  </div>
                  
                  <div className="text-sm text-gray-500 mb-4 flex flex-col gap-1">
                    <div className="flex items-center gap-1">
                      <Building2Icon size={14} />
                      {job.restaurantName}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock size={14} />
                      {new Date(job.date).toLocaleDateString()} • {job.startTime} - {job.endTime}
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin size={14} />
                      {job.distance ? `${job.distance.toFixed(1)} km away` : job.location.address}
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">{job.description}</p>

                  <button
                    onClick={() => onApply(job.id)}
                    disabled={user.kycStatus !== KYCStatus.APPROVED}
                    className={`w-full py-2 rounded-lg font-semibold ${
                      user.kycStatus === KYCStatus.APPROVED
                        ? 'bg-gray-900 text-white hover:bg-gray-800'
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {user.kycStatus === KYCStatus.APPROVED ? 'Apply Now' : 'Verify ID to Apply'}
                  </button>
                </div>
              ))}
              {availableJobs.length === 0 && (
                <div className="text-center py-10 text-gray-400">
                  <p>No jobs available near you right now.</p>
                </div>
              )}
            </div>
          </>
        )}

        {/* SCOUT TAB (MAPS) */}
        {activeTab === 'scout' && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
              <Navigation className="text-brand-600" />
              Job Scout
            </h2>
            <p className="text-gray-500 text-sm mb-6">Find restaurants and culinary hotspots near you using Google Maps data.</p>
            
            <div className="flex gap-2 mb-6">
               <input 
                type="text" 
                value={scoutQuery}
                onChange={(e) => setScoutQuery(e.target.value)}
                placeholder="Ex: Italian restaurants busy right now"
                className="flex-1 p-3 border border-gray-200 rounded-xl focus:border-brand-500 outline-none"
               />
               <button 
                onClick={handleScout}
                disabled={!scoutQuery || isScouting}
                className="bg-brand-600 text-white p-3 rounded-xl hover:bg-brand-700 disabled:opacity-50"
               >
                 {isScouting ? <RefreshCw className="animate-spin" /> : <Search />}
               </button>
            </div>

            {scoutResult && (
               <div className="prose prose-sm max-w-none bg-gray-50 p-4 rounded-xl border border-gray-100">
                 <div className="whitespace-pre-wrap">{scoutResult}</div>
               </div>
            )}
          </div>
        )}

        {/* MY SHIFTS TAB */}
        {activeTab === 'my-shifts' && (
          <div className="space-y-4">
            <h2 className="font-bold text-lg">My Applications</h2>
            {myApplications.length === 0 && (
              <p className="text-gray-500 text-sm">You haven't applied to any shifts yet.</p>
            )}
            {myApplications.map(app => {
              const job = getJobForApplication(app.jobId);
              if (!job) return null;

              return (
                <div key={app.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-bold">{job.role}</h3>
                    <StatusBadge status={app.status} />
                  </div>
                  <div className="text-sm text-gray-500 mb-3">
                    {job.restaurantName} • {job.startTime}
                  </div>
                  
                  {app.status === ApplicationStatus.ACCEPTED && (
                    <div className="border-t pt-3 mt-3 flex gap-2">
                      {job.status === JobStatus.FILLED && (
                        <button 
                          onClick={() => onCheckIn(job.id)}
                          className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-green-700"
                        >
                          Check In (GPS)
                        </button>
                      )}
                      {job.status === JobStatus.IN_PROGRESS && (
                        <button 
                          onClick={() => onCheckOut(job.id)}
                          className="flex-1 bg-red-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-red-700"
                        >
                          Check Out
                        </button>
                      )}
                      {job.status === JobStatus.COMPLETED && (
                        <span className="flex-1 text-center text-green-600 font-bold py-2 bg-green-50 rounded-lg">
                          Shift Completed!
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">
            <div className="text-center">
              <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl font-bold text-gray-400">
                {user.name[0]}
              </div>
              <h2 className="text-xl font-bold">{user.name}</h2>
              <p className="text-gray-500">{user.email}</p>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <Shield size={18} />
                Verification Status
              </h3>
              <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                <span className="text-sm text-gray-600">KYC Documents</span>
                <span className={`text-sm font-bold ${
                  user.kycStatus === KYCStatus.APPROVED ? 'text-green-600' : 'text-orange-600'
                }`}>
                  {user.kycStatus}
                </span>
              </div>
            </div>

             <div className="border-t pt-4">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <Star size={18} />
                My Stats
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-3 rounded-lg text-center">
                  <div className="text-xl font-bold">{user.rating.toFixed(1)}</div>
                  <div className="text-xs text-gray-500">Average Rating</div>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg text-center">
                  <div className="text-xl font-bold">{myApplications.filter(a => a.status === ApplicationStatus.ACCEPTED).length}</div>
                  <div className="text-xs text-gray-500">Shifts Completed</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 w-full bg-white border-t border-gray-200 flex justify-around p-3 z-50">
        <button 
          onClick={() => setActiveTab('find')}
          className={`flex flex-col items-center text-xs ${activeTab === 'find' ? 'text-brand-600' : 'text-gray-400'}`}
        >
          <RefreshCw size={24} className="mb-1" />
          Find Shifts
        </button>
        <button 
          onClick={() => setActiveTab('scout')}
          className={`flex flex-col items-center text-xs ${activeTab === 'scout' ? 'text-brand-600' : 'text-gray-400'}`}
        >
          <Navigation size={24} className="mb-1" />
          Scout
        </button>
        <button 
          onClick={() => setActiveTab('my-shifts')}
          className={`flex flex-col items-center text-xs ${activeTab === 'my-shifts' ? 'text-brand-600' : 'text-gray-400'}`}
        >
          <Clock size={24} className="mb-1" />
          My Shifts
        </button>
        <button 
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center text-xs ${activeTab === 'profile' ? 'text-brand-600' : 'text-gray-400'}`}
        >
          <UserIcon size={24} className="mb-1" />
          Profile
        </button>
      </nav>
    </div>
  );
};

const StatusBadge = ({ status }: { status: ApplicationStatus }) => {
  switch (status) {
    case ApplicationStatus.PENDING:
      return <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">Pending</span>;
    case ApplicationStatus.ACCEPTED:
      return <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">Accepted</span>;
    case ApplicationStatus.REJECTED:
      return <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">Rejected</span>;
    default:
      return null;
  }
};

const Building2Icon = ({ size }: { size: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg>
);