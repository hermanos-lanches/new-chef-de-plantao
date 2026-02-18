import React, { useState, useEffect } from 'react';
import { Auth } from './components/Auth';
import { FreelancerView } from './components/FreelancerView';
import { RestaurantView } from './components/RestaurantView';
import { User, UserRole, Job, JobStatus, JobRole, Application, ApplicationStatus, KYCStatus } from './types';

// Mock Initial Data
const INITIAL_JOBS: Job[] = [
  {
    id: '1',
    restaurantId: 'r1',
    restaurantName: 'La Pasta Nostra',
    role: JobRole.COOK,
    description: 'Busy Friday night! Need an experienced pasta chef to handle the station. Great team, free meal included.',
    date: new Date(Date.now() + 86400000).toISOString(),
    startTime: '18:00',
    endTime: '23:30',
    hourlyRate: 30,
    isUrgent: true,
    location: { lat: -23.5505, lng: -46.6333, address: 'Rua Augusta, 123, SP' },
    status: JobStatus.OPEN,
    distance: 1.2
  },
  {
    id: '2',
    restaurantId: 'r2',
    restaurantName: 'Burger Kingz',
    role: JobRole.WAITER,
    description: 'Friendly waiter needed for lunch shift. Must handle trays well.',
    date: new Date(Date.now() + 172800000).toISOString(),
    startTime: '11:00',
    endTime: '16:00',
    hourlyRate: 20,
    isUrgent: false,
    location: { lat: -23.5505, lng: -46.6333, address: 'Av Paulista, 900, SP' },
    status: JobStatus.OPEN,
    distance: 2.5
  }
];

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [jobs, setJobs] = useState<Job[]>(INITIAL_JOBS);
  const [applications, setApplications] = useState<Application[]>([]);

  // Simulation of "DB" updates
  const handleLogin = (role: UserRole, name: string) => {
    // Creating a mock user session
    setCurrentUser({
      id: role === UserRole.FREELANCER ? 'f1' : 'r1',
      name: name,
      email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
      role: role,
      avatar: name[0].toUpperCase(),
      rating: 4.8,
      ratingCount: 12,
      // Freelancer defaults
      kycStatus: role === UserRole.FREELANCER ? KYCStatus.PENDING : undefined,
      location: { lat: -23.55, lng: -46.63 },
      // Restaurant defaults
      subscriptionActive: role === UserRole.RESTAURANT ? false : undefined,
      address: 'Rua Mock, 100',
    });
  };

  const handleApply = (jobId: string) => {
    if (!currentUser) return;
    
    const newApplication: Application = {
      id: Math.random().toString(36).substr(2, 9),
      jobId,
      freelancerId: currentUser.id,
      freelancerName: currentUser.name,
      freelancerAvatar: currentUser.avatar,
      freelancerRating: currentUser.rating,
      status: ApplicationStatus.PENDING,
      appliedAt: new Date().toISOString()
    };

    setApplications([...applications, newApplication]);
  };

  const handleUpdateKYC = () => {
    if (!currentUser) return;
    // Simulate upload delay
    setTimeout(() => {
      setCurrentUser({ ...currentUser, kycStatus: KYCStatus.SUBMITTED });
      // Auto-approve for demo
      setTimeout(() => {
        setCurrentUser(prev => prev ? ({ ...prev, kycStatus: KYCStatus.APPROVED }) : null);
      }, 2000);
    }, 1000);
  };

  const handleCreateJob = (jobData: Partial<Job>) => {
    if (!currentUser) return;
    const newJob: Job = {
      id: Math.random().toString(36).substr(2, 9),
      restaurantId: currentUser.id,
      restaurantName: currentUser.name,
      role: jobData.role || JobRole.COOK,
      description: jobData.description || '',
      date: jobData.date || new Date().toISOString(),
      startTime: jobData.startTime || '00:00',
      endTime: jobData.endTime || '00:00',
      hourlyRate: jobData.hourlyRate || 0,
      isUrgent: jobData.isUrgent || false,
      location: { lat: 0, lng: 0, address: currentUser.address || '' },
      status: JobStatus.OPEN,
      distance: 0,
      ...jobData
    } as Job;
    setJobs([newJob, ...jobs]);
  };

  const handleAcceptApplication = (appId: string) => {
    const app = applications.find(a => a.id === appId);
    if (!app) return;

    // Update app status
    setApplications(apps => apps.map(a => 
      a.id === appId ? { ...a, status: ApplicationStatus.ACCEPTED } : a
    ));

    // Update job status to FILLED
    setJobs(currentJobs => currentJobs.map(j => 
      j.id === app.jobId ? { ...j, status: JobStatus.FILLED, assignedFreelancerId: app.freelancerId } : j
    ));
  };

  const handleCheckIn = (jobId: string) => {
    // In real app, check geolocation here
    setJobs(currentJobs => currentJobs.map(j => 
      j.id === jobId ? { ...j, status: JobStatus.IN_PROGRESS, checkInTime: new Date().toISOString() } : j
    ));
  };

  const handleCheckOut = (jobId: string) => {
    setJobs(currentJobs => currentJobs.map(j => 
      j.id === jobId ? { ...j, status: JobStatus.COMPLETED, checkOutTime: new Date().toISOString() } : j
    ));
    alert("Shift completed! Review prompt would appear here.");
  };

  const handleSubscribe = () => {
    if (!currentUser) return;
    setCurrentUser({ ...currentUser, subscriptionActive: true });
  };

  if (!currentUser) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {currentUser.role === UserRole.FREELANCER ? (
        <FreelancerView 
          user={currentUser}
          jobs={jobs}
          applications={applications}
          onApply={handleApply}
          onUpdateKYC={handleUpdateKYC}
          onCheckIn={handleCheckIn}
          onCheckOut={handleCheckOut}
        />
      ) : (
        <RestaurantView 
          user={currentUser}
          jobs={jobs}
          applications={applications}
          onCreateJob={handleCreateJob}
          onAcceptApplication={handleAcceptApplication}
          onSubscribe={handleSubscribe}
        />
      )}
    </div>
  );
}