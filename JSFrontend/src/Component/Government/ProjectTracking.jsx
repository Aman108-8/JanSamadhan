import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  User,
  ChevronDown,
  MapPin,
  Briefcase,
  ClipboardList,
  Clock,
  CheckCircle2,
  Eye,
  SlidersHorizontal,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Building2,
  Droplet,
  Zap,
  GraduationCap,
  HeartPulse,
  Trash2,
  Wheat,
  Sun,
  Loader2,
} from 'lucide-react';
import Navitem from './Navitem';
import { getAllProjectsForGovernment } from './Config/PublicApi'; // adjust path if needed

const PAGE_SIZE = 5;

const statusStyles = {
  'In Progress': 'bg-blue-50 text-blue-600',
  'Under Tender': 'bg-amber-50 text-amber-600',
  Completed: 'bg-green-50 text-green-700',
  Delayed: 'bg-red-50 text-red-500',
};

const categoryIcons = {
  Infrastructure: Building2,
  Water: Droplet,
  'Water & Sanitation': Droplet,
  Electricity: Zap,
  Education: GraduationCap,
  Healthcare: HeartPulse,
  Environment: Trash2,
  Agriculture: Wheat,
  'Renewable Energy': Sun,
};

const emptyFilters = { district: '', category: '', company: '', status: '' };

// "IN_PROGRESS" -> "In Progress", "under tender" -> "Under Tender"
const normalizeStatus = (value) => {
  if (!value) return 'Under Tender';
  return String(value)
    .replace(/_/g, ' ')
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
};

// Convert the backend record into the shape this page uses.
// Handles both a flat record and one that nests the problem.
const mapProject = (p) => {
  const problem = p.problem ?? p;
  const org = p.organization ?? p.org ?? {};
  const categoryName =
    typeof problem.category === 'object' ? problem.category?.name : problem.category;

  return {
    id: problem.id ?? p.problemId ?? p.id,
    title: problem.title || 'Untitled Problem',
    location: problem.village || problem.block || problem.address || '—',
    category: categoryName || 'General',
    district: problem.district || '—',
    company: org.companyName || p.companyName || 'Not assigned',
    status: normalizeStatus(p.status ?? p.projectStatus ?? problem.status),
  };
};

const unique = (list) => [...new Set(list.filter((v) => v && v !== '—'))].sort();

const FilterSelect = ({ value, onChange, placeholder, options }) => (
  <div className="relative">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="appearance-none text-sm border border-gray-200 rounded-md pl-3 pr-8 py-2 text-gray-600 bg-white focus:outline-none focus:ring-2 focus:ring-green-700"
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
    <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
  </div>
);

const ProjectTracking = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [applied, setApplied] = useState(emptyFilters); // filters in use
  const [draft, setDraft] = useState(emptyFilters); // filters picked but not applied yet
  const [page, setPage] = useState(1);

  // Load projects when the page opens
  const loadProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const { data } = await getAllProjectsForGovernment();
      const list = Array.isArray(data) ? data : [];
      setProjects(list.map(mapProject));
      setPage(1);
    } catch (err) {
      const status = err?.response?.status;
      setError(
        err?.code === 'ERR_NETWORK'
          ? 'Cannot reach the server. Please check your connection.'
          : status
            ? `Failed to load projects (error ${status}).`
            : 'Failed to load projects. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const options = useMemo(
    () => ({
      districts: unique(projects.map((p) => p.district)),
      categories: unique(projects.map((p) => p.category)),
      companies: unique(projects.map((p) => p.company)),
      statuses: unique(projects.map((p) => p.status)),
    }),
    [projects]
  );

  // Stat cards are calculated from the loaded data
  const stats = useMemo(() => {
    const count = (status) => projects.filter((p) => p.status === status).length;
    return [
      { label: 'Total Assigned', value: projects.length, icon: Briefcase, iconBg: 'bg-blue-50', iconColor: 'text-blue-600' },
      { label: 'In Progress', value: count('In Progress'), icon: Clock, iconBg: 'bg-blue-50', iconColor: 'text-blue-600' },
      { label: 'Completed', value: count('Completed'), icon: CheckCircle2, iconBg: 'bg-green-50', iconColor: 'text-green-600' },
    ];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return projects.filter((p) => {
      const matchesSearch =
        !q ||
        [p.title, p.location, String(p.id)].some((value) =>
          String(value).toLowerCase().includes(q)
        );

      return (
        matchesSearch &&
        (!applied.district || p.district === applied.district) &&
        (!applied.category || p.category === applied.category) &&
        (!applied.company || p.company === applied.company) &&
        (!applied.status || p.status === applied.status)
      );
    });
  }, [projects, search, applied]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const applyFilters = () => {
    setApplied(draft);
    setPage(1);
  };

  const resetFilters = () => {
    setDraft(emptyFilters);
    setApplied(emptyFilters);
    setSearch('');
    setPage(1);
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
                {options.districts.map((d) => (
                  <option key={d}>{d}</option>
                ))}lay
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
          {/* Page title */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Project Tracking</h1>
            <p className="text-sm text-gray-500 mt-1">
              Monitor the progress of assigned community projects and developmental works across districts.
            </p>
          </div>

          {error && (
            <div className="rounded-md bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 flex items-center justify-between gap-3">
              <span>{error}</span>
              <button type="button" onClick={loadProjects} className="text-xs font-medium underline">
                Retry
              </button>
            </div>
          )}

          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${s.iconBg}`}>
                    <Icon className={`w-5 h-5 ${s.iconColor}`} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-gray-600">{s.label}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-0.5">
                      {loading ? '—' : s.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Table card */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            {/* Card header and filters */}
            <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-green-50 flex items-center justify-center">
                  <ClipboardList className="w-4 h-4 text-green-700" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-gray-900">Track Project Progress</h2>
                  <p className="text-xs text-gray-500">Detailed view of developmental and resolving works.</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search projects..."
                    className="w-56 border border-gray-200 rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-700"
                  />
                </div>

                <FilterSelect
                  value={draft.district}
                  onChange={(v) => setDraft({ ...draft, district: v })}
                  placeholder="Districts"
                  options={options.districts}
                />
                <FilterSelect
                  value={draft.category}
                  onChange={(v) => setDraft({ ...draft, category: v })}
                  placeholder="Category"
                  options={options.categories}
                />
                <FilterSelect
                  value={draft.company}
                  onChange={(v) => setDraft({ ...draft, company: v })}
                  placeholder="Company"
                  options={options.companies}
                />
                <FilterSelect
                  value={draft.status}
                  onChange={(v) => setDraft({ ...draft, status: v })}
                  placeholder="Status"
                  options={options.statuses}
                />

                <button
                  type="button"
                  onClick={applyFilters}
                  className="flex items-center gap-1.5 text-sm font-medium text-green-800 border border-green-800 rounded-md px-3 py-2 hover:bg-green-50"
                >
                  <SlidersHorizontal className="w-4 h-4" /> Apply Filters
                </button>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 px-2 py-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto border border-gray-100 rounded-lg">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left text-xs text-gray-500 border-b border-gray-100">
                    <th className="py-3 px-4 font-medium">Problem ID</th>
                    <th className="py-3 px-4 font-medium">Problem Title</th>
                    <th className="py-3 px-4 font-medium">Category</th>
                    <th className="py-3 px-4 font-medium">District / Location</th>
                    <th className="py-3 px-4 font-medium">Assigned Company</th>
                    <th className="py-3 px-4 font-medium">Project Status</th>
                    <th className="py-3 px-4 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-gray-400">
                        <span className="inline-flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin" /> Loading projects...
                        </span>
                      </td>
                    </tr>
                  )}

                  {!loading && !error && pageItems.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-gray-400">
                        {projects.length === 0
                          ? 'No projects found.'
                          : 'No projects match these filters.'}
                      </td>
                    </tr>
                  )}

                  {!loading &&
                    pageItems.map((p) => {
                      const CatIcon = categoryIcons[p.category] || Building2;
                      return (
                        <tr key={p.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <span className="text-green-700 font-medium">#{p.id}</span>
                          </td>
                          <td className="py-3 px-4">
                            <p className="text-gray-800 font-medium">{p.title}</p>
                            <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3" /> {p.location}
                            </p>
                          </td>
                          <td className="py-3 px-4 text-gray-600">
                            <span className="flex items-center gap-1.5">
                              <CatIcon className="w-3.5 h-3.5 text-gray-400" />
                              {p.category}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-600">{p.district}</td>
                          <td className="py-3 px-4 text-gray-600">{p.company}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                                statusStyles[p.status] || 'bg-gray-100 text-gray-600'
                              }`}
                            >
                              {p.status}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <button
                              type="button"
                              onClick={() => navigate(`/government/project-tracking/${p.id}`)}
                              className="flex items-center gap-1.5 bg-green-900 hover:bg-green-950 text-white text-xs font-medium px-3 py-1.5 rounded-md"
                            >
                              <Eye className="w-3.5 h-3.5" /> Details
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <div className="flex items-center justify-end gap-1.5 mt-5">
                <button
                  type="button"
                  onClick={() => setPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="w-8 h-8 rounded-md border border-gray-200 text-gray-500 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    className={`w-8 h-8 rounded-md text-sm font-medium flex items-center justify-center ${
                      currentPage === n
                        ? 'bg-green-900 text-white'
                        : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {n}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="w-8 h-8 rounded-md border border-gray-200 text-gray-500 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ProjectTracking;