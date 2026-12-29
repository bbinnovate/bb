"use client";

import { useEffect, useRef, useState } from "react";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/legacy/lib/firebase";
import { DateRange, Range } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { ChevronDown } from "lucide-react"; // 🔹 for dropdown arrows

// One CSV cell: no "undefined", quotes escaped, line breaks flattened,
// and a leading = + - @ neutralised so Excel won't run it as a formula
const csvCell = (value: unknown): string => {
  let text = value === undefined || value === null ? "" : String(value);
  text = text.replace(/\r\n|\r|\n/g, " ").trim();
  const plainNumber = /^[+-]?[\d\s().-]+$/.test(text); // e.g. +91 98765 43210
  if (!plainNumber && /^[=+\-@\t]/.test(text)) text = "'" + text;
  return `"${text.replace(/"/g, '""')}"`;
};

// Unambiguous date (2026-12-09) for the Date column and file name
const formatDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Range far in the past: the picker shows nothing selected in the current month
// (kept as one constant array so the calendar doesn't re-jump on every render)
const EMPTY_PICKER_RANGES = [{ startDate: new Date(0), endDate: new Date(0), key: "selection" }];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

// Compact page list: 1 … 4 5 [6] 7 8 … 172
function getPageItems(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((p) => pages.add(p));
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((p) => pages.add(p));
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const items: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) items.push("…");
    items.push(p);
  });
  return items;
}

type CareerApp = {
  id: string;
  name: string;
  email: string;
  phone: string;
  jobTitle: string;
  cvUrl: string;
  portfolio: string;
  message: string;
  availability: string;
  performanceMarketing?: {
    experience?: string;
    platforms?: string[];
    objectives?: string[];
    adBudget?: string;
  };
  createdAt?: { seconds: number };
  role?: string; // Added optional role field
};

export default function CareerApplications() {
  const [applications, setApplications] = useState<CareerApp[]>([]);
  const [filteredApps, setFilteredApps] = useState<CareerApp[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedJob, setSelectedJob] = useState("");
  const [open, setOpen] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);

  const [dateRange, setDateRange] = useState<Range[]>([
    { startDate: undefined, endDate: undefined, key: "selection" },
  ]);

  // A date filter shows every matching application in one list (no paging)
  const isDateFiltered = Boolean(dateRange[0].startDate && dateRange[0].endDate);
  const appsPerPage = isDateFiltered ? Math.max(filteredApps.length, 1) : 10;

  const indexOfLast = currentPage * appsPerPage;
  const indexOfFirst = indexOfLast - appsPerPage;
  const currentApps = filteredApps.slice(indexOfFirst, indexOfLast);

  const totalPages = Math.ceil(filteredApps.length / appsPerPage);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const clearDateFilter = () => {
    setDateRange([{ startDate: undefined, endDate: undefined, key: "selection" }]);
    setOpen(false);
  };
 const today = new Date();
    const [exportRange, setExportRange] = useState([
    {
      startDate: today,
      endDate: today,
      key: "export",
    },
  ]);

  const [showExportRange, setShowExportRange] = useState(false);
  const [viewApp, setViewApp] = useState<CareerApp | null>(null); // 🔹 for View popup
  const dateRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  // Jump back to the top of the table when the page changes
  useEffect(() => {
    tableRef.current?.scrollTo({ top: 0 });
  }, [currentPage]);

  // Close date picker on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dateRef.current && !dateRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch applications
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const q = query(
          collection(db, "careerApplications"),
          orderBy("createdAt", "desc")
        );
        const snapshot = await getDocs(q);
        const apps: CareerApp[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as CareerApp[];
        setApplications(apps);
        setFilteredApps(apps);
      } catch (error) {
        console.error("Error fetching applications:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  // Apply filters
  useEffect(() => {
    let filtered = applications;
    const { startDate, endDate } = dateRange[0];

    if (searchTerm.trim() !== "") {
      const lower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (app) =>
          app.name.toLowerCase().includes(lower) ||
          app.jobTitle.toLowerCase().includes(lower) ||
          app.phone.includes(searchTerm) ||
          app.availability.toLowerCase().includes(lower)
      );
    }

    if (startDate && endDate) {
      filtered = filtered.filter((app) => {
        if (!app.createdAt) return false;
        const appDate = new Date(app.createdAt.seconds * 1000);
        return appDate >= startOfDay(startDate) && appDate <= endOfDay(endDate);
      });
    }

    if (selectedJob !== "") {
      filtered = filtered.filter((app) => app.jobTitle === selectedJob);
    }

    setFilteredApps(filtered);
    setCurrentPage(1);
  }, [applications, searchTerm, selectedJob, dateRange]);

  const jobTitles = [...new Set(applications.map((app) => app.jobTitle))];

  // 🔹 Export CSV by inline date range
  // Export dialog (used when no date filter is set on the page).
  // Respects the search box and job filter, plus the dialog's date range.
  const handleExportCSV = () => {
    const { startDate, endDate } = exportRange[0];
    if (!startDate || !endDate) {
      alert("Please select a date range to export CSV.");
      return;
    }

    const filtered = filteredApps.filter((app) => {
      if (!app.createdAt) return false;
      const appDate = new Date(app.createdAt.seconds * 1000);
      return appDate >= startOfDay(startDate) && appDate <= endOfDay(endDate);
    });

    if (filtered.length === 0) {
      alert("No applications found for the selected date range.");
      return;
    }

    downloadCSV(filtered, startDate, endDate);
    setShowExportRange(false);
  };

  // Export button: with dates already picked on the page, download exactly
  // the list on screen; otherwise ask for a range first.
  const handleExportClick = () => {
    const { startDate, endDate } = dateRange[0];
    if (isDateFiltered && startDate && endDate) {
      downloadCSV(filteredApps, startDate, endDate);
    } else {
      setShowExportRange(true);
    }
  };

  const downloadCSV = (filtered: CareerApp[], startDate: Date, endDate: Date) => {
    const header = [
      "Sr No",
      "Name",
      "Email",
      "Phone",
      "Job Title",
      "Availability",
      "CV URL",
      "Portfolio",
      "Message",
      "PM Experience",
      "PM Platforms",
      "PM Campaign Objectives",
      "PM Highest Monthly Budget",
      "Date",
    ];
    const rows = filtered.map((app, i) => [
      i + 1,
      app.name,
      app.email,
      app.phone,
      app.jobTitle,
      app.availability,
      app.cvUrl,
      app.portfolio,
      app.message,
      app.performanceMarketing?.experience ?? "",
      (app.performanceMarketing?.platforms ?? []).join("; "),
      (app.performanceMarketing?.objectives ?? []).join("; "),
      app.performanceMarketing?.adBudget ?? "",
      app.createdAt ? formatDate(new Date(app.createdAt.seconds * 1000)) : "",
    ]);
    const csv = [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");

    // Blob instead of a data: URI — a data URI is cut off at the first "#"
    // BOM so Excel reads UTF-8 (names, ₹, emoji) correctly
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `career_applications_${formatDate(startDate)}_to_${formatDate(endDate)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className=" relative">
      <h3 className="text-2xl font-semibold mb-6">Career Applications</h3>

      {/* Filters */}
      <div className="flex flex-wrap justify-between items-center mb-5 gap-4">
        <input
          type="text"
          placeholder="Search by name, position, phone or availability..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 w-full lg:w-[420px] focus:outline-none focus:ring-2 focus:ring-gray-800"
        />

        <div className="flex flex-wrap gap-3 items-center">
          {/* 📅 Date Filter */}
          <div className="relative" ref={dateRef}>
            <div
              className="relative w-60 border border-gray-300 rounded-lg px-4 py-2 pr-10 focus:outline-none cursor-pointer flex items-center"
              onClick={() => setOpen(!open)}
            >
              <span className="truncate">
                {dateRange[0].startDate
                  ? dateRange[0].endDate
                    ? `${dateRange[0].startDate.toDateString()} → ${dateRange[0].endDate.toDateString()}`
                    : dateRange[0].startDate.toDateString()
                  : "Filter by Date"}
              </span>
              {isDateFiltered ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    clearDateFilter();
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-900 text-lg leading-none"
                  aria-label="Clear date filter"
                  title="Clear date filter"
                >
                  ×
                </button>
              ) : (
                <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-gray-600 pointer-events-none" />
              )}
            </div>

            {open && (
              <div className="absolute right-0 z-50 mt-1 bg-white shadow-lg rounded-lg">
                {!isDateFiltered && (
                  <p className="px-4 pt-3 text-sm text-gray-600">
                    Click a start date, then an end date
                  </p>
                )}
                <DateRange
                  editableDateInputs
                  moveRangeOnFirstSelection={false}
                  // Empty range would highlight every day, so show a harmless
                  // off-screen range and today's month until dates are picked
                  ranges={isDateFiltered ? dateRange : EMPTY_PICKER_RANGES}
                  shownDate={new Date()}
                  showDateDisplay={isDateFiltered}
                  startDatePlaceholder="Start date"
                  endDatePlaceholder="End date"
                  onChange={(item) => {
                    if (item.selection) {
                      const { startDate, endDate } = item.selection;
                      setDateRange([
                        {
                          startDate: startDate ?? undefined,
                          endDate: endDate ?? startDate ?? undefined,
                          key: "selection",
                        },
                        
                      ]);
                    }
                  }}
                />
              </div>
            )}
          </div>

          {/* 🎯 Job Filter */}
          <div className="relative">
  <select
    value={selectedJob}
    onChange={(e) => setSelectedJob(e.target.value)}
    className="appearance-none border border-gray-300 rounded-lg px-4 py-2 pr-10 w-60 focus:outline-none cursor-pointer"
  >
    <option value="">All Job Titles</option>
    {jobTitles.map((title, idx) => (
      <option key={idx} value={title}>
        {title}
      </option>
    ))}
  </select>
  <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-gray-600 pointer-events-none" />
</div>


          {/* 📤 Export CSV Inline */}
          <div className="flex flex-col gap-2">
            <button
              onClick={handleExportClick}
              disabled={isDateFiltered && filteredApps.length === 0}
              title={isDateFiltered ? "Download the applications shown below" : "Choose a date range to export"}
              className="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {isDateFiltered ? `Export ${filteredApps.length} to CSV` : "Export CSV"}
            </button>

            {showExportRange && (
  <div
    className="fixed inset-0 flex items-center justify-center bg-black/50 bg-opacity-50 z-50"
    onClick={() => setShowExportRange(false)}
  >
    <div
      className="bg-white shadow-lg border rounded-lg p-4 w-auto relative flex flex-col items-center"
      onClick={(e) => e.stopPropagation()}
    >
      <h4 className="font-semibold mb-3 text-center">
        Select Date Range to Export CSV
      </h4>

      {/* Centered Date Range Picker */}
      <div className="flex justify-center items-center w-full">
         <DateRange
        editableDateInputs
        moveRangeOnFirstSelection={false}
        ranges={exportRange}
        onChange={(ranges) => {
          const selection = ranges.export || ranges.selection;
          if (selection) {
            setExportRange([
              {
                startDate: selection.startDate ?? today,
                endDate: selection.endDate ?? selection.startDate ?? today,
                key: "export",
              },
            ]);
          }
        }}
      />
      </div>

      <div className="flex gap-3 mt-4 w-full">
        <button
          onClick={handleExportCSV}
          className="flex-1 bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-700"
        >
          Export
        </button>
        <button
          onClick={() => setShowExportRange(false)}
          className="flex-1 text-gray-600 border border-gray-300 px-4 py-2 rounded hover:bg-gray-100"
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
)}

          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <p>Loading...</p>
      ) : filteredApps.length === 0 ? (
        <p>No matching applications found.</p>
      ) : (
<div>
<div ref={tableRef} data-lenis-prevent className="overflow-auto max-h-[70vh] border rounded-lg shadow">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 text-gray-700 font-semibold sticky top-0 z-10">
              <tr>
                <th className="p-3 text-left whitespace-nowrap w-16">Sr No</th>
                <th className="p-3 text-left whitespace-nowrap">Name</th>
                <th className="p-3 text-left whitespace-nowrap">Contact</th>
                <th className="p-3 text-left whitespace-nowrap">Job Title</th>
                <th className="p-3 text-left whitespace-nowrap">Availability</th>
                <th className="p-3 text-left whitespace-nowrap">Experience</th>
                <th className="p-3 text-left whitespace-nowrap">Platforms</th>
                <th className="p-3 text-left whitespace-nowrap">Objectives</th>
                <th className="p-3 text-left whitespace-nowrap">Ad Budget</th>
                <th className="p-3 text-left whitespace-nowrap">CV</th>
                <th className="p-3 text-left whitespace-nowrap">Portfolio</th>
                <th className="p-3 text-left whitespace-nowrap">Date</th>
                <th className="p-3 text-left whitespace-nowrap">Message</th>
                <th className="p-3 text-left whitespace-nowrap sticky right-0 bg-gray-100">Action</th>
              </tr>
            </thead>
            <tbody >
              {currentApps.map((app, i) => (
                <tr key={app.id} className="border-t align-top hover:bg-gray-50">
                  <td className="p-3 text-gray-500 tabular-nums">{indexOfFirst + i + 1}</td>
                  <td className="p-3 capitalize whitespace-nowrap font-medium">{app.name}</td>
                  <td className="p-3">
  <div className="flex flex-col whitespace-nowrap">
    <a
      href={`mailto:${app.email}`}
      className="underline text-blue-500 hover:text-blue-700 lowercase"
    >
      {app.email}
    </a>

    <a
      href={`tel:${app.phone}`}
      className="underline text-blue-500 hover:text-blue-700 mt-1"
    >
      {app.phone}
    </a>
  </div>
</td>

                  <td className="p-3 capitalize whitespace-nowrap">{app.jobTitle}</td>
                  <td className="p-3 capitalize whitespace-nowrap">{app.availability}</td>
                  <td className="p-3 whitespace-nowrap">{app.performanceMarketing?.experience || "—"}</td>
                  <td className="p-3">
                    <div className="w-[160px] truncate" title={app.performanceMarketing?.platforms?.join(", ")}>
                      {app.performanceMarketing?.platforms?.join(", ") || "—"}
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="w-[200px] truncate" title={app.performanceMarketing?.objectives?.join(", ")}>
                      {app.performanceMarketing?.objectives?.join(", ") || "—"}
                    </div>
                  </td>
                  <td className="p-3 whitespace-nowrap">{app.performanceMarketing?.adBudget || "—"}</td>
                  <td className="p-3">
                    {app.cvUrl ? (
                      <a href={app.cvUrl} target="_blank" className="text-blue-500 underline">
                        View
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="p-3 capitalize" >
                    {app.portfolio ? (
                      <a href={app.portfolio} target="_blank" className="text-blue-500 underline">
                        Visit
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    {app.createdAt
                      ? formatDate(new Date(app.createdAt.seconds * 1000))
                      : "—"}
                  </td>
                  <td className="p-3"><div className="w-[220px] truncate" title={app.message}>{app.message || "—"}</div></td>
                  <td className="p-3 sticky right-0 bg-white">
                    <button
                      onClick={() => setViewApp(app)}
                      className="bg-gray-800 text-white px-3 py-1 rounded hover:bg-gray-700 capitalize"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
</div>
          {isDateFiltered && (
            <p className="text-sm text-gray-600 mt-4">
              Showing all {filteredApps.length} applications for the selected dates
            </p>
          )}
          {/* Pagination Controls */}
{totalPages > 1 && (
  <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
    <p className="text-sm text-gray-600">
      Showing {indexOfFirst + 1}–{Math.min(indexOfLast, filteredApps.length)} of{" "}
      {filteredApps.length} applications
    </p>
    <div className="flex items-center gap-1">
      <button
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 py-1 border rounded disabled:opacity-40 hover:bg-gray-100"
      >
        Prev
      </button>
      {getPageItems(currentPage, totalPages).map((item, i) =>
        item === "…" ? (
          <span key={`gap-${i}`} className="px-2 text-gray-500">…</span>
        ) : (
          <button
            key={item}
            onClick={() => handlePageChange(item)}
            className={`min-w-9 px-3 py-1 border rounded ${
              currentPage === item ? "bg-gray-800 text-white border-gray-800" : "hover:bg-gray-100"
            }`}
          >
            {item}
          </button>
        )
      )}
      <button
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 py-1 border rounded disabled:opacity-40 hover:bg-gray-100"
      >
        Next
      </button>
    </div>
  </div>
)}

        </div>       
      )}

      {/* 🔹 Popup Modal for View */}
      {viewApp && (
        <div
          className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setViewApp(null)}
        >
          <div
            data-lenis-prevent className="bg-white rounded-lg shadow-xl w-[90%] max-w-2xl max-h-[90vh] p-6 relative overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-semibold mb-4 text-center">Application Details</h2>

            <div className="space-y-2 text-sm break-words">
              <p className="capitalize"><strong>Name:</strong> {viewApp.name}</p>
              <p >
  <strong>Email:</strong>{" "}
  <a
    href={`mailto:${viewApp.email}`}
    className="text-blue-600 hover:underline"
  >
    {viewApp.email}
  </a>
</p>

<p>
  <strong>Phone:</strong>{" "}
  <a
    href={`tel:${viewApp.phone}`}
    className="text-blue-600 hover:underline"
  >
    {viewApp.phone}
  </a>
</p>

              <p className="capitalize"><strong>Job Title:</strong> {viewApp.jobTitle}</p>
              <p className="capitalize"><strong>Availability:</strong> {viewApp.availability}</p>
              <p className="capitalize"><strong>Date:</strong> {viewApp.createdAt ? formatDate(new Date(viewApp.createdAt.seconds * 1000)) : "—"}</p>
              <p>
                <strong>CV:</strong>{" "}
                {viewApp.cvUrl ? (
                  <a href={viewApp.cvUrl} target="_blank" className="text-blue-600 underline">
                    Open CV
                  </a>
                ) : (
                  "—"
                )}
              </p>
              <p>
                <strong>Portfolio:</strong>{" "}
                {viewApp.portfolio ? (
                  <a href={viewApp.portfolio} target="_blank" className="text-blue-600 underline">
                    View Portfolio
                  </a>
                ) : (
                  "—"
                )}
              </p>
              <p className="whitespace-pre-wrap"><strong>Message:</strong> {viewApp.message || "—"}</p>
              {viewApp.performanceMarketing && (
                <div className="mt-3 pt-3 border-t space-y-1">
                  <p className="font-semibold">Performance Marketing</p>
                  <p><strong>Experience:</strong> {viewApp.performanceMarketing.experience || "—"}</p>
                  <p><strong>Platforms:</strong> {viewApp.performanceMarketing.platforms?.join(", ") || "—"}</p>
                  <p><strong>Campaign Objectives:</strong> {viewApp.performanceMarketing.objectives?.join(", ") || "—"}</p>
                  <p><strong>Highest Monthly Ad Budget:</strong> {viewApp.performanceMarketing.adBudget || "—"}</p>
                </div>
              )}
            </div>

            <button
              onClick={() => setViewApp(null)}
              className="mt-5 w-full bg-gray-800 text-white py-2 rounded-lg hover:bg-gray-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
