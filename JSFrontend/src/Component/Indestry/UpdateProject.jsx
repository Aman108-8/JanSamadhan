import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import exifr from 'exifr';
import {
  Search,
  User,
  MapPin,
  ChevronDown,
  ArrowLeft,
  Building2,
  Flag,
  CalendarCheck,
  Upload,
  X,
  CheckCircle2,
} from 'lucide-react';
import Navitem from './Component/Navitem';
import { addAssignmentImages, getAllProjects } from './Config/publicApi';

const priorityStyles = {
  Critical: 'bg-red-50 text-red-500',
  High: 'bg-orange-50 text-orange-600',
  Medium: 'bg-amber-50 text-amber-600',
  Low: 'bg-blue-50 text-blue-600',
};

const tabs = [
  'Overview',
  'Submit Work Proof',
  'Progress & Milestones',
  'Government Feedback',
  'Documents',
];

const toProjectViewModel = (problem) => {
  const category = problem.category;
  const level = typeof category === 'object' ? category?.level : null;

  return {
    id: problem.id,
    organizationWorkId: problem.organizationWorkId,
    title: problem.title,
    description: problem.description || 'No description provided.',
    location:
      [problem.village, problem.block, problem.district].filter(Boolean).join(', ') ||
      problem.address ||
      'Location not provided',
    category:
      typeof category === 'string' ? category : category?.name || 'Uncategorized',
    priority: level
      ? `${level.charAt(0)}${level.slice(1).toLowerCase()}`
      : 'Not specified',
    status: problem.completed ? 'Completed' : problem.acquired ? 'Acquired' : 'Not acquired',
    completed: Boolean(problem.completed),
  };
};

// Read GPS from the photo metadata; fall back to the device's current location.
const getDeviceLocation = () =>
  new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          source: 'device',
        }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });

const getImageLocation = async (file) => {
  try {
    const gps = await exifr.gps(file);

    if (gps?.latitude != null && gps?.longitude != null) {
      return {
        latitude: gps.latitude,
        longitude: gps.longitude,
        source: 'photo',
      };
    }
  } catch {
    // If photo metadata cannot be read, use the device location.
  }

  return getDeviceLocation();
};

const UploadImageSection = ({ organizationWorkId, uploadHandlerRef }) => {
  const [images, setImages] = useState([]);
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const imagesRef = useRef(images);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  // Revoke preview URLs when this component unmounts.
  useEffect(() => {
    return () => {
      imagesRef.current.forEach((img) => URL.revokeObjectURL(img.url));
    };
  }, []);

  const updateImage = (id, changes) => {
    setImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, ...changes } : img))
    );
  };

  const uploadImage = async (img) => {
    if (!organizationWorkId) {
      throw new Error('Organization work ID is missing. Please refresh the page.');
    }

    updateImage(img.id, { uploading: true, uploadError: '' });

    try {
      await addAssignmentImages(organizationWorkId, img.file);

      updateImage(img.id, {
        uploading: false,
        uploaded: true,
        uploadError: '',
      });
    } catch (error) {
      const responseData = error?.response?.data;
      const message =
        (typeof responseData === 'string' ? responseData : responseData?.message) ||
        error.message ||
        'Image upload failed. Please try again.';

      updateImage(img.id, {
        uploading: false,
        uploaded: false,
        uploadError: message,
      });

      throw new Error(message);
    }
  };

  // Expose an upload function to the parent Mark as Complete button.
  useEffect(() => {
    if (!uploadHandlerRef) return undefined;

    uploadHandlerRef.current = async () => {
      if (!organizationWorkId) {
        throw new Error('Organization work ID is missing. Please refresh the page.');
      }

      const currentImages = imagesRef.current;

      if (currentImages.length === 0) {
        throw new Error('Please select at least one proof image before completing the project.');
      }

      if (currentImages.some((img) => img.locating)) {
        throw new Error('Please wait until image location detection finishes.');
      }

      const pendingImages = currentImages.filter((img) => !img.uploaded);

      for (const img of pendingImages) {
        await uploadImage(img);
      }
    };

    return () => {
      uploadHandlerRef.current = null;
    };
  }, [images, organizationWorkId, uploadHandlerRef]);

  const handleFileChange = (event) => {
    const selected = Array.from(event.target.files || []).filter((file) =>
      file.type.startsWith('image/')
    );

    // Allow the same file to be selected again later.
    event.target.value = '';

    if (selected.length === 0) return;

    const newImages = selected.map((file) => ({
      id: `${file.name}-${file.lastModified}-${Math.random()}`,
      file,
      url: URL.createObjectURL(file),
      location: null,
      locating: true,
      uploading: false,
      uploaded: false,
      uploadError: '',
    }));

    setImages((prev) => [...prev, ...newImages]);

    newImages.forEach(async (img) => {
      const location = await getImageLocation(img.file);

      updateImage(img.id, {
        location,
        locating: false,
      });

      // Fill the coordinate fields from the first available detected location.
      if (location) {
        setLatitude((prev) => prev || location.latitude.toFixed(6));
        setLongitude((prev) => prev || location.longitude.toFixed(6));
      }
    });
  };

  const removeImage = (id) => {
    setImages((prev) => {
      const target = prev.find((img) => img.id === id);

      if (target) {
        URL.revokeObjectURL(target.url);
      }

      return prev.filter((img) => img.id !== id);
    });
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-6">
      <div>
        <h3 className="text-base font-bold text-gray-900">Upload Image Proof</h3>
        <p className="text-sm text-gray-500 mt-1">
          Select site photos. They will be uploaded when you click Mark as Complete.
        </p>
      </div>

      <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-lg p-8 cursor-pointer hover:border-green-700 hover:bg-gray-50 transition">
        <Upload className="w-6 h-6 text-gray-400" />
        <span className="text-sm font-medium text-gray-700">Click to select images</span>
        <span className="text-xs text-gray-400">PNG, JPG and other image formats</span>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {images.map((img) => (
            <div
              key={img.id}
              className="relative rounded-lg overflow-hidden border border-gray-200"
            >
              <img
                src={img.url}
                alt={img.file.name}
                className="w-full h-36 object-cover"
              />

              <button
                type="button"
                onClick={() => removeImage(img.id)}
                disabled={img.uploading || img.uploaded}
                className="absolute top-2 right-2 bg-white/95 text-gray-700 hover:text-red-600 rounded-full p-1 disabled:opacity-40"
                aria-label="Remove image"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              <div className="px-2 py-2 text-xs">
                {img.locating ? (
                  <p className="flex items-center gap-1 text-gray-400">
                    <MapPin className="w-3 h-3" />
                    Detecting location...
                  </p>
                ) : img.location ? (
                  <p className="flex items-center gap-1 text-green-700">
                    <MapPin className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">
                      Lat {img.location.latitude.toFixed(5)}, Lon{' '}
                      {img.location.longitude.toFixed(5)}
                    </span>
                    <span className="text-gray-400 flex-shrink-0">
                      ({img.location.source === 'photo' ? 'from photo' : 'device'})
                    </span>
                  </p>
                ) : (
                  <p className="text-amber-600">Location unavailable</p>
                )}

                <p className="truncate text-gray-400 mt-1">{img.file.name}</p>

                <p
                  className={`mt-2 font-medium ${
                    img.uploaded
                      ? 'text-green-700'
                      : img.uploading
                        ? 'text-blue-600'
                        : img.uploadError
                          ? 'text-red-600'
                          : 'text-gray-500'
                  }`}
                >
                  {img.uploaded
                    ? 'Uploaded'
                    : img.uploading
                      ? 'Uploading...'
                      : img.uploadError
                        ? 'Upload failed'
                        : 'Ready to upload'}
                </p>

                {img.uploadError && (
                  <p className="mt-1 text-xs text-red-600" role="alert">
                    {img.uploadError}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="latitude"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Latitude
          </label>
          <input
            id="latitude"
            type="number"
            step="any"
            value={latitude}
            onChange={(event) => setLatitude(event.target.value)}
            placeholder="e.g. 23.3478"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-700"
          />
        </div>

        <div>
          <label
            htmlFor="longitude"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Longitude
          </label>
          <input
            id="longitude"
            type="number"
            step="any"
            value={longitude}
            onChange={(event) => setLongitude(event.target.value)}
            placeholder="e.g. 85.3287"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-700"
          />
        </div>
      </div>

      <p className="text-xs text-gray-500">
        Note: the current upload API stores the image file. The latitude and longitude
        fields are displayed here but are not sent to the backend by this API.
      </p>
    </div>
  );
};

const UpdateProject = () => {
  const navigate = useNavigate();
  const { projectId } = useParams();

  const [activeTab, setActiveTab] = useState('Submit Work Proof');
  const [project, setProject] = useState(null);
  const [status, setStatus] = useState('');
  const [completing, setCompleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [companyName, setCompanyName] = useState('Industry Partner');

  const uploadHandlerRef = useRef(null);
  const isCompleted = status === 'Completed';

  useEffect(() => {
    let cancelled = false;

    const loadProject = async () => {
      try {
        let organization;

        try {
          organization = JSON.parse(localStorage.getItem('organization') || 'null');
        } catch {
          throw new Error('Your saved organization session is invalid. Please sign in again.');
        }

        if (!organization?.id) {
          throw new Error('Please sign in as an organization to view this project.');
        }

        const { data } = await getAllProjects(organization.id);

        if (!Array.isArray(data)) {
          throw new Error('The server returned an invalid project list.');
        }

        const selectedProblem = data.find(
          (problem) => String(problem.id) === String(projectId)
        );

        if (!selectedProblem) {
          throw new Error('This problem was not found among your acquired projects.');
        }

        if (!selectedProblem.organizationWorkId) {
          throw new Error(
            'The assignment ID is missing. Make sure getAllProject() returns organizationWorkId.'
          );
        }

        const selectedProject = toProjectViewModel(selectedProblem);

        if (!cancelled) {
          setCompanyName(organization.companyName || 'Industry Partner');
          setProject(selectedProject);
          setStatus(selectedProject.status);
        }
      } catch (error) {
        if (!cancelled) {
          const responseData = error?.response?.data;
          const message =
            typeof responseData === 'string' ? responseData : responseData?.message;

          setLoadError(
            message || error.message || 'Unable to load this project. Please try again.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadProject();

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  const handleComplete = async () => {
    if (isCompleted || !project || completing) return;

    const confirmed = window.confirm(
      'Upload all selected proof images and mark this project as complete?'
    );

    if (!confirmed) return;

    try {
      setCompleting(true);

      if (!uploadHandlerRef.current) {
        throw new Error('Image upload is not ready. Please try again.');
      }

      await uploadHandlerRef.current();

      // This changes the frontend state only. A backend completion API is
      // required to save this status permanently.
      setStatus('Completed');

      window.alert('All proof images uploaded successfully. Project marked as complete.');
    } catch (error) {
      window.alert(error.message || 'Unable to upload proof images. Please try again.');
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className="h-screen flex bg-gray-50 overflow-hidden">
      <Navitem />

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between flex-shrink-0">
          <div className="relative w-96">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search projects, challenges, locations..."
              className="w-full bg-gray-50 border border-gray-200 rounded-md pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700"
            />
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              className="text-sm text-gray-600 border border-gray-200 rounded-md px-3 py-1.5 flex items-center gap-1"
            >
              <MapPin className="w-3.5 h-3.5" />
              All Districts
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                <User className="w-4 h-4 text-gray-500" />
              </div>
              <div className="leading-tight">
                <p className="text-sm font-medium text-gray-800">{companyName}</p>
                <p className="text-[10px] text-gray-400">Industry Partner</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 min-w-0 overflow-y-auto p-6 space-y-5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to My Projects
          </button>

          {loading ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-10 text-center text-gray-500">
              Loading project details...
            </div>
          ) : loadError ? (
            <div
              className="bg-red-50 border border-red-200 rounded-xl p-5 text-sm text-red-700"
              role="alert"
            >
              {loadError}
            </div>
          ) : project ? (
            <>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="w-full sm:w-44 h-32 rounded-lg flex-shrink-0 bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center">
                    <Building2 className="w-12 h-12 text-green-800" />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="text-lg font-bold text-gray-900">{project.title}</h1>
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-50 text-green-700">
                        P-{project.id}
                      </span>
                    </div>

                    <p className="text-sm text-gray-500 mt-1 leading-relaxed">
                      {project.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-8 gap-y-2 mt-3 text-sm">
                      <span className="flex items-center gap-1.5 text-gray-600">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                        <span>
                          <span className="text-gray-400 text-xs block leading-none">
                            Location
                          </span>
                          {project.location}
                        </span>
                      </span>

                      <span className="flex items-center gap-1.5 text-gray-600">
                        <Building2 className="w-3.5 h-3.5 text-gray-400" />
                        <span>
                          <span className="text-gray-400 text-xs block leading-none">
                            Category
                          </span>
                          {project.category}
                        </span>
                      </span>

                      <span className="flex items-center gap-1.5 text-gray-600">
                        <Flag className="w-3.5 h-3.5 text-gray-400" />
                        <span>
                          <span className="text-gray-400 text-xs block leading-none">
                            Priority
                          </span>
                          <span
                            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                              priorityStyles[project.priority] || 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {project.priority}
                          </span>
                        </span>
                      </span>

                      <span className="flex items-center gap-1.5 text-gray-600">
                        <CalendarCheck className="w-3.5 h-3.5 text-gray-400" />
                        <span>
                          <span className="text-gray-400 text-xs block leading-none">
                            Status
                          </span>
                          <span
                            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                              isCompleted
                                ? 'bg-gray-100 text-gray-600'
                                : 'bg-green-50 text-green-700'
                            }`}
                          >
                            {status}
                          </span>
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 mt-5 border-t border-gray-100 pt-3 overflow-x-auto">
                  {tabs.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`pb-2 text-sm font-medium whitespace-nowrap border-b-2 -mb-px ${
                        activeTab === tab
                          ? 'text-green-800 border-green-800'
                          : 'text-gray-500 border-transparent hover:text-gray-700'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {activeTab === 'Submit Work Proof' ? (
                <>
                  <UploadImageSection
                    organizationWorkId={project.organizationWorkId}
                    uploadHandlerRef={uploadHandlerRef}
                  />

                  <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        Finish this project
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        All selected proof images will upload before completion.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleComplete}
                      disabled={isCompleted || completing}
                      className={`flex items-center justify-center gap-2 text-sm font-medium px-5 py-2.5 rounded-md whitespace-nowrap ${
                        isCompleted
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-green-900 hover:bg-green-950 text-white disabled:opacity-50'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {isCompleted
                        ? 'Completed'
                        : completing
                          ? 'Uploading & Completing...'
                          : 'Mark as Complete'}
                    </button>
                  </div>
                </>
              ) : (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-10 text-center text-sm text-gray-400">
                  {activeTab} content goes here.
                </div>
              )}
            </>
          ) : null}
        </main>
      </div>
    </div>
  );
};

export default UpdateProject;