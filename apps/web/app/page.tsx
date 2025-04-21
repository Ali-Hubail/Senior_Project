"use client";
import DashboardChart from "@/components/dashboard-chart";
import MaxWidthWrapper from "@/components/max-width-wrapper";
import { Button } from "@repo/ui/components/button";
<<<<<<< HEAD
=======
import { useRouter } from "next/navigation";

>>>>>>> 517e23701854c3e4605d1875481f3ec94ce3abdc
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";
import {
  Users,
  Scissors,
  Calendar,
  TrendingUp,
  ArrowUpRight,
  Home,
  LayoutDashboard,
  Wallet,
  Users as MembersIcon,
  Calendar as EventsIcon,
  ClipboardList,
} from "lucide-react";

const Sidebar = () => {
<<<<<<< HEAD
=======
  const router = useRouter();

>>>>>>> 517e23701854c3e4605d1875481f3ec94ce3abdc
  const menuItems = [
    { icon: <Home className="w-4 h-4" />, label: "Home" },
    { icon: <LayoutDashboard className="w-4 h-4" />, label: "Dashboard" },
    { icon: <Wallet className="w-4 h-4" />, label: "Budget" },
    { icon: <MembersIcon className="w-4 h-4" />, label: "Members" },
<<<<<<< HEAD
    { icon: <EventsIcon className="w-4 h-4" />, label: "Events" },
=======
    {
      icon: <EventsIcon className="w-4 h-4" />,
      label: "Events",
      path: "/creat-event",
    },
>>>>>>> 517e23701854c3e4605d1875481f3ec94ce3abdc
    { icon: <ClipboardList className="w-4 h-4" />, label: "Plan" },
  ];

  return (
    <div className="fixed top-0 left-100 w-80 bg-gray-100 dark:bg-gray-900 h-screen p-4">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-green-600 dark:text-green-400">
<<<<<<< HEAD
        KFUPM Community Admin
=======
          KFUPM Community Admin
>>>>>>> 517e23701854c3e4605d1875481f3ec94ce3abdc
        </h2>
      </div>
      <div className="flex flex-col gap-9">
        {menuItems.map((item, index) => (
          <div
            key={index}
<<<<<<< HEAD
            className={`flex items-center gap-3 px-4 py-2 rounded-lg cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-800 ${
              item.label === "Home"
                  ? "bg-emerald-500 dark:bg-emerald-700 text-white"
                  : "text-gray-700 dark:text-gray-300"
=======
            onClick={() => item.path && router.push(item.path)}
            className={`flex items-center gap-3 px-4 py-2 rounded-lg cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-800 ${
              item.label === "Dashboard"
                ? "bg-emerald-500 dark:bg-emerald-700 text-white"
                : "text-gray-700 dark:text-gray-300"
>>>>>>> 517e23701854c3e4605d1875481f3ec94ce3abdc
            }`}
          >
            {item.icon}
            <span className="text-sm">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const MyStore = () => {
  const analytics = {
    dailyVisitors: [
      { date: "2023-01-01", count: 100 },
      { date: "2023-01-02", count: 200 },
      { date: "2023-01-03", count: 300 },
      { date: "2023-01-04", count: 400 },
      { date: "2023-01-05", count: 500 },
      { date: "2023-01-06", count: 600 },
    ],
    recentMembers: [
<<<<<<< HEAD
      { id: 1, name: "Alice", date: "2023-01-01", event: "Event 1", amount: 100 },
      { id: 2, name: "Bob", date: "2023-01-02", event: "Event 2", amount: 200 },
      { id: 3, name: "Charlie", date: "2023-01-03", event: "Event 3", amount: 300 },
      { id: 4, name: "David", date: "2023-01-04", event: "Event 4", amount: 400 },
      { id: 5, name: "Eve", date: "2023-01-05", event: "Event 5", amount: 500 },
      { id: 6, name: "Frank", date: "2023-01-06", event: "Event 6", amount: 600 },
=======
      {
        id: 1,
        name: "Alice",
        date: "2023-01-01",
        event: "Event 1",
        amount: 100,
      },
      { id: 2, name: "Bob", date: "2023-01-02", event: "Event 2", amount: 200 },
      {
        id: 3,
        name: "Charlie",
        date: "2023-01-03",
        event: "Event 3",
        amount: 300,
      },
      {
        id: 4,
        name: "David",
        date: "2023-01-04",
        event: "Event 4",
        amount: 400,
      },
      { id: 5, name: "Eve", date: "2023-01-05", event: "Event 5", amount: 500 },
      {
        id: 6,
        name: "Frank",
        date: "2023-01-06",
        event: "Event 6",
        amount: 600,
      },
>>>>>>> 517e23701854c3e4605d1875481f3ec94ce3abdc
    ],
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-64">
        <MaxWidthWrapper className="flex justify-center items-center mt-8">
          <div className="space-y-6 p-6">
            <div className="flex justify-between items-center">
              <h1 className="hidden text-2xl font-semibold text-gray-900 dark:text-gray-100 md:inline">
                Dashboard
              </h1>
              <div className="flex gap-4">
                <Select>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Data Analysis" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-col justify-center items-center gap-4 md:flex-row">
              <Card className="w-full">
                <CardHeader>
                  <CardTitle>Daily Revenue</CardTitle>
                  <CardDescription>Monthly revenue analysis</CardDescription>
                </CardHeader>
                <CardContent>
                  <DashboardChart />
                </CardContent>
              </Card>

              <Card className="w-full">
                <CardHeader>
                  <CardTitle>Event Performance</CardTitle>
<<<<<<< HEAD
                  <CardDescription>Most requested events distribution</CardDescription>
=======
                  <CardDescription>
                    Most requested events distribution
                  </CardDescription>
>>>>>>> 517e23701854c3e4605d1875481f3ec94ce3abdc
                </CardHeader>
                <CardContent>
                  <DashboardChart />
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-emerald-100">Total Revenue</p>
                      <h3 className="text-3xl font-bold mt-2">6,700 SAR</h3>
                      <p className="flex items-center gap-1 text-emerald-100 mt-2 text-sm">
                        <ArrowUpRight className="h-4 w-4" />
                        13% compared to last week
                      </p>
                    </div>
                    <div className="p-3 bg-white/10 rounded-lg">
                      <TrendingUp className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
<<<<<<< HEAD
                      <p className="text-gray-500 dark:text-gray-400">Members</p>
=======
                      <p className="text-gray-500 dark:text-gray-400">
                        Members
                      </p>
>>>>>>> 517e23701854c3e4605d1875481f3ec94ce3abdc
                      <h3 className="text-3xl font-bold mt-2">142</h3>
                      <p className="flex items-center gap-1 text-emerald-600 dark:text-emerald-500 mt-2 text-sm">
                        <ArrowUpRight className="h-4 w-4" />
                        8% compared to last week
                      </p>
                    </div>
                    <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                      <Users className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Events</p>
                      <h3 className="text-3xl font-bold mt-2">98</h3>
                      <p className="flex items-center gap-1 text-emerald-600 dark:text-emerald-500 mt-2 text-sm">
                        <ArrowUpRight className="h-4 w-4" />
                        24% compared to last week
                      </p>
                    </div>
                    <div className="p-3 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-lg">
                      <Scissors className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
<<<<<<< HEAD
                      <p className="text-gray-500 dark:text-gray-400">Booking Average</p>
=======
                      <p className="text-gray-500 dark:text-gray-400">
                        Booking Average
                      </p>
>>>>>>> 517e23701854c3e4605d1875481f3ec94ce3abdc
                      <h3 className="text-3xl font-bold mt-2">19.1%</h3>
                      <p className="flex items-center gap-1 text-emerald-600 dark:text-emerald-500 mt-2 text-sm">
                        <ArrowUpRight className="h-4 w-4" />
                        2.3% compared to last week
                      </p>
                    </div>
                    <div className="p-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg">
                      <Calendar className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <Card className="bg-white dark:bg-gray-800">
                <CardHeader>
<<<<<<< HEAD
                  <CardTitle className="text-lg font-medium">Latest Members</CardTitle>
                  <CardDescription>Details of the latest 5 members</CardDescription>
=======
                  <CardTitle className="text-lg font-medium">
                    Latest Members
                  </CardTitle>
                  <CardDescription>
                    Details of the latest 5 members
                  </CardDescription>
>>>>>>> 517e23701854c3e4605d1875481f3ec94ce3abdc
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
<<<<<<< HEAD
                          <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Member</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Date</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Event</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Amount</th>
=======
                          <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">
                            Member
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">
                            Date
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">
                            Event
                          </th>
                          <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">
                            Amount
                          </th>
>>>>>>> 517e23701854c3e4605d1875481f3ec94ce3abdc
                        </tr>
                      </thead>
                      <tbody>
                        {analytics.recentMembers.map((member) => (
<<<<<<< HEAD
                          <tr key={member.id} className="border-b border-gray-200 dark:border-gray-700">
=======
                          <tr
                            key={member.id}
                            className="border-b border-gray-200 dark:border-gray-700"
                          >
>>>>>>> 517e23701854c3e4605d1875481f3ec94ce3abdc
                            <td className="py-3 px-4">{member.name}</td>
                            <td className="py-3 px-4">{member.date}</td>
                            <td className="py-3 px-4">{member.event}</td>
                            <td className="py-3 px-4">{member.amount} SAR</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </MaxWidthWrapper>
      </div>
    </div>
  );
};

export default MyStore;
