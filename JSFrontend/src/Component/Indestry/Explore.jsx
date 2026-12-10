import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, User, MapPin, Building2, Droplet, Lightbulb, Wheat, HeartPulse, GraduationCap, Trash2, Sun, Send, ExternalLink, ArrowUpRight, X, Loader2} from 'lucide-react';
import Navitem from './Component/Navitem'; // adjust path to wherever Navitem.jsx lives
import { getAllProblems, acceptChallenge } from './Config/publicApi'; // adjust path if needed

const PAGE_SIZE = 10;
const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1545459702-9d3e3b0cb9a6?w=600&q=80';

const priorityStyles = {
  Critical: 'bg-red-50 text-red-500',
  High: 'bg-orange-50 text-orange-600',
  Medium: 'bg-amber-50 text-amber-600',
  Low: 'bg-green-50 text-green-700',
};

const categoryIcons = {
  Infrastructure: Building2,
  'Water & Sanitation': Droplet,
  Electricity: Lightbulb,
  Agriculture: Wheat,
  Healthcare: HeartPulse,
  Education: GraduationCap,
  Environment: Trash2,
  'Renewable Energy': Sun,
};

// Convert "CRITICAL" -> "Critical" so it matches priorityStyles
const formatPriority = (value) => {
  if (!value) return 'Medium';
  const s = String(value).toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const formatDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (isNaN(d)) return '—';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

// Map the backend ProblemDto into the shape this UI uses
const mapProblem = (p) => {
  const categoryName =
    typeof p.category === 'object' ? p.category?.name : p.category;
  const category = categoryName || 'General';

  return {
    id: p.id,
    displayId: `P-${p.id}`,
    title: p.title || 'Untitled Problem',
    sub: p.village || p.block || p.address || '—',
    category,
    district: p.district || '—',
    date: formatDate(p.createdAt),
    priority: formatPriority(p.priority ?? p.level),
    reportCount: p.reportCount ?? p.reports?.length ?? 0,
    image: p.image || DEFAULT_IMAGE,
    description: p.description || 'No description provided.',
    location: [p.village, p.block, p.district].filter(Boolean).join(', ') || '—',
    latitude: p.latitude,
    longitude: p.longitude,
    expertise: Array.isArray(p.expertise) && p.expertise.length ? p.expertise : [category],
    acquired: p.acquired ?? false
  };
};

const Explore = () => {
  const navigate = useNavigate();
  const [problems, setProblems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [acceptingId, setAcceptingId] = useState(null);

  // Load problems from the backend when the page opens
  useEffect(() => {
    let cancelled = false;

    const loadProblems = async () => {
      try {
        setLoading(true);
        setError('');
        const { data } = await getAllProblems();
        if (cancelled) return;

        const mapped = (Array.isArray(data) ? data : []).map(mapProblem);
        setProblems(mapped);
        setSelected(mapped[0] ?? null);
        setPage(1);
      } catch (err) {
        if (cancelled) return;
        const status = err?.response?.status;
        setError(
          err?.code === 'ERR_NETWORK'
            ? 'Cannot reach the server. Please check your connection.'
            : status
              ? `Failed to load problems (error ${status}).`
              : 'Failed to load problems. Please try again.'
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadProblems();
    return () => {
      cancelled = true;
    };
  }, []);

  const totalPages = Math.max(1, Math.ceil(problems.length / PAGE_SIZE));
  const pageItems = problems.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Primary action: jump straight to the Challenge tied to this problem.
  const handleAcceptChallenge = async (problem) => {
    try {
      const organization = JSON.parse(
        localStorage.getItem("organization")
      );

      const organizationId = organization?.id;

      if (!organizationId) {
        alert("Organization ID not found. Please login again.");
        return;
      }

      setAcceptingId(problem.id);

      await acceptChallenge(organizationId, problem.id);

      // Update problem in the list
      setProblems(prev =>
        prev.map(p =>
          p.id === problem.id ? { ...p, acquired: true } : p
        )
      );

      // Update selected problem in the detail panel
      setSelected(prev =>
        prev?.id === problem.id ? { ...prev, acquired: true } : prev
      );

      alert("Challenge acquired successfully!");

    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to accept challenge"
      );
    } finally {
      setAcceptingId(null);
    }
  };

  return (
    <div className="h-screen flex bg-gray-50 overflow-hidden">
      <Navitem />

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex justify-end flex-shrink-0">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                <User className="w-4 h-4 text-gray-500" />
              </div>
              <div className="leading-tight">
                <p className="text-sm font-medium text-gray-800">Ramesh Singh</p>
                <p className="text-[10px] text-gray-400">Industry Partner</p>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          {/* Left: list */}
          <main className="flex-1 min-w-0 overflow-y-auto">
            {/* Filters */}
            <div className="sticky top-0 z-10 bg-gray-50 px-3 pt-3 pb-3">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by problem name, location or keyword..."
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
                  <option>Priority</option>
                </select>
                <button className="bg-green-900 hover:bg-green-950 text-white text-sm font-medium px-4 py-1.5 rounded-md">
                  Apply Filters
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="px-3 pb-6">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <h3 className="text-sm font-semibold text-gray-800 mb-4">
                  {loading ? 'Loading problems...' : `Showing ${problems.length} verified problems`}
                </h3>

                {error && (
                  <div className="mb-4 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 flex items-center justify-between gap-3">
                    <span>{error}</span>
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="text-xs font-medium underline"
                    >
                      Retry
                    </button>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                        <th className="pb-2 font-medium pr-4">ID</th>
                        <th className="pb-2 font-medium pr-4">Problem</th>
                        <th className="pb-2 font-medium pr-4">Category</th>
                        <th className="pb-2 font-medium pr-4">District</th>
                        <th className="pb-2 font-medium pr-4">Date</th>
                        <th className="pb-2 font-medium pr-4">Priority</th>
                        <th className="pb-2 font-medium pr-4">Status</th>
                        <th className="pb-2 font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading && (
                        <tr>
                          <td colSpan={8} className="py-10 text-center text-gray-400">
                            <span className="inline-flex items-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" /> Loading problems...
                            </span>
                          </td>
                        </tr>
                      )}

                      {!loading && !error && problems.length === 0 && (
                        <tr>
                          <td colSpan={8} className="py-10 text-center text-gray-400">
                            No verified problems found.
                          </td>
                        </tr>
                      )}

                      {!loading &&
                        pageItems.map((p) => {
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
                              <td className="py-3 pr-4 text-gray-500">{p.displayId}</td>
                              <td className="py-3 pr-4">
                                <p className="text-gray-800 font-medium">{p.title}</p>
                                <p className="text-[11px] text-gray-400 flex items-center gap-1">
                                  <MapPin className="w-3 h-3" /> {p.sub}
                                </p>
                              </td>
                              <td className="py-3 pr-4 text-gray-600">
                                <span className="flex items-center gap-1.5">
                                  <CatIcon className="w-3.5 h-3.5 text-gray-400" />
                                  {p.category}
                                </span>
                              </td>
                              <td className="py-3 pr-4 text-gray-600">{p.district}</td>
                              <td className="py-3 pr-4 text-gray-600">{p.date}</td>
                              <td className="py-3 pr-4">
                                <span
                                  className={`text-xs font-medium px-2 py-1 rounded-full ${
                                    priorityStyles[p.priority] || priorityStyles.Medium
                                  }`}
                                >
                                  {p.priority}
                                </span>
                              </td>
                              <td className="py-3 pr-4">
                                <span className="text-xs font-medium px-2 py-1 rounded-full bg-green-50 text-green-700">
                                  Verified
                                </span>
                              </td>
                              <td className="py-3">
                                {/*<button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAcceptChallenge(p);
                                  }}
                                  disabled={acceptingId === p.id}
                                  className="bg-green-900 hover:bg-green-950 text-white text-xs font-medium px-3 py-1.5 rounded-md flex items-center gap-1"
                                >
                                  {acceptingId === p.id ? 'Accepting...' : 'Accept'} <ArrowUpRight className="w-3.5 h-3.5" />
                                </button>*/}

                                {p.acquired ? (
                                  <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-500 text-xs font-medium px-3 py-1.5 rounded-md">
                                    Acquired
                                  </span>
                                ) : (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleAcceptChallenge(p);
                                    }}
                                    disabled={acceptingId === p.id}
                                    className="bg-green-900 hover:bg-green-950 text-white text-xs font-medium px-3 py-1.5 rounded-md flex items-center gap-1"
                                  >
                                    {acceptingId === p.id ? 'Accepting...' : 'Accept'}
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {!loading && problems.length > PAGE_SIZE && (
                  <div className="flex items-center justify-end gap-1.5 mt-5">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="w-8 h-8 rounded-md border border-gray-200 text-gray-500 text-sm flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"
                    >
                      ‹
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                      <button
                        key={n}
                        onClick={() => setPage(n)}
                        className={`w-8 h-8 rounded-md text-sm font-medium flex items-center justify-center ${
                          page === n
                            ? 'bg-green-900 text-white'
                            : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="w-8 h-8 rounded-md border border-gray-200 text-gray-500 text-sm flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"
                    >
                      ›
                    </button>
                  </div>
                )}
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
                  aria-label="Close problem details"
                  className="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-xl overflow-hidden relative">
                <img src={selected.image} alt={selected.title} className="w-full h-36 object-cover" />
                <span className="absolute top-2 right-2 bg-white/95 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full">
                  Verified
                </span>
              </div>

              <p className="text-xs text-gray-400 mt-3">{selected.displayId}</p>
              <h2 className="text-lg font-bold text-gray-900">{selected.title}</h2>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">{selected.description}</p>

              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-gray-400">
                    <Building2 className="w-3.5 h-3.5" /> Category
                  </span>
                  <span className="text-gray-800 font-medium">{selected.category}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-gray-400">
                    <MapPin className="w-3.5 h-3.5" /> District
                  </span>
                  <span className="text-gray-800 font-medium">{selected.district}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-gray-400">
                    <span className="w-3.5 h-3.5 inline-block">●</span> Priority
                  </span>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      priorityStyles[selected.priority] || priorityStyles.Medium
                    }`}
                  >
                    {selected.priority}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Date Reported</span>
                  <span className="text-gray-800 font-medium">{selected.date}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Report Count</span>
                  <span className="text-gray-800 font-medium">{selected.reportCount}</span>
                </div>
              </div>

              <div className="border-t border-gray-200 mt-5 pt-5">
                <p className="text-sm font-semibold text-gray-800 mb-2">Location</p>
                <div className="h-24 rounded-lg bg-green-50 border border-green-100 flex items-center justify-center relative overflow-hidden">
                  <MapPin className="w-5 h-5 text-red-500" />
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-500">{selected.location}</span>
                  {selected.latitude != null && selected.longitude != null && (
                    <a
                      href={`https://www.google.com/maps?q=${selected.latitude},${selected.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-green-700 font-medium flex items-center gap-1 hover:underline"
                    >
                      View on Map <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              <div className="border-t border-gray-200 mt-5 pt-5">
                <p className="text-sm font-semibold text-gray-800 mb-2">Required Expertise</p>
                <div className="flex flex-wrap gap-2">
                  {selected.expertise.map((skill) => (
                    <span
                      key={skill}
                      className="text-xs font-medium px-2.5 py-1 rounded-full bg-green-50 text-green-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/*<button
                onClick={() => handleAcceptChallenge(selected)} disabled={acceptingId === selected.id}
                className="w-full bg-green-900 hover:bg-green-950 text-white text-sm font-medium py-2.5 rounded-md mt-6 flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> {acceptingId === selected.id ? 'Accepting...' : 'Accept Challenge'}
              </button>*/}

              {selected.acquired ? (
                <div className="w-full bg-gray-100 text-gray-500 text-sm font-medium py-2.5 rounded-md mt-6 flex items-center justify-center gap-2">
                  Acquired
                </div>
              ) : (
                <button
                  onClick={() => handleAcceptChallenge(selected)}
                  disabled={acceptingId === selected.id}
                  className="w-full bg-green-900 hover:bg-green-950 text-white text-sm font-medium py-2.5 rounded-md mt-6 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  {acceptingId === selected.id ? 'Accepting...' : 'Accept Challenge'}
                </button>
              )}
            </aside>
          )}
        </div>
      </div>
    </div>
  );
};

export default Explore;