import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  User,
  MapPin,
  Briefcase,
  Building2,
  Droplet,
  Zap,
  Wheat,
  HeartPulse,
  Leaf,
  Calendar,
  ClipboardList,
  ChevronDown,
  Send,
  X,
} from 'lucide-react';
import Navitem from './Component/Navitem'; // adjust path to wherever Navitem.jsx lives
import { getAllProjects } from './Config/publicApi';

const categoryIcons = {
  Infrastructure: Building2,
  'Water & Sanitation': Droplet,
  Electricity: Zap,
  Agriculture: Wheat,
  Healthcare: HeartPulse,
  Environment: Leaf,
};

const statusStyles = {
  Acquired: 'bg-green-50 text-green-700',
  Completed: 'bg-blue-50 text-blue-700',
};

const tabs = ['All Projects', 'Completed'];

const formatDate = (value) => {
  if (!value) return 'Not available';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Not available' : date.toLocaleDateString();
};

const toProjectViewModel = (problem, companyName) => ({
  id: problem.id,
  organizationWorkId: problem.organizationWorkId,
  name: problem.title,
  org: companyName,
  problem: problem.description || 'No description provided.',
  location: [problem.village, problem.block, problem.district].filter(Boolean).join(', ') || 'Location not provided',
  category:
    typeof problem.category === 'string'
      ? problem.category
      : problem.category?.name || 'Uncategorized',
  status: problem.completed ? 'Completed' : 'Acquired',
  description: problem.description || 'No description provided.',
  createdAt: formatDate(problem.createdAt),
});

const MyProject = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('All Projects');
  const [projects, setProjects] = useState([]);
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [companyName, setCompanyName] = useState('Industry Partner');

  useEffect(() => {
    let cancelled = false;

    const loadProjects = async () => {
      try {
        let organization;
        try {
          organization = JSON.parse(localStorage.getItem('organization') || 'null');
        } catch {
          throw new Error('Your saved organization session is invalid. Please sign in again.');
        }

        if (!organization?.id) {
          throw new Error('Please sign in as an organization to view your projects.');
        }

        const { data } = await getAllProjects(organization.id);
        if (!Array.isArray(data)) {
          throw new Error('The server returned an invalid project list.');
        }

        const assignedProjects = data.map((problem) =>
          toProjectViewModel(problem, organization.companyName || 'Your company')
        );
        const activeProjects = assignedProjects.filter(
          (project) => project.status !== 'Completed'
        );
        if (!cancelled) {
          setCompanyName(organization.companyName || 'Industry Partner');
          setProjects(assignedProjects);
          setSelected(activeProjects[0] || null);
        }
      } catch (error) {
        if (!cancelled) {
          const responseData = error?.response?.data;
          const message = typeof responseData === 'string' ? responseData : responseData?.message;
          setLoadError(message || error.message || 'Unable to load your projects. Please try again.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadProjects();
    return () => {
      cancelled = true;
    };
  }, []);

  // Adjust this route to wherever UpdateProject.jsx is actually mounted.
  const goToUpdate = (project) => {
    navigate(`/industry/projects/${project.id}/update`);
  };

  const goToDetails = (project) => {
    navigate(`/industry/projects/${project.organizationWorkId}/details`);
  };

  const completedProjects = projects.filter(
    (project) => project.status === 'Completed'
  );
  const activeProjects = projects.filter(
    (project) => project.status !== 'Completed'
  );
  const visibleProjects =
    activeTab === 'Completed' ? completedProjects : activeProjects;
  const tabCounts = {
    'All Projects': activeProjects.length,
    Completed: completedProjects.length,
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
              placeholder="Search problems, locations, categories..."
              className="w-full bg-gray-50 border border-gray-200 rounded-md pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700"
            />
          </div>

          <div className="flex items-center gap-4">
            <button className="text-sm text-gray-600 border border-gray-200 rounded-md px-3 py-1.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> All Districts <ChevronDown className="w-3.5 h-3.5" />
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

        <div className="flex-1 flex overflow-hidden">
          {/* Left: list */}
          <main className="flex-1 min-w-0 overflow-y-auto">
            <div className="px-6 pt-6">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-full bg-green-50 flex items-center justify-center flex-shrink-0">
                  <Briefcase className="w-5 h-5 text-green-700" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">My Projects</h1>
                  <p className="text-sm text-gray-500 mt-1">
                    Track your active projects and view updates. Your contributions are making a difference.
                  </p>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex items-center gap-6 mt-5 border-b border-gray-200">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => {
                      setActiveTab(tab);
                      const tabProjects = tab === 'Completed' ? completedProjects : activeProjects;
                      setSelected(tabProjects[0] || null);
                      setPage(1);
                    }}
                    className={`flex items-center gap-2 pb-3 text-sm font-medium border-b-2 -mb-px ${
                      activeTab === tab
                        ? 'text-green-800 border-green-800'
                        : 'text-gray-500 border-transparent hover:text-gray-700'
                    }`}
                  >
                    {tab}
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        activeTab === tab ? 'bg-green-800 text-white' : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {tabCounts[tab]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Filters */}
            <div className="px-6 mt-5">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by project name, location or ID..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-md pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700"
                  />
                </div>
                <select className="text-sm border border-gray-200 rounded-md px-3 py-1.5 text-gray-600">
                  <option>District</option>
                </select>
                <select className="text-sm border border-gray-200 rounded-md px-3 py-1.5 text-gray-600">
                  <option>Category</option>
                </select>
                <select className="text-sm border border-gray-200 rounded-md px-3 py-1.5 text-gray-600">
                  <option>Status</option>
                </select>
                <button className="bg-green-900 hover:bg-green-950 text-white text-sm font-medium px-4 py-1.5 rounded-md">
                  Apply Filters
                </button>
                <button className="text-sm text-gray-500 px-2 py-1.5">Reset</button>
              </div>
            </div>

            {/* Table */}
            <div className="px-6 mt-5 pb-6">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                      <th className="pb-2 font-medium pr-4">ID</th>
                      <th className="pb-2 font-medium pr-4">Project Name</th>
                      <th className="pb-2 font-medium pr-4">Problem/Challenge</th>
                      <th className="pb-2 font-medium pr-4">Location</th>
                      <th className="pb-2 font-medium pr-4">Category</th>
                      <th className="pb-2 font-medium pr-4">Status</th>
                      <th className="pb-2 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="7" className="py-8 text-center text-gray-500">
                          Loading your acquired projects...
                        </td>
                      </tr>
                    ) : loadError ? (
                      <tr>
                        <td colSpan="7" className="py-8 text-center text-red-600" role="alert">
                          {loadError}
                        </td>
                      </tr>
                    ) : visibleProjects.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="py-8 text-center text-gray-500">
                          {activeTab === 'Completed'
                            ? 'No projects have been marked as completed yet.'
                            : 'You have not acquired any projects yet.'}
                        </td>
                      </tr>
                    ) : visibleProjects.map((p) => {
                      const CatIcon = categoryIcons[p.category] || Building2;
                      const isActive = selected?.id === p.id;
                      return (
                        <tr
                          key={p.id}
                          onClick={() => setSelected(p)}
                          className={`border-b border-gray-50 last:border-0 cursor-pointer ${
                            isActive ? 'bg-green-50/60' : 'hover:bg-gray-50'
                          }`}
                        >
                          <td className="py-3 pr-4 text-gray-500 align-top">P-{p.id}</td>
                          <td className="py-3 pr-4 align-top">
                            <p className="text-gray-800 font-medium">{p.name}</p>
                            <p className="text-[11px] text-gray-400">By {p.org}</p>
                          </td>
                          <td className="py-3 pr-4 text-gray-600 align-top">{p.problem}</td>
                          <td className="py-3 pr-4 align-top">
                            <p className="text-gray-600 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-gray-400" /> {p.location}
                            </p>
                          </td>
                          <td className="py-3 pr-4 text-gray-600 align-top">
                            <span className="flex items-center gap-1.5">
                              <CatIcon className="w-3.5 h-3.5 text-gray-400" />
                              {p.category}
                            </span>
                          </td>
                          <td className="py-3 pr-4 align-top">
                            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusStyles[p.status]}`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="py-3 align-top">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (p.status === 'Completed') {
                                  goToDetails(p);
                                } else {
                                  goToUpdate(p);
                                }
                              }}
                              className="bg-green-900 hover:bg-green-950 text-white text-xs font-medium px-3 py-1.5 rounded-md flex items-center gap-1 whitespace-nowrap"
                            >
                              {p.status === 'Completed' ? 'Details ›' : 'Update ›'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between mt-5">
                <p className="text-xs text-gray-400">
                  Showing 1–{visibleProjects.length} of {visibleProjects.length} projects
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="w-8 h-8 rounded-md border border-gray-200 text-gray-500 text-sm flex items-center justify-center hover:bg-gray-50"
                  >
                    ‹
                  </button>
                  <button className="w-8 h-8 rounded-md bg-green-900 text-white text-sm font-medium flex items-center justify-center">
                    {page}
                  </button>
                  <button
                    onClick={() => setPage((p) => p + 1)}
                    className="w-8 h-8 rounded-md border border-gray-200 text-gray-500 text-sm flex items-center justify-center hover:bg-gray-50"
                  >
                    ›
                  </button>
                </div>
              </div>
            </div>
          </main>

          {/* Right: detail panel */}
          {selected && (
            <aside className="w-80 flex-shrink-0 border-l border-gray-200 bg-gray-50 overflow-y-auto p-5">
              <div className="flex items-center justify-end mb-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close project details"
                  className="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-xl overflow-hidden relative -mt-2">
                <div className="w-full h-36 bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center">
                  <Building2 className="w-12 h-12 text-green-800" />
                </div>
                <span className={`absolute top-2 right-2 text-xs font-medium px-2.5 py-1 rounded-full bg-white/95 ${
                  statusStyles[selected.status]
                }`}>
                  {selected.status}
                </span>
              </div>

              <h2 className="text-lg font-bold text-gray-900 mt-3">{selected.name}</h2>
              <p className="text-xs text-gray-400">P-{selected.id}</p>

              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-gray-400">
                    <Building2 className="w-3.5 h-3.5" /> Category
                  </span>
                  <span className="text-gray-800 font-medium">{selected.category}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-gray-400">
                    <MapPin className="w-3.5 h-3.5" /> Location
                  </span>
                  <span className="text-gray-800 font-medium">
                    {selected.location}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-gray-400">
                    <Calendar className="w-3.5 h-3.5" /> Created
                  </span>
                  <span className="text-gray-800 font-medium">{selected.createdAt}</span>
                </div>
              </div>

              <div className="bg-green-50 border border-green-100 rounded-xl p-4 mt-5">
                <p className="text-sm font-semibold text-green-900 flex items-center gap-2">
                  <ClipboardList className="w-4 h-4" /> Problem Details
                </p>
                <p className="text-xs text-green-800 mt-2 leading-relaxed">{selected.description}</p>
              </div>

              {selected.status !== 'Completed' && (
                <button
                  onClick={() => goToUpdate(selected)}
                  className="w-full bg-green-900 hover:bg-green-950 text-white text-sm font-medium py-2.5 rounded-md mt-6 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" /> Update
                </button>
              )}
            </aside>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyProject;