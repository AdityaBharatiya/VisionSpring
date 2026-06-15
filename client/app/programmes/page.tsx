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
  Calendar,
  Users,
  MapPin,
  Plus,
  Eye,
  Edit,
  Trash2,
  Clock,
  Save,
  X,
} from "lucide-react";
import { outreachAPI, userAPI } from "@/lib/api";
import Link from "next/link";

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  photo?: string;
}

interface OutreachProgram {
  _id: string;
  title: string;
  description: string;
  venue: string;
  employeeid: string;
  outreachLeadid: string;
  columns: string[];
  createdAt: string;
  updatedAt: string;
  employee?: User;
  lead?: User;
}

export default function Programmes() {
  const [programs, setPrograms] = useState<OutreachProgram[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProgram, setEditingProgram] = useState<string | null>(null);
  const [newProgram, setNewProgram] = useState({
    title: "",
    description: "",
    venue: "",
    employeeid: "",
    outreachLeadid: "",
    columns: [] as string[],
  });
  const [editProgram, setEditProgram] = useState({
    title: "",
    description: "",
    venue: "",
    employeeid: "",
    outreachLeadid: "",
    columns: [] as string[],
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [programsData, usersData] = await Promise.all([
        outreachAPI.getAll(),
        userAPI.getAll(),
      ]);

      // Populate user data for each program
      const programsWithUsers = programsData.map(
        (program: OutreachProgram) => ({
          ...program,
          employee: usersData.find(
            (user: User) => user._id === program.employeeid
          ),
          lead: usersData.find(
            (user: User) => user._id === program.outreachLeadid
          ),
        })
      );

      setPrograms(programsWithUsers);
      setUsers(usersData);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProgram = async () => {
    try {
      await outreachAPI.create(newProgram);
      setNewProgram({
        title: "",
        description: "",
        venue: "",
        employeeid: "",
        outreachLeadid: "",
        columns: [],
      });
      setShowAddForm(false);
      fetchData();
    } catch (error) {
      console.error("Error adding program:", error);
    }
  };

  const handleEditProgram = (program: OutreachProgram) => {
    setEditingProgram(program._id);
    setEditProgram({
      title: program.title,
      description: program.description,
      venue: program.venue,
      employeeid: program.employeeid,
      outreachLeadid: program.outreachLeadid,
      columns: program.columns || [],
    });
  };

  const handleSaveEdit = async () => {
    if (!editingProgram) return;

    try {
      await outreachAPI.update(editingProgram, editProgram);
      setEditingProgram(null);
      setEditProgram({
        title: "",
        description: "",
        venue: "",
        employeeid: "",
        outreachLeadid: "",
        columns: [],
      });
      fetchData();
    } catch (error) {
      console.error("Error updating program:", error);
    }
  };

  const handleCancelEdit = () => {
    setEditingProgram(null);
    setEditProgram({
      title: "",
      description: "",
      venue: "",
      employeeid: "",
      outreachLeadid: "",
      columns: [],
    });
  };

  const handleDeleteProgram = async (id: string) => {
    if (!confirm("Are you sure you want to delete this program?")) {
      return;
    }

    try {
      await outreachAPI.delete(id);
      fetchData();
    } catch (error) {
      console.error("Error deleting program:", error);
    }
  };

  const employees = users.filter((user) => user.role === "employee");
  const leads = users.filter((user) => user.role === "employee");

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading programmes...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Outreach Programs</h1>
        <Button onClick={() => setShowAddForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Program
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Programs
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{programs.length}</div>
            <p className="text-xs text-muted-foreground">
              Active outreach programs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Employees
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{employees.length}</div>
            <p className="text-xs text-muted-foreground">
              Available staff members
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                programs.filter((p) => {
                  const created = new Date(p.createdAt);
                  const now = new Date();
                  return (
                    created.getMonth() === now.getMonth() &&
                    created.getFullYear() === now.getFullYear()
                  );
                }).length
              }
            </div>
            <p className="text-xs text-muted-foreground">
              New programs created
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Add Program Form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Outreach Program</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Title</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded-md"
                  value={newProgram.title}
                  onChange={(e) =>
                    setNewProgram({ ...newProgram, title: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium">Venue</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded-md"
                  value={newProgram.venue}
                  onChange={(e) =>
                    setNewProgram({ ...newProgram, venue: e.target.value })
                  }
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-sm font-medium">Description</label>
                <textarea
                  className="w-full p-2 border rounded-md"
                  rows={3}
                  value={newProgram.description}
                  onChange={(e) =>
                    setNewProgram({
                      ...newProgram,
                      description: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium">Employee</label>
                <select
                  className="w-full p-2 border rounded-md"
                  value={newProgram.employeeid}
                  onChange={(e) =>
                    setNewProgram({ ...newProgram, employeeid: e.target.value })
                  }
                >
                  <option value="">Select Employee</option>
                  {employees.map((emp) => (
                    <option key={emp._id} value={emp._id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Outreach Lead</label>
                <select
                  className="w-full p-2 border rounded-md"
                  value={newProgram.outreachLeadid}
                  onChange={(e) =>
                    setNewProgram({
                      ...newProgram,
                      outreachLeadid: e.target.value,
                    })
                  }
                >
                  <option value="">Select Lead</option>
                  {leads.map((lead) => (
                    <option key={lead._id} value={lead._id}>
                      {lead.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex space-x-2 mt-4">
              <Button onClick={handleAddProgram}>Add Program</Button>
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Programs List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {programs.map((program) => (
          <Card key={program._id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                {editingProgram === program._id ? (
                  <input
                    type="text"
                    className="text-lg font-bold border rounded px-2 py-1"
                    value={editProgram.title}
                    onChange={(e) =>
                      setEditProgram({ ...editProgram, title: e.target.value })
                    }
                  />
                ) : (
                  <CardTitle className="text-lg">{program.title}</CardTitle>
                )}
                <Badge variant="secondary">Active</Badge>
              </div>
              {editingProgram === program._id ? (
                <textarea
                  className="text-sm text-muted-foreground border rounded px-2 py-1 w-full"
                  rows={2}
                  value={editProgram.description}
                  onChange={(e) =>
                    setEditProgram({
                      ...editProgram,
                      description: e.target.value,
                    })
                  }
                />
              ) : (
                <CardDescription className="line-clamp-2">
                  {program.description}
                </CardDescription>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  {editingProgram === program._id ? (
                    <input
                      type="text"
                      className="text-sm border rounded px-2 py-1 flex-1"
                      value={editProgram.venue}
                      onChange={(e) =>
                        setEditProgram({
                          ...editProgram,
                          venue: e.target.value,
                        })
                      }
                    />
                  ) : (
                    <span className="text-sm">{program.venue}</span>
                  )}
                </div>

                {program.employee && (
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    {editingProgram === program._id ? (
                      <select
                        className="text-sm border rounded px-2 py-1 flex-1"
                        value={editProgram.employeeid}
                        onChange={(e) =>
                          setEditProgram({
                            ...editProgram,
                            employeeid: e.target.value,
                          })
                        }
                      >
                        <option value="">Select Employee</option>
                        {employees.map((emp) => (
                          <option key={emp._id} value={emp._id}>
                            {emp.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-sm">
                        Employee: {program.employee.name}
                      </span>
                    )}
                  </div>
                )}

                {program.lead && (
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    {editingProgram === program._id ? (
                      <select
                        className="text-sm border rounded px-2 py-1 flex-1"
                        value={editProgram.outreachLeadid}
                        onChange={(e) =>
                          setEditProgram({
                            ...editProgram,
                            outreachLeadid: e.target.value,
                          })
                        }
                      >
                        <option value="">Select Lead</option>
                        {leads.map((lead) => (
                          <option key={lead._id} value={lead._id}>
                            {lead.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-sm">Lead: {program.lead.name}</span>
                    )}
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    Created: {new Date(program.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex space-x-2 pt-2">
                  {editingProgram === program._id ? (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleSaveEdit}
                        className="flex-1"
                      >
                        <Save className="h-4 w-4 mr-1" />
                        Save
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCancelEdit}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </>
                  ) : (
                    <>
                      <Link href={`/programmes/${program._id}`}>
                        <Button variant="outline" size="sm" className="flex-1">
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditProgram(program)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteProgram(program._id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
