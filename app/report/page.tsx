"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Search, Upload, MessageSquare, Activity, Pill, Loader2, ArrowUpDown, MoreVertical, Pencil, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

interface Report {
  report_id: string
  report_name: string
  report_type: string
  summary: {
    text?: string
    [key: string]: any
  } | null
  created_at: string
  status?: string
}

interface ReportType {
  report_type_id: string
  name: string
}

export default function ReportPage() {
  const router = useRouter()
  const [reports, setReports] = useState<Report[]>([])
  const [reportTypes, setReportTypes] = useState<ReportType[]>([])
  const [reportStatuses, setReportStatuses] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<"date-desc" | "date-asc" | "name-asc" | "name-desc">("date-desc")
  const [selectedReportType, setSelectedReportType] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)

  // Rename/Delete dialog states
  const [renameDialogOpen, setRenameDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)
  const [newReportName, setNewReportName] = useState("")
  const [isUpdating, setIsUpdating] = useState(false)

  const limit = 10

  // Fetch report types and statuses on mount
  useEffect(() => {
    async function fetchFilters() {
      try {
        // Fetch report types
        const typesResponse = await fetch("/api/report?action=types")
        if (typesResponse.ok) {
          const typesData = await typesResponse.json()
          console.log("Report types response:", typesData)
          // Handle both formats: {data: [...]} or [...]
          const types = Array.isArray(typesData) ? typesData : (typesData.data || [])
          setReportTypes(types)
        } else {
          console.error("Failed to fetch report types:", typesResponse.status)
        }

        // Fetch report statuses
        const statusesResponse = await fetch("/api/report?action=statuses")
        if (statusesResponse.ok) {
          const statusesData = await statusesResponse.json()
          console.log("Report statuses response:", statusesData)
          // Handle both formats: {data: [{status: "..."}, ...]} or [{status: "..."}, ...]
          const statusArray = Array.isArray(statusesData) ? statusesData : (statusesData.data || [])
          const statuses = statusArray.map((item: any) => item.status)
          setReportStatuses(statuses)
        } else {
          console.error("Failed to fetch report statuses:", statusesResponse.status)
        }
      } catch (error) {
        console.error("Failed to fetch filters:", error)
      }
    }

    fetchFilters()
  }, [])

  // Fetch reports from backend
  useEffect(() => {
    async function fetchReports() {
      try {
        setIsLoading(true)
        const sortParam = sortBy.startsWith("date") ? sortBy.replace("date-", "") : sortBy.replace("name-", "")
        
        const params = new URLSearchParams({
          action: "list",
          page: currentPage.toString(),
          limit: limit.toString(),
          sort: sortParam,
        })

        if (searchQuery) {
          params.append("search", searchQuery)
        }
        if (selectedReportType && selectedReportType !== "all") {
          params.append("report_type_name", selectedReportType)
        }
        if (selectedStatus && selectedStatus !== "all") {
          params.append("status", selectedStatus)
        }

        const response = await fetch(`/api/report?${params}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })

        if (!response.ok) {
          throw new Error("Failed to fetch reports")
        }

        const data = await response.json()
        console.log("Fetched reports:", data)
        
        setReports(data.data || [])
        setTotal(data.total || 0)
        setTotalPages(data.total_pages || 1)
      } catch (error) {
        console.error("Failed to fetch reports:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchReports()
  }, [searchQuery, sortBy, selectedReportType, selectedStatus, currentPage])

  // Filter and sort reports (client-side sorting for name)
  const filteredReports = useMemo(() => {
    let filtered = [...reports]

    // Sort by name if needed (backend handles date sorting)
    if (sortBy === "name-asc") {
      filtered.sort((a, b) => (a.report_name || "").localeCompare(b.report_name || ""))
    } else if (sortBy === "name-desc") {
      filtered.sort((a, b) => (b.report_name || "").localeCompare(a.report_name || ""))
    }

    return filtered
  }, [reports, sortBy])

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const getStatusColor = (status?: string) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return "bg-green-50 text-green-700 border-green-200"
      case "processing":
        return "bg-blue-50 text-blue-700 border-blue-200"
      case "pending":
        return "bg-yellow-50 text-yellow-700 border-yellow-200"
      default:
        return "bg-gray-50 text-gray-700 border-gray-200"
    }
  }

  const handleReportClick = (report: Report) => {
    router.push(`/dashboard?file_id=${report.report_id}`)
  }

  const handleSearch = (value: string) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }

  const handleSortChange = (value: string) => {
    setSortBy(value as typeof sortBy)
    setCurrentPage(1)
  }

  const handleReportTypeChange = (value: string) => {
    setSelectedReportType(value)
    setCurrentPage(1)
  }

  const handleStatusChange = (value: string) => {
    setSelectedStatus(value)
    setCurrentPage(1)
  }

  const getReportIcon = (reportType: string) => {
    const type = reportType.toLowerCase()
    if (type.includes("blood") || type.includes("laboratory") || type.includes("test")) {
      return <Activity className="text-indigo-600" size={20} />
    }
    return <Pill className="text-indigo-600" size={20} />
  }

  // Rename report handler
  const handleRenameClick = (report: Report) => {
    setSelectedReport(report)
    setNewReportName(report.report_name || "")
    setRenameDialogOpen(true)
  }

  const handleRenameSubmit = async () => {
    if (!selectedReport || !newReportName.trim()) return

    try {
      setIsUpdating(true)
      const response = await fetch("/api/report", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          report_id: selectedReport.report_id,
          report_name: newReportName.trim(),
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to rename report")
      }

      // Update local state
      setReports(reports.map(r => 
        r.report_id === selectedReport.report_id 
          ? { ...r, report_name: newReportName.trim() }
          : r
      ))
      
      setRenameDialogOpen(false)
      setSelectedReport(null)
      setNewReportName("")
    } catch (error) {
      console.error("Failed to rename report:", error)
      alert("Failed to rename report. Please try again.")
    } finally {
      setIsUpdating(false)
    }
  }

  // Delete report handler
  const handleDeleteClick = (report: Report) => {
    setSelectedReport(report)
    setDeleteDialogOpen(true)
  }

  const handleDeleteSubmit = async () => {
    if (!selectedReport) return

    try {
      setIsUpdating(true)
      const response = await fetch("/api/report", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          report_id: selectedReport.report_id,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to delete report")
      }

      // Update local state
      setReports(reports.filter(r => r.report_id !== selectedReport.report_id))
      setTotal(prev => prev - 1)
      
      setDeleteDialogOpen(false)
      setSelectedReport(null)
    } catch (error) {
      console.error("Failed to delete report:", error)
      alert("Failed to delete report. Please try again.")
    } finally {
      setIsUpdating(false)
    }
  }

  const clearFilters = () => {
    setSearchQuery("")
    setSelectedReportType("all")
    setSelectedStatus("all")
    setSortBy("date-desc")
    setCurrentPage(1)
  }

  const hasActiveFilters = searchQuery || selectedReportType !== "all" || selectedStatus !== "all"

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Title */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900 mb-1">My Reports</h1>
          <p className="text-sm text-gray-600">View and manage your medical reports and dashboards</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <Link href="/upload">
            <div className="bg-white p-5 rounded-lg border border-gray-200 hover:border-indigo-300 hover:shadow-sm transition-all cursor-pointer group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                  <Upload className="text-indigo-600" size={20} />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-gray-900 mb-0.5">Upload New Report</h3>
                  <p className="text-sm text-gray-600">Add a new medical report for analysis</p>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/chat">
            <div className="bg-white p-5 rounded-lg border border-gray-200 hover:border-indigo-300 hover:shadow-sm transition-all cursor-pointer group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                  <MessageSquare className="text-indigo-600" size={20} />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-gray-900 mb-0.5">Chat with AI</h3>
                  <p className="text-sm text-gray-600">Ask questions about your reports</p>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col gap-3 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <Input
                type="text"
                placeholder="Search reports by name..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10 h-10 border-gray-300"
              />
            </div>

            <Select value={selectedReportType} onValueChange={handleReportTypeChange}>
              <SelectTrigger className="w-full sm:w-56 h-10 border-gray-300">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {reportTypes.map((type) => (
                  <SelectItem key={type.report_type_id} value={type.name}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedStatus} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-full sm:w-56 h-10 border-gray-300">
                <SelectValue placeholder="Status Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Status Type</SelectItem>
                {reportStatuses.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={handleSortChange}>
              <SelectTrigger className="w-full sm:w-56 h-10 border-gray-300">
                <div className="flex items-center gap-2">
                  <ArrowUpDown size={16} />
                  <SelectValue />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date-desc">Date (Newest First)</SelectItem>
                <SelectItem value="date-asc">Date (Oldest First)</SelectItem>
                <SelectItem value="name-asc">Name (A to Z)</SelectItem>
                <SelectItem value="name-desc">Name (Z to A)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {hasActiveFilters && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Active filters:</span>
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
                className="h-7 text-xs"
              >
                <X size={14} className="mr-1" />
                Clear all
              </Button>
            </div>
          )}
        </div>

        {/* Reports List */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-base font-semibold text-gray-900">Recent Reports</h2>
            <p className="text-sm text-gray-600 mt-0.5">
              {total} {total === 1 ? "report" : "reports"} found
            </p>
          </div>

          {isLoading ? (
            <div className="p-12 text-center">
              <Loader2 className="w-10 h-10 animate-spin text-indigo-500 mx-auto mb-3" />
              <p className="text-gray-600 text-sm">Loading reports...</p>
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Activity className="text-gray-400" size={32} />
              </div>
              <h3 className="text-base font-medium text-gray-900 mb-2">No reports found</h3>
              <p className="text-sm text-gray-600 mb-6">
                {hasActiveFilters ? "Try adjusting your filters" : "Upload your first report to get started"}
              </p>
              {hasActiveFilters ? (
                <Button variant="outline" onClick={clearFilters}>
                  Clear Filters
                </Button>
              ) : (
                <Link href="/upload">
                  <Button className="bg-indigo-600 hover:bg-indigo-700">
                    <Upload size={16} className="mr-2" />
                    Upload Report
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className="divide-y divide-gray-200">
                {filteredReports.map((report) => (
                  <div
                    key={report.report_id}
                    className="px-6 py-4 hover:bg-gray-50 transition-colors group"
                  >
                    <div className="flex items-start gap-4">
                      <div 
                        onClick={() => handleReportClick(report)}
                        className="flex items-start gap-4 flex-1 cursor-pointer"
                      >
                        <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-100 transition-colors">
                          {getReportIcon(report.report_type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-semibold text-gray-900 mb-1">
                            {report.report_name || "Untitled Report"}
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                            <span className="flex items-center gap-1">
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <line x1="16" y1="2" x2="16" y2="6" strokeWidth="2" strokeLinecap="round"/>
                                <line x1="8" y1="2" x2="8" y2="6" strokeWidth="2" strokeLinecap="round"/>
                                <line x1="3" y1="10" x2="21" y2="10" strokeWidth="2" strokeLinecap="round"/>
                              </svg>
                              {formatDate(report.created_at)}
                            </span>
                            <span className="text-gray-400">•</span>
                            <span>{report.report_type}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {report.status && (
                          <span
                            className={`px-3 py-1 rounded-md text-xs font-medium border ${getStatusColor(
                              report.status
                            )}`}
                          >
                            {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                          </span>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MoreVertical size={16} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem 
                              onClick={(e) => {
                                e.stopPropagation()
                                handleRenameClick(report)
                              }}
                            >
                              <Pencil size={14} className="mr-2" />
                              Rename
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDeleteClick(report)
                              }}
                              className="text-red-600 focus:text-red-600"
                            >
                              <Trash2 size={14} className="mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    Page {currentPage} of {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="h-8"
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="h-8"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Rename Dialog */}
      <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Report</DialogTitle>
            <DialogDescription>
              Enter a new name for your report
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="report-name" className="text-sm font-medium">
              Report Name
            </Label>
            <Input
              id="report-name"
              value={newReportName}
              onChange={(e) => setNewReportName(e.target.value)}
              placeholder="Enter report name"
              className="mt-2"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleRenameSubmit()
                }
              }}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRenameDialogOpen(false)}
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button
              onClick={handleRenameSubmit}
              disabled={isUpdating || !newReportName.trim()}
            >
              {isUpdating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Report</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <span className="font-semibold text-gray-900">"{selectedReport?.report_name}"</span>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={handleDeleteSubmit}
              disabled={isUpdating}
            >
              {isUpdating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 size={16} className="mr-2" />
                  Delete
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}