"use client";

import React, { useState } from "react";
// If you're using Next.js 13 with the App Router, place this file under
// app/membership/page.tsx or wherever you'd like.

// Import your table components (adjust the import path as necessary):
import {
  Table,
  TableHeader,
  TableBody,
  TableFooter, // Use if you want a footer
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
} from "@repo/ui/components/table";
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "@repo/ui/components/avatar";

// If you have a button component, import it or replace with a <button> tag:
import { Button } from "@repo/ui/components/button";

// In-memory dummy data (replace with real data or API in the future)
interface MembershipRequest {
  id: number;
  name: string;
  email: string;
}

interface Member {
  id: number;
  name: string;
  email: string;
  position: string;
}

export default function MembershipPage() {
  // Dummy membership requests
  const [requests, setRequests] = useState<MembershipRequest[]>([
    {
      id: 101,
      name: "Reida",
      email: "reida@example.sa",
    },
    {
      id: 102,
      name: "Hayder",
      email: "hayder@example.sa",
    },
  ]);

  // Dummy members
  const [members, setMembers] = useState<Member[]>([
    {
      id: 1,
      name: "Alice",
      email: "alice@example.sa",
      position: "Member",
    },
    {
      id: 2,
      name: "Bob",
      email: "bob@example.sa",
      position: "Admin",
    },
    {
      id: 3,
      name: "Bob",
      email: "bob@example.sa",
      position: "Admin",
    },
    {
      id: 4,
      name: "Bob",
      email: "bob@example.sa",
      position: "Admin",
    },
  ]);

  // Simple Accept: Move from requests to members
  const handleAccept = (requestId: number) => {
    const request = requests.find((r) => r.id === requestId);
    if (!request) return;

    // Add a new member. Adjust the "position" if necessary.
    const newMember: Member = {
      id: members.length + 1, // Temporary ID strategy
      name: request.name,
      email: request.email,
      position: "Member",
    };

    setMembers((prev) => [...prev, newMember]);
    // Remove this request
    setRequests((prev) => prev.filter((r) => r.id !== requestId));
  };

  // Simple Reject: Remove from requests
  const handleReject = (requestId: number) => {
    setRequests((prev) => prev.filter((r) => r.id !== requestId));
  };

  // A placeholder for an Edit member action
  const handleEditMember = (memberId: number) => {
    alert(`Editing member with ID: ${memberId}`);
  };

  return (
    <div className="p-8 pl-32 pr-32 space-y-10">
      {/* Membership Requests Table */}
      <div>
        <h2 className="text-xl font-semibold mb-2 mt-20">
          Membership Requests
        </h2>
        <div className="flex items-center mb-12">
          <h3 className="text-md font-semibold mb-2 mt-1 text-muted-foreground">
            Total Applications
          </h3>
          <div className="text-sm font-bold bg-green-500 ml-2 bg-opacity-20 text-green-900 rounded-lg px-3 py-1">
            {requests.length}
          </div>
        </div>

        <Table>
          <TableCaption>
            {requests.length === 0
              ? "No membership requests at the moment."
              : "Review and accept or reject new membership requests."}
          </TableCaption>

          <TableHeader>
            <TableRow>
              <TableHead>Candidate Name</TableHead>
              <TableHead>Email</TableHead>
              {/* Right-align the “Actions” column header */}
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {requests.length > 0 ? (
              requests.map((req) => (
                <TableRow key={req.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar>
                        <AvatarFallback className="bg-green-500 text-green-900 bg-opacity-20">
                          {req.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="pl-2">{req.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{req.email}</TableCell>
                  {/* Right-align the buttons (flex + justify-end will push them to the right) */}
                  <TableCell className="flex justify-end gap-2">
                    <Button
                      variant="default"
                      onClick={() => handleAccept(req.id)}
                      className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
                    >
                      Accept
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleReject(req.id)}
                      className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white "
                    >
                      Reject
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={3}>No requests found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Members Table */}
      <div>
        <h2 className="text-xl font-semibold mb-2">Members</h2>
        <div className="flex items-center mb-12">
          <h3 className="text-md font-semibold mb-2 mt-1 text-muted-foreground">
            Total Members
          </h3>
          <div className="text-sm font-bold bg-green-500 ml-2 bg-opacity-20 text-green-900 rounded-lg px-3 py-1">
            {members.length}
          </div>
        </div>
        <Table>
          <TableCaption>
            {members.length === 0
              ? "There are no current members."
              : "List of current members with their positions."}
          </TableCaption>

          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Position</TableHead>
              {/* Right-align the “Actions” column header */}
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {members.length > 0 ? (
              members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar>
                        <AvatarFallback className="bg-green-500 text-green-900 bg-opacity-20">
                          {member.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="pl-2">{member.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{member.email}</TableCell>
                  <TableCell>{member.position}</TableCell>
                  {/* Right-align this cell as well */}
                  <TableCell className="flex justify-end">
                    <Button
                      variant="default"
                      onClick={() => handleEditMember(member.id)}
                      className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6"
                    >
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4}>No members found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex justify-center mt-4">
        <Button
          variant="default"
          onClick={() => console.log("clicked")}
          className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-16"
        >
          Add New Member
        </Button>
      </div>
    </div>
  );
}
