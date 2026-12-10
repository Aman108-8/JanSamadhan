import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Search,
  User,
  ChevronDown,
  MapPin,
  ArrowLeft,
  Building2,
  Flag,
  CalendarCheck,
  Briefcase,
  Image as ImageIcon,
  CheckCircle2,
  MessageSquare,
  Send,
  X,
} from 'lucide-react';
import Navitem from './Navitem';
import {
  completeAssignment,
  getAllProjectsForGovernment,
  getOrganizationImageUrl,
} from './Config/PublicApi';
import { httpClient } from './Config/AxiosHelper';

const priorityStyles = {
  Critical: 'bg-red-50 text-red-500',
  High: 'bg-orange-50 text-orange-600',
  Medium: 'bg-amber-50 text-amber-600',
  Low: 'bg-green-50 text-green-700',
};

const statusStyles = {
  'In Progress': 'bg-blue-50 text-blue-600',
  'Under Tender': 'bg-amber-50 text-amber-600',
  Completed: 'bg-green-50 text-green-700',
  Delayed: 'bg-red-50 text-red-500',
};

const PREVIEW_COUNT = 6;

const normalizeLabel = (value) =>
  String(value || '')
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const AssignmentDetails = () => {
  const navigate = useNavigate();
  const { projectId } = useParams();

  const [assignment, setAssignment] = useState(null);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState('');
  const [showAllImages, setShowAllImages] = useState(false);
  const [showRemarkBox, setShowRemarkBox] = useState(false);
  const [remarkText, setRemarkText] = useState('');
  const [remarks, setRemarks] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const loadAssignment = async () => {
      setLoading(true);
      setError('');

      try {
        const trackingResponse = await getAllProjectsForGovernment();
        const trackedProjects = Array.isArray(trackingResponse?.data)
          ? trackingResponse.data
          : [];
        const trackedAssignment = trackedProjects.find(
          (project) => Number(project.problemId) === Number(projectId)
        );

        if (!trackedAssignment) {
          throw new Error('Assignment details were not found.');
        }

        const detailsResponse = await httpClient.get(
          `/industry/organization/assignments/${encodeURIComponent(
            trackedAssignment.organizationWorkId
          )}`
        );
        const details = detailsResponse?.data;
        if (!details) {
          throw new Error('Assignment details were not found.');
        }

        const fetchedStatus =
          details.status || trackedAssignment.projectStatus || 'In Progress';
        const fetchedAssignment = {
          organizationWorkId: details.organizationWorkId,
          problemId: details.problemId,
          title: details.title,
          description: details.description,
          location: details.address || trackedAssignment.address || '—',
          category: details.category || trackedAssignment.category || '—',
          priority: normalizeLabel(details.priority) || '—',
          status: normalizeLabel(fetchedStatus),
          acquired: 'Acquired',
          company: details.company || trackedAssignment.companyName || '—',
          images: (Array.isArray(details.imagePaths) ? details.imagePaths : []).map(
            (imagePath, index) => ({
              id: `${imagePath}-${index}`,
              url: getOrganizationImageUrl(imagePath),
            })
          ),
        };

        if (!cancelled) {
          setAssignment(fetchedAssignment);
          setStatus(fetchedAssignment.status);
        }
      } catch (loadError) {
        console.error('Failed to load assignment details:', loadError);
        if (!cancelled) {
          setError(
            loadError?.response?.status
              ? `Could not load assignment details (status ${loadError.response.status}).`
              : loadError.message || 'Could not load assignment details.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    if (!projectId || !Number.isInteger(Number(projectId))) {
      setError('Invalid project ID.');
      setLoading(false);
    } else {
      loadAssignment();
    }

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  const isCompleted = status === 'Completed';
  const images = assignment?.images || [];
  const visibleImages = showAllImages
    ? images
    : images.slice(0, PREVIEW_COUNT);

  const handleMarkCompleted = async () => {
    if (isCompleted || completing || !assignment?.organizationWorkId) return;

    const confirmed = window.confirm(
      'Mark this project as completed? This action updates the project status.'
    );
    if (!confirmed) return;

    setCompleting(true);
    setError('');
    try {
      await completeAssignment(assignment.organizationWorkId);
      setStatus('Completed');
      setAssignment((current) => ({ ...current, status: 'Completed' }));
    } catch (completionError) {
      console.error('Failed to mark assignment as completed:', completionError);
      setError(
        completionError?.response?.status
          ? `Could not mark assignment as completed (status ${completionError.response.status}).`
          : completionError.message || 'Could not mark assignment as completed.'
      );
    } finally {
      setCompleting(false);
    }
  };

  const handleSaveRemark = () => {
    const text = remarkText.trim();
    if (!text) return;

    // Replace with your API call to save the remark
    setRemarks((prev) => [
      { id: Date.now(), text, date: new Date().toLocaleString('en-IN') },
      ...prev,
    ]);
    setRemarkText('');
    setShowRemarkBox(false);
  };

  return (
    <div className="h-screen flex bg-gray-50 overflow-hidden">
      <Navitem />

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between flex-shrink-0">
          <div className="relative w-96">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search projects, challenges, organizations..."
              className="w-full bg-gray-50 border border-gray-200 rounded-md pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700"
            />
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select className="appearance-none text-sm text-gray-600 border border-gray-200 rounded-md pl-8 pr-8 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-green-700">
                <option>All Districts</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                <User className="w-4 h-4 text-gray-500" />
              </div>
              <div className="leading-tight">
                <p className="text-sm font-medium text-gray-800">Aman Yadav</p>
                <p className="text-[10px] text-gray-400">Officer</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 min-w-0 overflow-y-auto p-6 space-y-6">
          {/* Back link and title */}
          <div>
            <button
              type="button"
              onClick={() => navigate('/government/project-tracking')}
              className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Project Tracking
            </button>

            <div className="flex items-center gap-3 mt-3">
              <h1 className="text-2xl font-bold text-gray-900">Assignment Details</h1>
              <span
                className={`text-xs font-medium px-3 py-1 rounded-full ${
                  statusStyles[status] || 'bg-gray-100 text-gray-600'
                }`}
              >
                {status || (loading ? 'Loading' : '—')}
              </span>
            </div>
            {error && <p role="alert" className="text-sm text-red-600 mt-2">{error}</p>}
          </div>

          {/* Project header card */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <div className="flex flex-col md:flex-row gap-5">
              <div className="w-full md:w-56 h-40 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                <Building2 className="w-14 h-14 text-green-800" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold text-gray-900">
                    {assignment?.title || (loading ? 'Loading assignment...' : '—')}
                  </h2>
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-50 text-green-700">
                    {assignment?.problemId ? `P-${assignment.problemId}` : '—'}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  {assignment?.description || 'No description provided.'}
                </p>

                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mt-5 text-sm">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-gray-400">Location</p>
                      <p className="text-gray-800 font-medium break-words">{assignment?.location || '—'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Building2 className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-gray-400">Category</p>
                      <p className="text-gray-800 font-medium">{assignment?.category || '—'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Flag className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-gray-400">Priority</p>
                      <span
                        className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mt-0.5 ${
                          priorityStyles[assignment?.priority] || priorityStyles.Medium
                        }`}
                      >
                        {assignment?.priority || '—'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <CalendarCheck className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-gray-400">Status</p>
                      <span className="inline-block text-xs font-medium px-2 py-0.5 rounded-full mt-0.5 bg-green-50 text-green-700">
                        {assignment?.acquired || '—'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Briefcase className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-gray-400">Company</p>
                      <p className="text-gray-800 font-medium">{assignment?.company || '—'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Submitted work images */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-full bg-green-50 flex items-center justify-center">
                <ImageIcon className="w-4 h-4 text-green-700" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Submitted Work Images</h3>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
              {visibleImages.map((img, index) => (
                <div key={img.id} className="aspect-[4/3] rounded-lg overflow-hidden bg-gray-100">
                  <img
                    src={img.url}
                    alt={`Work image ${index + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              ))}
              {!loading && images.length === 0 && (
                <p className="col-span-full text-sm text-gray-500">
                  No submitted work images are available.
                </p>
              )}
            </div>

            {images.length > PREVIEW_COUNT && (
              <div className="flex justify-center mt-5">
                <button
                  type="button"
                  onClick={() => setShowAllImages((v) => !v)}
                  className="text-sm font-medium text-gray-700 border border-gray-300 rounded-md px-5 py-2 hover:bg-gray-50"
                >
                  {showAllImages ? 'Show Less' : `View All (${images.length} Images)`}
                </button>
              </div>
            )}
          </div>

          {/* Government action */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h3 className="text-lg font-semibold text-gray-900">Government Action</h3>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleMarkCompleted}
                  disabled={isCompleted || completing || loading}
                  className={`flex items-center gap-2 text-sm font-medium px-5 py-2.5 rounded-md ${
                    isCompleted || completing || loading
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : 'bg-green-900 hover:bg-green-950 text-white'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isCompleted
                    ? 'Completed'
                    : completing
                      ? 'Saving...'
                      : 'Mark as Completed'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowRemarkBox((v) => !v)}
                  className="flex items-center gap-2 text-sm font-medium px-5 py-2.5 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  <MessageSquare className="w-4 h-4" /> Add Remarks
                </button>
              </div>
            </div>

            {showRemarkBox && (
              <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                <textarea
                  value={remarkText}
                  onChange={(e) => setRemarkText(e.target.value)}
                  rows={3}
                  placeholder="Write a remark about this project..."
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-700"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowRemarkBox(false);
                      setRemarkText('');
                    }}
                    className="flex items-center gap-1.5 text-sm text-gray-600 px-4 py-2 rounded-md hover:bg-gray-100"
                  >
                    <X className="w-4 h-4" /> Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveRemark}
                    disabled={!remarkText.trim()}
                    className="flex items-center gap-1.5 text-sm font-medium text-white bg-green-900 hover:bg-green-950 px-4 py-2 rounded-md disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" /> Save Remark
                  </button>
                </div>
              </div>
            )}

            {remarks.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-semibold text-gray-800">Remarks</p>
                {remarks.map((r) => (
                  <div key={r.id} className="bg-gray-50 border border-gray-100 rounded-lg px-4 py-3">
                    <p className="text-sm text-gray-700">{r.text}</p>
                    <p className="text-xs text-gray-400 mt-1">{r.date}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AssignmentDetails;
