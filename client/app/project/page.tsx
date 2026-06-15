"use client";

import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Edit,
  Trash2,     
  Upload,
  Merge,
  BarChart3,
} from "lucide-react";
import Footer from "@/components/footer";
import { requestAPI, reportAPI, userAPI, uploadAPI } from "@/lib/api";

interface Request {
  _id: string;
  user_id: string;
  reportlink: string;
  status: "pending" | "approved" | "denied";
  requestType: string;
  priority: "low" | "medium" | "high" | "urgent";
  description: string;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
  user?: any;
}

interface Report {
  _id: string;
  outreach_id: string;
  link: string;
  patient_id: string;
  report_id: string;
  type: string;
  title: string;
  createdAt: string;
}


export default function Project() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"requests" | "reports">(
    "requests"
  );
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [requestsData, usersData] = await Promise.all([
        requestAPI.getAll(),
        userAPI.getAll(),
      ]);

      // Populate user data for requests
      const requestsWithUsers = requestsData.map((req: Request) => ({
        ...req,
        user: usersData.find((user: any) => user._id === req.user_id),
      }));

      setRequests(requestsWithUsers);
      setUsers(usersData);

      // Fetch reports for each outreach program
      try {
        const reportsData = await reportAPI.getByOutreach("all"); // This might need adjustment
        setReports(reportsData);
      } catch (error) {
        console.log("No reports found or API needs adjustment");
        setReports([]);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (
    requestId: string,
    newStatus: "approved" | "denied"
  ) => {
    try {
      await requestAPI.update(requestId, {
        status: newStatus,
        isApproved: newStatus === "approved",
      });
      fetchData();
    } catch (error) {
      console.error("Error updating request:", error);
    }
  };

  const handleDeleteRequest = async (id: string) => {
    try {
      await requestAPI.delete(id);
      fetchData();
    } catch (error) {
      console.error("Error deleting request:", error);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSelectedFiles(files);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleUploadFiles = async () => {
    if (selectedFiles.length === 0) return;

    try {
      for (const file of selectedFiles) {
        await uploadAPI.uploadCSV(file);
      }
      setSelectedFiles([]);
      alert("Files uploaded successfully!");
    } catch (error) {
      console.error("Error uploading files:", error);
      alert("Error uploading files");
    }
  };

  const pendingRequests = requests.filter((req) => req.status === "pending");
  const approvedRequests = requests.filter((req) => req.status === "approved");
  const deniedRequests = requests.filter((req) => req.status === "denied");

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading project data...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="w-full max-w-7xl mx-auto p-6 space-y-8">
        {/* Header Section */}
        <div className="space-y-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-2">Project Management</h1>
            <p className="text-muted-foreground">
              Manage your program details and organize project components
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Requests
                </CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{requests.length}</div>
                <p className="text-xs text-muted-foreground">
                  All time requests
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {pendingRequests.length}
                </div>
                <p className="text-xs text-muted-foreground">
                  Awaiting approval
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Approved</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {approvedRequests.length}
                </div>
                <p className="text-xs text-muted-foreground">
                  Successfully approved
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Reports</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{reports.length}</div>
                <p className="text-xs text-muted-foreground">Total reports</p>
              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <Card>
            <CardHeader>
              <CardTitle>Project Actions</CardTitle>
              <CardDescription>
                Manage files and generate project insights
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Button
                    onClick={handleUploadClick}
                    className="flex items-center gap-2 h-12 bg-transparent w-full"
                    variant="outline"
                  >
                    <Upload className="h-4 w-4" />
                    Upload Files
                  </Button>
                  <input
                    type="file"
                    multiple
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    className="hidden"
                    accept=".pdf,.doc,.docx,.txt,.xlsx,.xls,.csv,.jpg,.jpeg,.png"
                  />
                  {selectedFiles.length > 0 && (
                    <div className="text-xs text-muted-foreground">
                      {selectedFiles.length} file(s) selected
                    </div>
                  )}
                </div>
                <Button
                  onClick={handleUploadFiles}
                  className="flex items-center gap-2 h-12 bg-transparent"
                  variant="outline"
                >
                  <Merge className="h-4 w-4" />
                  Process Files
                </Button>
                <Button
                  onClick={() => setActiveTab("reports")}
                  className="flex items-center gap-2 h-12 bg-transparent"
                  variant="outline"
                >
                  <BarChart3 className="h-4 w-4" />
                  View Reports
                </Button>
                <Button
                  onClick={() => setActiveTab("requests")}
                  className="flex items-center gap-2 h-12 bg-transparent"
                  variant="outline"
                >
                  <FileText className="h-4 w-4" />
                  Manage Requests
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 border-b">
          <button
            className={`pb-2 px-4 ${
              activeTab === "requests" ? "border-b-2 border-blue-500" : ""
            }`}
            onClick={() => setActiveTab("requests")}
          >
            Requests ({requests.length})
          </button>
          <button
            className={`pb-2 px-4 ${
              activeTab === "reports" ? "border-b-2 border-blue-500" : ""
            }`}
            onClick={() => setActiveTab("reports")}
          >
            Reports ({reports.length})
          </button>
        </div>

        {/* Requests Tab */}
        {activeTab === "requests" && (
          <Card>
            <CardHeader>
              <CardTitle>Request Management</CardTitle>
              <CardDescription>Review and manage user requests</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {requests.map((request) => (
                  <div
                    key={request._id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <FileText className="h-8 w-8 text-blue-500" />
                      <div>
                        <h3 className="font-semibold">
                          {request.requestType} Request
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {request.description || "No description provided"}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-xs text-muted-foreground">
                            {request.user?.name || "Unknown User"}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            •
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(request.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <Badge
                        variant={
                          request.status === "pending"
                            ? "secondary"
                            : request.status === "approved"
                            ? "default"
                            : "destructive"
                        }
                      >
                        {request.status}
                      </Badge>
                      <Badge variant="outline">{request.priority}</Badge>
                      <div className="flex space-x-2">
                        {request.status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              onClick={() =>
                                handleStatusUpdate(request._id, "approved")
                              }
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() =>
                                handleStatusUpdate(request._id, "denied")
                              }
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Deny
                            </Button>
                          </>
                        )}
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteRequest(request._id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Reports Tab */}
        {activeTab === "reports" && (
          <Card>
            <CardHeader>
              <CardTitle>Reports</CardTitle>
              <CardDescription>View and manage program reports</CardDescription>
            </CardHeader>
            <CardContent>
              {reports.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No reports available</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reports.map((report) => (
                    <div
                      key={report._id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <FileText className="h-8 w-8 text-green-500" />
                        <div>
                          <h3 className="font-semibold">{report.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            Type: {report.type} • Patient ID:{" "}
                            {report.patient_id}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(report.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <Badge variant="outline">{report.report_id}</Badge>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Summary Section */}
        <Card>
          <CardHeader>
            <CardTitle>Project Overview</CardTitle>
            <CardDescription>
              Quick summary of your project status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {requests.length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Total Requests
                </div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {approvedRequests.length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Approved Requests
                </div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-orange-600">
                  {pendingRequests.length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Pending Requests
                </div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {reports.length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Total Reports
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
