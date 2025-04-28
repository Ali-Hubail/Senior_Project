"use client";

import { useState } from "react";
import {
  MoreVertical,
  MapPin,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { Card } from "@repo/ui/components/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";
import { Badge } from "@repo/ui/components/badge";

// Sample data for current events
const currentEvents = [
  {
    id: 1,
    name: "Competitive Programming",
    budget: "$14,000",
    status: "Working",
    location: "B6-125",
  },
  {
    id: 2,
    name: "React Workshop",
    budget: "$3,000",
    status: "Canceled",
    location: "B6-125",
  },
  {
    id: 3,
    name: "AI Seminar",
    budget: "Not set",
    status: "Done",
    location: "B6-125",
  },
  {
    id: 4,
    name: "Projects Exhibition",
    budget: "$32,000",
    status: "Done",
    location: "B6-125",
  },
  {
    id: 5,
    name: "ICS321 Help Session",
    budget: "$400",
    status: "Working",
    location: "B6-125",
  },
];

// Sample data for past events
const pastEvents = Array(9)
  .fill(null)
  .map((_, i) => ({
    id: i + 1,
    name: "Competitive Programming",
    location: "B6-125",
    date: "10/10/2024",
  }));

export function EventsDashboard() {
  const [currentPage, setCurrentPage] = useState(1);
  const eventsPerPage = 3;

  // Calculate which past events to display based on pagination
  const indexOfLastEvent = currentPage * eventsPerPage;
  const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;
  const currentPastEvents = pastEvents.slice(
    indexOfFirstEvent,
    indexOfLastEvent,
  );
  const totalPages = Math.ceil(pastEvents.length / eventsPerPage);

  // Status badge styling
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Working":
        return (
          <Badge className="bg-amber-500 hover:bg-amber-600 w-32 flex items-center justify-center text-center">
            {status}
          </Badge>
        );
      case "Canceled":
        return (
          <Badge
            className="w-32 flex items-center justify-center text-center"
            variant="destructive"
          >
            {status}
          </Badge>
        );
      case "Done":
        return (
          <Badge className="bg-emerald-500 hover:bg-emerald-600 w-32 flex items-center justify-center text-center">
            {status}
          </Badge>
        );
      default:
        return (
          <Badge className="w-32 flex items-center justify-center text-center">
            {status}
          </Badge>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      {/* Current Events Section */}
      <section>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Current Events</h1>
          <Button className="bg-emerald-500 hover:bg-emerald-600">
            <Plus className="mr-2 h-4 w-4" /> ADD A NEW EVENT
          </Button>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-sm text-gray-500 uppercase">
                  <th className="px-6 py-3 text-left">Events</th>
                  <th className="px-6 py-3 text-left">Budget</th>
                  <th className="px-6 py-3 text-left">Status</th>
                  <th className="px-6 py-3 text-left">Completion</th>
                  <th className="px-6 py-3 text-right"></th>
                </tr>
              </thead>
              <tbody>
                {currentEvents.map((event) => (
                  <tr key={event.id} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium">{event.name}</div>
                    </td>
                    <td className="px-6 py-4 font-medium">{event.budget}</td>
                    <td className="px-6 py-4">
                      {getStatusBadge(event.status)}
                    </td>
                    <td className="px-6 py-4">
                      {/* Completion column without percentage bars */}
                      <span className="text-gray-500">—</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="bg-white hover:bg-gray-100"
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="bg-gray-100 hover:bg-gray-200"
                        >
                          Info
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="bg-red-100 text-red-600 hover:bg-red-200 hover:text-red-700 border-red-200"
                        >
                          Delete
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                            >
                              <MoreVertical className="h-4 w-4" />
                              <span className="sr-only">More options</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>View details</DropdownMenuItem>
                            <DropdownMenuItem>Duplicate</DropdownMenuItem>
                            <DropdownMenuItem>Archive</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Past Events Section */}
      <section>
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Past Events</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {currentPastEvents.map((event) => (
            <Card
              key={event.id}
              className="overflow-hidden border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className="aspect-video bg-gray-200 flex items-center justify-center">
                <svg
                  className="w-16 h-16 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1"
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  ></path>
                </svg>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-lg mb-2">{event.name}</h3>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span>{event.location}</span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    <span>{event.date}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Pagination */}
        <div className="flex justify-center mt-6">
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="h-8 w-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                variant={currentPage === page ? "default" : "outline"}
                size="sm"
                onClick={() => setCurrentPage(page)}
                className={`h-8 w-8 ${currentPage === page ? "bg-gray-800" : ""}`}
              >
                {page}
              </Button>
            ))}

            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                setCurrentPage(Math.min(totalPages, currentPage + 1))
              }
              disabled={currentPage === totalPages}
              className="h-8 w-8"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
