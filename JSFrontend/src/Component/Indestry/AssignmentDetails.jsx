import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Flag,
  Image as ImageIcon,
  MapPin,
} from 'lucide-react';
import Navitem from './Component/Navitem';
import {
  getAssignmentDetails,
  getOrganizationImageUrl,
} from './Config/publicApi';

const priorityStyles = {
  Critical: 'bg-red-50 text-red-500',
  High: 'bg-orange-50 text-orange-600',
  Medium: 'bg-amber-50 text-amber-600',
  Low: 'bg-green-50 text-green-700',
};

const normalizeLabel = (value) =>
  String(value || '')
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const AssignmentDetails = () => {
  const navigate = useNavigate();
  const { organizationWorkId } = useParams();
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadAssignment = async () => {
      try {
        if (!organizationWorkId || !/^\d+$/.test(organizationWorkId)) {
          throw new Error('Invalid assignment ID.');
        }

        const { data } = await getAssignmentDetails(organizationWorkId);
        if (!data) {
          throw new Error('Assignment details were not found.');
        }

        const details = {
          ...data,
          status: normalizeLabel(data.status) || '—',
          priority: normalizeLabel(data.priority) || '—',
          images: (Array.isArray(data.imagePaths) ? data.imagePaths : []).map(
            (imagePath, index) => ({
              id: `${imagePath}-${index}`,
              url: getOrganizationImageUrl(imagePath),
            })
          ),
        };
        if (!cancelled) setAssignment(details);
      } catch (loadError) {
        console.error('Failed to load industry assignment details:', loadError);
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

    loadAssignment();

    return () => {
      cancelled = true;
    };
  }, [organizationWorkId]);

  return (
    <div className="h-screen flex bg-gray-50 overflow-hidden">
      <Navitem />

      <main className="flex-1 min-w-0 overflow-y-auto p-6 space-y-6">
        <div>
          <button
            type="button"
            onClick={() => navigate('/industry/my-projects')}
            className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4" /> Back to My Projects
          </button>

          <div className="flex items-center gap-3 mt-3">
            <h1 className="text-2xl font-bold text-gray-900">Project Details</h1>
            {assignment && (
              <span className="text-xs font-medium px-3 py-1 rounded-full bg-green-50 text-green-700">
                {assignment.status}
              </span>
            )}
          </div>
          {error && <p role="alert" className="text-sm text-red-600 mt-2">{error}</p>}
        </div>

        {loading ? (
          <p className="text-sm text-gray-500">Loading project details...</p>
        ) : assignment ? (
          <>
            <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="flex flex-col md:flex-row gap-5">
                <div className="w-full md:w-56 h-40 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-14 h-14 text-green-800" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold text-gray-900">{assignment.title}</h2>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-50 text-green-700">
                      P-{assignment.problemId}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {assignment.description || 'No description provided.'}
                  </p>

                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mt-5 text-sm">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs text-gray-400">Location</p>
                        <p className="text-gray-800 font-medium break-words">{assignment.address || '—'}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Building2 className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-400">Category</p>
                        <p className="text-gray-800 font-medium">{assignment.category || '—'}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Flag className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-400">Priority</p>
                        <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mt-0.5 ${
                          priorityStyles[assignment.priority] || 'bg-gray-100 text-gray-600'
                        }`}>
                          {assignment.priority}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <CalendarCheck className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-400">Status</p>
                        <span className="inline-block text-xs font-medium px-2 py-0.5 rounded-full mt-0.5 bg-green-50 text-green-700">
                          <CheckCircle2 className="w-3 h-3 inline mr-1" />
                          {assignment.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Briefcase className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-400">Company</p>
                        <p className="text-gray-800 font-medium">{assignment.company || '—'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-full bg-green-50 flex items-center justify-center">
                  <ImageIcon className="w-4 h-4 text-green-700" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Submitted Work Images</h3>
              </div>

              {assignment.images.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
                  {assignment.images.map((image, index) => (
                    <div key={image.id} className="aspect-[4/3] rounded-lg overflow-hidden bg-gray-100">
                      <img
                        src={image.url}
                        alt={`Work image ${index + 1}`}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No submitted work images are available.</p>
              )}
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
};

export default AssignmentDetails;
