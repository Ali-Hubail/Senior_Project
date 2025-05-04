import { EventsDashboard } from "@/components/events-dashboard";
import Sidebar from "@/components/sidebar";

export default function Home() {
  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-80">
        <main className="min-h-screen bg-gray-50 p-6 py-24">
          <EventsDashboard />
        </main>
      </div>
    </div>
  );
}
