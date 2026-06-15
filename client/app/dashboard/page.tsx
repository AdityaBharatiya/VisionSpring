"use client";

import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Package,
  FileText,
  Calendar,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import {
  userAPI,
  stockAPI,
  requestAPI,
  outreachAPI,
  allotedStockAPI,
} from "@/lib/api";

interface DashboardStats {
  totalUsers: number;
  totalStocks: number;
  totalRequests: number;
  totalPrograms: number;
  pendingRequests: number;
  totalAllotedStocks: number;
}

interface RecentActivity {
  id: string;
  type: string;
  title: string;
  description: string;
  timestamp: string;
  status?: string;
}

interface Request {
  _id: string;
  status: string;
  createdAt: string;
}

interface Program {
  _id: string;
  title: string;
  description: string;
  createdAt: string;
}

interface User {
  _id: string;
  role: string;
  createdAt: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalStocks: 0,
    totalRequests: 0,
    totalPrograms: 0,
    pendingRequests: 0,
    totalAllotedStocks: 0,
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleDistribution, setRoleDistribution] = useState<
    { role: string; count: number }[]
  >([]);
  const [monthlyData, setMonthlyData] = useState<
    { month: string; requests: number; programs: number }[]
  >([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch all data in parallel
        const [users, stocks, requests, programs, allotedStocks] =
          await Promise.all([
            userAPI.getAll(),
            stockAPI.getAll(),
            requestAPI.getAll(),
            outreachAPI.getAll(),
            allotedStockAPI.getAll(),
          ]);

        // Calculate stats
        const pendingRequests = requests.filter(
          (req: Request) => req.status === "pending"
        ).length;

        setStats({
          totalUsers: users.length,
          totalStocks: stocks.length,
          totalRequests: requests.length,
          totalPrograms: programs.length,
          pendingRequests,
          totalAllotedStocks: allotedStocks.length,
        });

        // Calculate role distribution
        const roleCounts: { [key: string]: number } = {};
        users.forEach((user: User) => {
          roleCounts[user.role] = (roleCounts[user.role] || 0) + 1;
        });

        setRoleDistribution(
          Object.entries(roleCounts).map(([role, count]) => ({ role, count }))
        );

        // Calculate monthly data for the last 6 months
        const months = [];
        const now = new Date();
        for (let i = 5; i >= 0; i--) {
          const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
          months.push(date.toLocaleDateString("en-US", { month: "short" }));
        }

        const monthlyStats = months.map((month) => {
          const monthIndex = new Date(month + " 1, 2024").getMonth();
          const requestsInMonth = requests.filter((req: Request) => {
            const reqDate = new Date(req.createdAt);
            return reqDate.getMonth() === monthIndex;
          }).length;

          const programsInMonth = programs.filter((prog: Program) => {
            const progDate = new Date(prog.createdAt);
            return progDate.getMonth() === monthIndex;
          }).length;

          return {
            month,
            requests: requestsInMonth,
            programs: programsInMonth,
          };
        });

        setMonthlyData(monthlyStats);

        // Create recent activity from latest data
        const activities: RecentActivity[] = [];

        // Add recent requests
        requests.slice(0, 3).forEach((req: Request) => {
          activities.push({
            id: req._id,
            type: "request",
            title: `New Request`,
            description: "Request submitted",
            timestamp: new Date(req.createdAt).toLocaleDateString(),
            status: req.status,
          });
        });

        // Add recent programs
        programs.slice(0, 2).forEach((prog: Program) => {
          activities.push({
            id: prog._id,
            type: "program",
            title: prog.title,
            description: prog.description,
            timestamp: new Date(prog.createdAt).toLocaleDateString(),
          });
        });

        // Sort by timestamp and take latest 5
        activities.sort(
          (a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        setRecentActivity(activities.slice(0, 5));
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-green-500" />
          <span className="text-sm text-green-600">System Active</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              +20.1% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Stocks</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStocks}</div>
            <p className="text-xs text-muted-foreground">
              +180.1% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Requests
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingRequests}</div>
            <p className="text-xs text-muted-foreground">
              +19% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Programs
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPrograms}</div>
            <p className="text-xs text-muted-foreground">
              +201 since last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest updates and activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center space-x-4">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {activity.title}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {activity.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {activity.timestamp}
                    </p>
                  </div>
                  {activity.status && (
                    <Badge
                      variant={
                        activity.status === "pending" ? "secondary" : "default"
                      }
                    >
                      {activity.status}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* User Role Distribution Chart */}
        <Card>
          <CardHeader>
            <CardTitle>User Role Distribution</CardTitle>
            <CardDescription>Breakdown of users by role</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {roleDistribution.map((item) => (
                <div
                  key={item.role}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center space-x-2">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        item.role === "admin"
                          ? "bg-red-500"
                          : item.role === "employee"
                          ? "bg-blue-500"
                          : "bg-green-500"
                      }`}
                    ></div>
                    <span className="text-sm font-medium capitalize">
                      {item.role}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          item.role === "admin"
                            ? "bg-red-500"
                            : item.role === "employee"
                            ? "bg-blue-500"
                            : "bg-green-500"
                        }`}
                        style={{
                          width: `${(item.count / stats.totalUsers) * 100}%`,
                        }}
                      ></div>
                    </div>
                    <span className="text-sm text-muted-foreground w-8 text-right">
                      {item.count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Monthly Trends Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Trends</CardTitle>
            <CardDescription>
              Requests and programs over the last 6 months
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {monthlyData.map((data, index) => (
                <div
                  key={data.month}
                  className="flex items-center justify-between"
                >
                  <span className="text-sm font-medium w-12">{data.month}</span>
                  <div className="flex-1 mx-4">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        <span className="text-xs text-muted-foreground">
                          Requests
                        </span>
                      </div>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full"
                          style={{
                            width: `${Math.max(
                              (data.requests /
                                Math.max(
                                  ...monthlyData.map((d) => d.requests)
                                )) *
                                100,
                              5
                            )}%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-xs text-muted-foreground w-4 text-right">
                        {data.requests}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 mt-1">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="text-xs text-muted-foreground">
                          Programs
                        </span>
                      </div>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-500 h-2 rounded-full"
                          style={{
                            width: `${Math.max(
                              (data.programs /
                                Math.max(
                                  ...monthlyData.map((d) => d.programs)
                                )) *
                                100,
                              5
                            )}%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-xs text-muted-foreground w-4 text-right">
                        {data.programs}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* System Health Chart */}
        <Card>
          <CardHeader>
            <CardTitle>System Health</CardTitle>
            <CardDescription>Current system status and metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Request Processing</span>
                <div className="flex items-center space-x-2">
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{
                        width: `${
                          ((stats.totalRequests - stats.pendingRequests) /
                            stats.totalRequests) *
                          100
                        }%`,
                      }}
                    ></div>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {Math.round(
                      ((stats.totalRequests - stats.pendingRequests) /
                        stats.totalRequests) *
                        100
                    )}
                    %
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Stock Utilization</span>
                <div className="flex items-center space-x-2">
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{
                        width: `${Math.min(
                          (stats.totalAllotedStocks / stats.totalStocks) * 100,
                          100
                        )}%`,
                      }}
                    ></div>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {Math.round(
                      (stats.totalAllotedStocks / stats.totalStocks) * 100
                    )}
                    %
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Program Activity</span>
                <div className="flex items-center space-x-2">
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full"
                      style={{
                        width: `${Math.min(
                          (stats.totalPrograms / 10) * 100,
                          100
                        )}%`,
                      }}
                    ></div>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {Math.round((stats.totalPrograms / 10) * 100)}%
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Overall Health</span>
                  <div className="flex items-center space-x-1">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <span className="text-green-600 font-medium">
                      Excellent
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
