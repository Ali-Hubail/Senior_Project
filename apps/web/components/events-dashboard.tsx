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
import { useRouter } from "next/navigation";
import { api } from "@/trpc/client";
import { useToast } from "@repo/ui/hooks/use-toast";

export function EventsDashboard() {
  const router = useRouter();
  const {
    data: events = [],
    isLoading,
    error,
  } = api.events.getClubEvents.useQuery();

  const [currentPage, setCurrentPage] = useState(1);
  const { toast } = useToast();
  const eventsPerPage = 3;
  const utils = api.useUtils();

  const { mutate, isPending } = api.events.deleteEvent.useMutation({
    onSuccess: () => {
      utils.events.getClubEvents.invalidate();
      toast({
        title: "Event deleted",
        description: "Your event has been deleted.",
        className: "bg-green-500 text-white",
      });
    },
    onError: (error) => {
      toast({
        title: "Error deleting event",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) return <div>Loading events...</div>;
  if (error)
    return (
      <div className="text-red-600">Error loading events: {error.message}</div>
    );

  const now = new Date();

  // 1) Remove any events without a date, and let TS know eventDate is Date
  const datedEvents = events.filter((e) => e.eventDate !== null) as Array<
    (typeof events)[number] & { eventDate: Date }
  >;

  // 2) Split into current vs past
  const currentEvents = datedEvents.filter((e) => e.eventDate >= now);
  const pastEvents = datedEvents.filter((e) => e.eventDate < now);

  // 3) Paginate past events
  const totalPages = Math.ceil(pastEvents.length / eventsPerPage);
  const idxLast = currentPage * eventsPerPage;
  const idxFirst = idxLast - eventsPerPage;
  const currentPastEvents = pastEvents.slice(idxFirst, idxLast);

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      {/* ─── Current Events ───────────────────────────────────────────────── */}
      <section>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Current Events</h1>
          <Button
            onClick={() => router.push("/create-event")}
            className="bg-emerald-500 hover:bg-emerald-600"
          >
            <Plus className="mr-2 h-4 w-4" /> ADD A NEW EVENT
          </Button>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-sm text-gray-500 uppercase">
                  <th className="px-6 py-3 text-left">Event</th>
                  <th className="px-6 py-3 text-left">Budget</th>
                  <th className="px-6 py-3 text-right"></th>
                </tr>
              </thead>
              <tbody>
                {currentEvents.length > 0 ? (
                  currentEvents.map((event) => (
                    <tr key={event.id} className="border-b hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium">{event.title}</td>
                      <td className="px-6 py-4 font-medium">{event.budget}</td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          {/* <Button
                            variant="outline"
                            size="sm"
                            className="bg-white hover:bg-gray-100"
                          >
                            Edit
                          </Button> */}
                          {/* <Button
                            variant="outline"
                            size="sm"
                            className="bg-gray-100 hover:bg-gray-200"
                          >
                            Info
                          </Button> */}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              mutate({
                                eventId: event.id,
                              })
                            }
                            disabled={isPending}
                            className="bg-red-100 text-red-600 hover:bg-red-200 hover:text-red-700 border-red-200"
                          >
                            {isPending ? "Deleting..." : "Delete"}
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
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-6 py-4 text-center text-gray-500"
                    >
                      No upcoming events.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ─── Past Events ─────────────────────────────────────────────────── */}
      <section>
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Past Events</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {currentPastEvents.length > 0 ? (
            currentPastEvents.map((event) => (
              <Card
                key={event.id}
                className="overflow-hidden border border-gray-200 hover:shadow-md transition-shadow"
              >
                {event.image ? (
                  <img
                    src={event.image}
                    alt={event.title!!!!}
                    className="w-full aspect-video object-cover"
                  />
                ) : (
                  <div className="w-full aspect-video bg-gray-200 flex items-center justify-center">
                    <MoreVertical className="text-gray-400 h-8 w-8" />
                  </div>
                )}
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-2">{event.title}</h3>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      <span>{event.eventDate.toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <p className="text-gray-500 col-span-3 text-center">
              No past events to show.
            </p>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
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

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    className={`h-8 w-8 ${
                      currentPage === page ? "bg-gray-800" : ""
                    }`}
                  >
                    {page}
                  </Button>
                ),
              )}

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
        )}
      </section>
    </div>
  );
}
