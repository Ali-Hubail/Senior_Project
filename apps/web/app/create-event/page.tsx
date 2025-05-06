import EventCreationForm from "@/components/event-creation-form";

export default function CreateEventPage() {
  return (
    <div className="container mx-auto py-24">
      <h1 className="text-3xl font-bold mb-6">Create New Event</h1>
      <EventCreationForm />
    </div>
  );
}
