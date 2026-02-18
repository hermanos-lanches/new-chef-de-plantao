import React, { useState, useRef } from 'react';
import { User, Job, JobStatus, Application, JobRole, ApplicationStatus } from '../types';
import { generateJobDescription, generateImage, editImage, generateVideo, askChefConsultant, AspectRatio } from '../services/gemini';
import { Plus, Users, LayoutDashboard, Sparkles, MapPin, DollarSign, Clock, Lock, Palette, Upload, Wand2, Image as ImageIcon, Download, Key, CheckCircle, Star, Video, Clapperboard, BrainCircuit, Lightbulb } from 'lucide-react';

interface RestaurantViewProps {
  user: User;
  jobs: Job[];
  applications: Application[];
  onCreateJob: (jobData: Partial<Job>) => void;
  onAcceptApplication: (appId: string) => void;
  onSubscribe: () => void;
}

export const RestaurantView: React.FC<RestaurantViewProps> = ({
  user, jobs, applications, onCreateJob, onAcceptApplication, onSubscribe
}) => {
  const [activeTab, setActiveTab] = useState<'jobs' | 'create' | 'studio' | 'consultant'>('jobs');
  
  // Job Creation State
  const [role, setRole] = useState<JobRole>(JobRole.COOK);
  const [atmosphere, setAtmosphere] = useState('');
  const [tasks, setTasks] = useState('');
  const [description, setDescription] = useState('');
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [hourlyRate, setHourlyRate] = useState(25);
  const [isUrgent, setIsUrgent] = useState(false);

  // Studio State
  const [studioMode, setStudioMode] = useState<'generate' | 'edit' | 'video'>('generate');
  const [genPrompt, setGenPrompt] = useState('');
  const [genSize, setGenSize] = useState<'1K' | '2K' | '4K'>('1K');
  const [genAspectRatio, setGenAspectRatio] = useState<AspectRatio>('1:1');
  const [genImage, setGenImage] = useState<string | null>(null);
  const [isGeneratingImg, setIsGeneratingImg] = useState(false);
  
  const [editPrompt, setEditPrompt] = useState('');
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [isEditingImg, setIsEditingImg] = useState(false);
  
  const [videoPrompt, setVideoPrompt] = useState('');
  const [videoAspectRatio, setVideoAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Consultant State
  const [consultantQuery, setConsultantQuery] = useState('');
  const [consultantResponse, setConsultantResponse] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  const myJobs = jobs.filter(job => job.restaurantId === user.id);

  // Helpers
  const handleGenerateAIJobDesc = async () => {
    if (!atmosphere || !tasks) return;
    setIsGeneratingDesc(true);
    const desc = await generateJobDescription(role, atmosphere, tasks);
    setDescription(desc);
    setIsGeneratingDesc(false);
  };

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user.subscriptionActive) return;

    onCreateJob({
      role,
      description,
      date: new Date(date).toISOString(),
      startTime,
      endTime,
      hourlyRate,
      isUrgent,
      location: { lat: 0, lng: 0, address: user.address || 'Unknown' }
    });
    setActiveTab('jobs');
    setDescription('');
    setAtmosphere('');
  };

  // Studio Functions
  const checkApiKey = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio) {
      const hasKey = await aistudio.hasSelectedApiKey();
      if (!hasKey) {
        await aistudio.openSelectKey();
      }
      return true;
    }
    return true; // Fallback if not in that specific env
  };

  const handleGenerateImage = async () => {
    if (!genPrompt) return;
    
    await checkApiKey();

    setIsGeneratingImg(true);
    try {
      const result = await generateImage(genPrompt, genSize, genAspectRatio);
      if (result) setGenImage(result);
    } catch (e) {
      console.error(e);
      const aistudio = (window as any).aistudio;
      if (aistudio) await aistudio.openSelectKey();
    } finally {
      setIsGeneratingImg(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSourceImage(reader.result as string);
        setEditedImage(null); // Reset edit result
        setGeneratedVideo(null); // Reset video result
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditImage = async () => {
    if (!editPrompt || !sourceImage) return;
    setIsEditingImg(true);
    try {
      const result = await editImage(sourceImage, editPrompt);
      if (result) setEditedImage(result);
    } catch (e) {
      console.error(e);
      alert("Failed to edit image.");
    } finally {
      setIsEditingImg(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!sourceImage) return;
    await checkApiKey();
    setIsGeneratingVideo(true);
    try {
      const result = await generateVideo(sourceImage, videoPrompt, videoAspectRatio);
      if (result) setGeneratedVideo(result);
    } catch (e) {
      console.error(e);
      const aistudio = (window as any).aistudio;
      if (aistudio) await aistudio.openSelectKey();
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  const handleConsultantAsk = async () => {
    if (!consultantQuery) return;
    setIsThinking(true);
    setConsultantResponse('');
    try {
      const response = await askChefConsultant(consultantQuery);
      setConsultantResponse(response);
    } catch (e) {
      console.error(e);
    } finally {
      setIsThinking(false);
    }
  };

  // Subscription Gate
  if (!user.subscriptionActive) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
          <div className="w-16 h-16 bg-brand-100 text-brand-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock size={32} />
          </div>
          <h2 className="text-2xl font-bold mb-2">Activate Subscription</h2>
          <p className="text-gray-600 mb-6">
            To post jobs and hire freelancers, you need an active subscription.
          </p>
          <div className="text-3xl font-bold mb-6">R$ 149<span className="text-sm font-normal text-gray-500">/mo</span></div>
          <button
            onClick={onSubscribe}
            className="w-full bg-brand-600 text-white font-bold py-3 rounded-xl hover:bg-brand-700 transition-colors"
          >
            Subscribe Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col p-4 z-20">
        <div className="mb-8 px-2 flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold">C</div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Chef de Plantão</h1>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">Business</p>
          </div>
        </div>
        <nav className="space-y-2">
          <button 
            onClick={() => setActiveTab('jobs')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'jobs' ? 'bg-brand-50 text-brand-700 font-bold shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <LayoutDashboard size={20} />
            My Shifts
          </button>
          <button 
            onClick={() => setActiveTab('create')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'create' ? 'bg-brand-50 text-brand-700 font-bold shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <Plus size={20} />
            Post New Job
          </button>
          <button 
            onClick={() => setActiveTab('studio')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'studio' ? 'bg-brand-50 text-brand-700 font-bold shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <Palette size={20} />
            Creative Studio
          </button>
          <button 
            onClick={() => setActiveTab('consultant')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'consultant' ? 'bg-brand-50 text-brand-700 font-bold shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <BrainCircuit size={20} />
            Expert Consultant
          </button>
        </nav>

        <div className="mt-auto pt-4 border-t border-gray-100">
           <div className="flex items-center gap-3 px-2">
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold">{user.name[0]}</div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold truncate">{user.name}</p>
                <p className="text-xs text-gray-400 truncate">{user.email}</p>
              </div>
           </div>
        </div>
      </aside>

      {/* Mobile Nav */}
      <div className="md:hidden fixed bottom-0 w-full bg-white border-t z-50 flex justify-around p-3 pb-safe">
        <button onClick={() => setActiveTab('jobs')} className={activeTab === 'jobs' ? 'text-brand-600' : 'text-gray-400'}>
          <LayoutDashboard />
        </button>
        <button onClick={() => setActiveTab('create')} className={activeTab === 'create' ? 'text-brand-600' : 'text-gray-400'}>
          <Plus />
        </button>
        <button onClick={() => setActiveTab('studio')} className={activeTab === 'studio' ? 'text-brand-600' : 'text-gray-400'}>
          <Palette />
        </button>
        <button onClick={() => setActiveTab('consultant')} className={activeTab === 'consultant' ? 'text-brand-600' : 'text-gray-400'}>
          <BrainCircuit />
        </button>
      </div>

      {/* Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 pb-24">
        
        {/* JOBS TAB */}
        {activeTab === 'jobs' && (
          <div className="max-w-5xl mx-auto">
            <header className="mb-8 flex justify-between items-end">
               <div>
                  <h2 className="text-2xl font-bold text-gray-900">Manage Shifts</h2>
                  <p className="text-gray-500">Track current and upcoming freelance shifts.</p>
               </div>
               <button onClick={() => setActiveTab('create')} className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-800 hidden md:block">
                  + New Shift
               </button>
            </header>

            <div className="grid gap-6">
              {myJobs.length === 0 && (
                <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                  <p className="text-gray-400 mb-4">No active jobs posted yet.</p>
                  <button onClick={() => setActiveTab('create')} className="text-brand-600 font-bold hover:underline">Create your first shift</button>
                </div>
              )}
              {myJobs.map(job => (
                <div key={job.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 transition-all hover:shadow-md">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-xl font-bold text-gray-900">{job.role}</h3>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide ${
                          job.status === JobStatus.OPEN ? 'bg-green-100 text-green-700' : 
                          job.status === JobStatus.FILLED ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {job.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-500">
                        <span className="flex items-center gap-1"><Clock size={14} /> {new Date(job.date).toLocaleDateString()} • {job.startTime}-{job.endTime}</span>
                        <span className="flex items-center gap-1"><DollarSign size={14} /> R$ {job.hourlyRate}/h</span>
                      </div>
                    </div>
                  </div>

                  {/* Candidates */}
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Users size={14} />
                      Applications
                    </h4>
                    
                    {job.status !== JobStatus.OPEN ? (
                       <div className="flex items-center gap-3 text-gray-700">
                          <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center font-bold">
                            <CheckCircle size={16} />
                          </div>
                          <span className="font-medium">Position filled by a freelancer.</span>
                       </div>
                    ) : (
                      <div className="space-y-2">
                        {applications.filter(a => a.jobId === job.id).length === 0 && (
                          <p className="text-sm text-gray-400 italic py-2">Waiting for applicants...</p>
                        )}
                        {applications.filter(a => a.jobId === job.id).map(app => (
                          <div key={app.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200 shadow-sm">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold border border-brand-200">
                                {app.freelancerAvatar}
                              </div>
                              <div>
                                <p className="font-bold text-sm text-gray-900">{app.freelancerName}</p>
                                <div className="flex items-center text-xs text-gray-500">
                                  <span className="text-yellow-400 fill-yellow-400 mr-1"><Star size={10} className="fill-yellow-400" /></span> {app.freelancerRating}
                                </div>
                              </div>
                            </div>
                            {app.status === ApplicationStatus.PENDING && (
                              <button 
                                onClick={() => onAcceptApplication(app.id)}
                                className="bg-gray-900 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-gray-800 transition-colors"
                              >
                                Hire
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CREATE JOB TAB */}
        {activeTab === 'create' && (
          <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            {/* ... Existing create job code ... */}
            <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">Post a New Shift</h2>
            </div>
            
            <form onSubmit={handleCreateJob} className="p-6 space-y-8">
               {/* ... (Existing form inputs for Role, Time, Pay) ... */}
              <div className="space-y-4">
                <label className="block text-sm font-bold text-gray-900">Role Needed</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {Object.values(JobRole).map(r => (
                    <button
                      type="button"
                      key={r} 
                      onClick={() => setRole(r)}
                      className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                        role === r 
                          ? 'border-brand-500 bg-brand-50 text-brand-700 ring-1 ring-brand-500' 
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                   <label className="block text-sm font-bold text-gray-900 mb-2">Date</label>
                   <input 
                    type="date" 
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none"
                   />
                </div>
                <div>
                   <label className="block text-sm font-bold text-gray-900 mb-2">Hourly Rate (R$)</label>
                   <div className="relative">
                     <span className="absolute left-3 top-3.5 text-gray-400 font-bold">R$</span>
                     <input 
                      type="number" 
                      required
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(Number(e.target.value))}
                      className="w-full p-3 pl-10 rounded-xl border border-gray-200 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none font-bold text-gray-900"
                     />
                   </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                   <label className="block text-sm font-bold text-gray-900 mb-2">Start Time</label>
                   <input 
                    type="time" 
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none"
                   />
                </div>
                 <div>
                   <label className="block text-sm font-bold text-gray-900 mb-2">End Time</label>
                   <input 
                    type="time" 
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none"
                   />
                </div>
              </div>

              <div className="bg-gradient-to-br from-brand-50 to-white p-6 rounded-2xl border border-brand-100 shadow-sm">
                <div className="flex items-center gap-2 mb-4 text-brand-800 font-bold">
                  <Sparkles size={20} className="text-brand-500" />
                  AI Job Description Generator
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-brand-800 uppercase tracking-wide mb-1 block">Atmosphere</label>
                    <input
                      type="text"
                      placeholder="E.g. Busy Friday night, Italian cuisine, friendly team"
                      value={atmosphere}
                      onChange={(e) => setAtmosphere(e.target.value)}
                      className="w-full p-3 rounded-xl border border-brand-200 text-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none bg-white/50"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-brand-800 uppercase tracking-wide mb-1 block">Key Tasks</label>
                    <input
                      type="text"
                      placeholder="E.g. Cut vegetables, plate pasta, keep station clean"
                      value={tasks}
                      onChange={(e) => setTasks(e.target.value)}
                      className="w-full p-3 rounded-xl border border-brand-200 text-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none bg-white/50"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleGenerateAIJobDesc}
                    disabled={isGeneratingDesc || !atmosphere}
                    className="w-full py-3 bg-brand-600 text-white rounded-xl text-sm font-bold hover:bg-brand-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isGeneratingDesc ? <span className="animate-pulse">Generating...</span> : <><Wand2 size={16} /> Generate Description</>}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Job Description</label>
                <textarea
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full p-3 rounded-xl border border-gray-200 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none resize-none"
                  placeholder="The generated description will appear here..."
                />
              </div>

              <div className="flex items-center gap-3 p-4 border border-red-100 bg-red-50/50 rounded-xl">
                <input 
                  type="checkbox" 
                  id="urgent"
                  checked={isUrgent}
                  onChange={(e) => setIsUrgent(e.target.checked)}
                  className="w-5 h-5 text-red-600 rounded focus:ring-red-500 border-gray-300"
                />
                <label htmlFor="urgent" className="text-red-900 font-bold cursor-pointer">
                  Mark as Urgent (SOS)
                </label>
              </div>

              <div className="pt-4">
                 <button type="submit" className="w-full bg-gray-900 text-white font-bold py-4 rounded-xl hover:bg-gray-800 transition-all shadow-xl hover:shadow-2xl flex items-center justify-center gap-2">
                  Publish Shift
                  <span className="bg-gray-700 text-xs py-0.5 px-2 rounded ml-2">R$ 0.00</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* CONSULTANT TAB (NEW) */}
        {activeTab === 'consultant' && (
          <div className="max-w-4xl mx-auto">
            <header className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <BrainCircuit className="text-brand-600" />
                Expert Chef Consultant
              </h2>
              <p className="text-gray-500">Ask complex questions about menu planning, kitchen optimization, or business strategy.</p>
            </header>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">What's on your mind?</label>
                <textarea
                  value={consultantQuery}
                  onChange={(e) => setConsultantQuery(e.target.value)}
                  placeholder="E.g. I have a surplus of zucchini and heavy cream. What are 3 profitable specials I can run this weekend that will appeal to a dinner crowd? Include estimated food cost percentage."
                  rows={4}
                  className="w-full p-4 rounded-xl border border-gray-200 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none resize-none bg-gray-50"
                />
              </div>
              
              <button
                onClick={handleConsultantAsk}
                disabled={isThinking || !consultantQuery}
                className="w-full py-4 bg-brand-800 text-white rounded-xl font-bold hover:bg-brand-900 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isThinking ? (
                  <>
                    <span className="animate-spin"><BrainCircuit size={18} /></span>
                    Thinking Deeply...
                  </>
                ) : (
                  <>
                    <Lightbulb size={18} />
                    Get Expert Advice
                  </>
                )}
              </button>

              {consultantResponse && (
                <div className="mt-8 p-6 bg-brand-50 rounded-xl border border-brand-100 prose max-w-none">
                  <h3 className="font-bold text-brand-900 mb-4 flex items-center gap-2">
                    <CheckCircle size={20} /> Recommendation:
                  </h3>
                  <div className="whitespace-pre-wrap text-gray-800">{consultantResponse}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STUDIO TAB */}
        {activeTab === 'studio' && (
          <div className="max-w-6xl mx-auto h-full flex flex-col">
            <header className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Palette className="text-brand-600" />
                Creative Studio
              </h2>
              <p className="text-gray-500">Generate assets for your menu or marketing with AI.</p>
            </header>

            <div className="flex gap-4 mb-6 overflow-x-auto pb-2 no-scrollbar">
              <button onClick={() => setStudioMode('generate')} className={`px-6 py-2 rounded-full font-bold text-sm whitespace-nowrap transition-all ${studioMode === 'generate' ? 'bg-gray-900 text-white shadow-lg' : 'bg-white text-gray-500 hover:bg-gray-100'}`}>Image Generator</button>
              <button onClick={() => setStudioMode('edit')} className={`px-6 py-2 rounded-full font-bold text-sm whitespace-nowrap transition-all ${studioMode === 'edit' ? 'bg-gray-900 text-white shadow-lg' : 'bg-white text-gray-500 hover:bg-gray-100'}`}>Image Editor</button>
              <button onClick={() => setStudioMode('video')} className={`px-6 py-2 rounded-full font-bold text-sm whitespace-nowrap transition-all ${studioMode === 'video' ? 'bg-gray-900 text-white shadow-lg' : 'bg-white text-gray-500 hover:bg-gray-100'}`}>Video Animator (Veo)</button>
            </div>

            <div className="flex-1 grid lg:grid-cols-2 gap-8 items-start">
              {/* Controls Panel */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                {studioMode === 'generate' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-1">Generate New Image</h3>
                      <p className="text-sm text-gray-500">Powered by Gemini 3 Pro (Nano Banana Pro)</p>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Prompt</label>
                      <textarea value={genPrompt} onChange={(e) => setGenPrompt(e.target.value)} placeholder="E.g. A professional photo of a gourmet burger..." rows={4} className="w-full p-4 rounded-xl border border-gray-200 focus:border-brand-500 outline-none bg-gray-50" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Size</label>
                      <div className="flex gap-2">
                        {(['1K', '2K', '4K'] as const).map((s) => (
                          <button key={s} onClick={() => setGenSize(s)} className={`flex-1 py-2 rounded-lg font-bold border ${genSize === s ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-gray-100 text-gray-400'}`}>{s}</button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Aspect Ratio</label>
                      <select value={genAspectRatio} onChange={(e) => setGenAspectRatio(e.target.value as any)} className="w-full p-3 rounded-xl border border-gray-200 bg-white">
                         {['1:1', '2:3', '3:2', '3:4', '4:3', '9:16', '16:9', '21:9'].map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </div>
                     {(window as any).aistudio && (
                       <div className="p-3 bg-blue-50 text-blue-800 text-xs rounded-lg border border-blue-100 flex items-center gap-2"><Key size={14} /> Note: This feature requires a paid API Key.</div>
                     )}
                    <button onClick={handleGenerateImage} disabled={isGeneratingImg || !genPrompt} className="w-full py-4 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50">
                      {isGeneratingImg ? <span className="animate-spin"><Sparkles size={18}/></span> : <><Sparkles size={18} /> Generate Image</>}
                    </button>
                  </div>
                )}
                
                {studioMode === 'edit' && (
                   <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-1">Edit Existing Image</h3>
                      <p className="text-sm text-gray-500">Powered by Gemini 2.5 Flash</p>
                    </div>
                     <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">1. Upload Image</label>
                      <div onClick={() => fileInputRef.current?.click()} className="w-full h-32 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:border-brand-500 hover:bg-brand-50 transition-all">
                         <Upload size={24} className="mb-2" />
                         <span className="text-sm font-medium">Click to upload image</span>
                         <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">2. Instructions</label>
                      <textarea value={editPrompt} onChange={(e) => setEditPrompt(e.target.value)} placeholder="E.g. Add steam to the coffee cup..." rows={3} className="w-full p-4 rounded-xl border border-gray-200 focus:border-brand-500 outline-none bg-gray-50" />
                    </div>
                    <button onClick={handleEditImage} disabled={isEditingImg || !editPrompt || !sourceImage} className="w-full py-4 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50">
                      {isEditingImg ? <span className="animate-spin"><Wand2 size={18} /></span> : <><Wand2 size={18} /> Apply Edits</>}
                    </button>
                   </div>
                )}

                {studioMode === 'video' && (
                   <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-1">Animate Image (Veo)</h3>
                      <p className="text-sm text-gray-500">Generate a video from an image using Veo 3.1.</p>
                    </div>
                     <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">1. Upload Image Reference</label>
                      <div onClick={() => fileInputRef.current?.click()} className="w-full h-32 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:border-brand-500 hover:bg-brand-50 transition-all">
                         {sourceImage ? <img src={sourceImage} className="h-full object-contain" /> : <><Upload size={24} className="mb-2" /><span className="text-sm font-medium">Click to upload photo</span></>}
                         <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">2. Prompt (Optional)</label>
                      <textarea value={videoPrompt} onChange={(e) => setVideoPrompt(e.target.value)} placeholder="Describe the motion..." rows={2} className="w-full p-4 rounded-xl border border-gray-200 focus:border-brand-500 outline-none bg-gray-50" />
                    </div>
                     <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Aspect Ratio</label>
                      <div className="flex gap-2">
                        <button onClick={() => setVideoAspectRatio('16:9')} className={`flex-1 py-2 rounded-lg font-bold border ${videoAspectRatio === '16:9' ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-gray-100 text-gray-400'}`}>16:9</button>
                        <button onClick={() => setVideoAspectRatio('9:16')} className={`flex-1 py-2 rounded-lg font-bold border ${videoAspectRatio === '9:16' ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-gray-100 text-gray-400'}`}>9:16</button>
                      </div>
                    </div>
                     {(window as any).aistudio && (
                       <div className="p-3 bg-blue-50 text-blue-800 text-xs rounded-lg border border-blue-100 flex items-center gap-2"><Key size={14} /> Paid API Key Required.</div>
                     )}
                    <button onClick={handleGenerateVideo} disabled={isGeneratingVideo || !sourceImage} className="w-full py-4 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50">
                      {isGeneratingVideo ? <span className="animate-spin"><Video size={18} /></span> : <><Clapperboard size={18} /> Generate Video</>}
                    </button>
                   </div>
                )}
              </div>

              {/* Preview Panel */}
              <div className="bg-gray-100 rounded-2xl h-[500px] flex items-center justify-center relative overflow-hidden border border-gray-200 shadow-inner group">
                {studioMode === 'generate' && genImage && <img src={genImage} alt="Generated" className="w-full h-full object-contain" />}
                {studioMode === 'edit' && editedImage && <img src={editedImage} alt="Edited" className="w-full h-full object-contain" />}
                {studioMode === 'video' && generatedVideo && <video src={generatedVideo} controls autoPlay loop className="w-full h-full object-contain" />}
                
                {/* Fallback View */}
                {!genImage && !editedImage && !generatedVideo && (
                   <div className="text-gray-400 flex flex-col items-center">
                      <ImageIcon size={48} className="mb-4 opacity-50" />
                      <p className="font-medium">Output will appear here</p>
                      {studioMode === 'edit' && sourceImage && !editedImage && <img src={sourceImage} className="absolute inset-0 w-full h-full object-contain opacity-20" />}
                    </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};