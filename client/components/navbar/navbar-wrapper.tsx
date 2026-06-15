"use client";

import React from "react";
import RoleBasedNavbar from "./role-based-navbar";

type UserRole = "Admin" | "Donor" | "Employee";

export default function NavbarWrapper() {
  // For now, we'll use Admin as default role
  // In a real app, this would come from authentication context or localStorage
  const [userRole] = React.useState<UserRole>("Admin");

  return <RoleBasedNavbar userRole={userRole} />;
}
