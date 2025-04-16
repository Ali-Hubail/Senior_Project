"use client";

import React, { useState } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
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
import { Button } from "@repo/ui/components/button";
import { api } from "@/trpc/client";
import { Router } from "lucide-react";
import router from "next/router";

interface MembershipRequest {
  id: String;
  name: string;
  email: string;
  status: string | null;
}

interface Member {
  id: String;
  name: string;
  email: string;
  position: string;
}

export default function MembershipPage() {
  const clubId = "78171ea0-3300-435f-b5c5-f283e25a2d83";

  // =============================================================================
  // Requests:
  const [requests, setRequests] = useState<MembershipRequest[]>([]);
  const {
    data: clubMembershipRequests,
    isPending: clubMembershipRequestsPending,
    isError: clubMembershipRequestsMembersError,
    error: MembershipRequestsError,
  } = api.clubs.getMembershipRequests.useQuery(clubId);
  React.useEffect(() => {
    if (clubMembershipRequests) {
      setRequests(
        clubMembershipRequests.map((request, i) => ({
          id: request.userId,
          name: request.name,
          email: request.email,
          status: request.status,
        })),
      );
    }
  }, [clubMembershipRequests]);

  // =============================================================================
  // Members:
  const [members, setMembers] = useState<Member[]>([]);
  const {
    data: clubMembers,
    isPending: clubMembersPending,
    isError: clubMembersError,
    error: memberError,
  } = api.clubs.getClubMembers.useQuery(clubId);

  React.useEffect(() => {
    if (clubMembers) {
      setMembers(
        clubMembers.map((member, i) => ({
          id: member.userId,
          name: member.name,
          email: member.email,
          position: member.position || "Member",
        })),
      );
    }
  }, [clubMembers]);
  // =============================================================================
  //exceptions:
  if (clubMembershipRequestsPending || clubMembersPending) {
    return <div>Loading...</div>;
  }
  if (clubMembershipRequestsMembersError || clubMembersError) {
    const errorMessage =
      MembershipRequestsError?.message ||
      memberError?.message ||
      "Unknown error";
    return <div>Error: {errorMessage}</div>;
  }
  if (!clubMembershipRequests || !clubMembers) {
    return <div>No club info found.</div>;
  }
  // =============================================================================
  // Simple Accept: Move from requests to members
  const handleAccept = (requestId: String) => {
    const request = requests.find((r) => r.id === requestId);
    if (!request) return;

    // Add a new member. Adjust the "position" if necessary.
    const newMember: Member = {
      id: request.id, // Temporary ID strategy
      name: request.name,
      email: request.email,
      position: "Member",
    };

    setMembers((prev) => [...prev, newMember]);
    // Remove this request
    setRequests((prev) => prev.filter((r) => r.id !== requestId));
  };

  // Simple Reject: Remove from requests
  const handleReject = (requestId: String) => {
    setRequests((prev) => prev.filter((r) => r.id !== requestId));
  };

  // A placeholder for an Edit member action
  const handleEditMember = (memberId: String) => {
    router.push(`/members-page/${memberId}?clubId=${clubId}`);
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
              requests.map((req, index) => (
                <TableRow key={index}>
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
              members.map((member, index) => (
                <TableRow key={index}>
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
          onClick={() => router.push("/members-page/new")}
          className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-16"
        >
          Add New Member
        </Button>
      </div>
    </div>
  );
}
