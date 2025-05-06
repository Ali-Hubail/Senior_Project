"use client";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  LayoutDashboard,
  Wallet,
  Users as MembersIcon,
  Calendar as EventsIcon,
  UserIcon,
} from "lucide-react";
import path from "path";
import { cn } from "@repo/ui/lib/utils";

const Sidebar = () => {
  const router = useRouter();

  const pathname = usePathname();

  const menuItems = [
    // { icon: <Home className="w-4 h-4" />, label: "Home" },
    {
      icon: <LayoutDashboard className="w-4 h-4" />,
      label: "Dashboard",
      path: "/",
    },
    {
      icon: <Wallet className="w-4 h-4" />,
      label: "Budget",
      path: "/expenses",
    },
    {
      icon: <MembersIcon className="w-4 h-4" />,
      label: "Members",
      path: "/members-page",
    },
    {
      icon: <EventsIcon className="w-4 h-4" />,
      label: "Events",
      path: "/view-event",
    },

    {
      icon: <UserIcon className="w-4 h-4" />,
      label: "Profile",
      path: "/profile-page",
    },
  ];

  return (
    <div className="fixed top-0 left-100 w-80 bg-gray-100 dark:bg-gray-900 h-screen p-4">
      <div className="mb-6">
        <Link
          href="/"
          className="text-xl font-bold text-green-600 hover:text-green-700 transition-colors"
        >
          <div className="flex flex-row gap-4 items-center">
            <Image
              src="https://i2iohbztj6.ufs.sh/f/8kMNzcYyPUWbsjte3eSHIyvUeCEVk9zi03axbcurGQRFOftL"
              alt="logo"
              height={40}
              width={40}
              className="rounded-xl"
            />
            <h2 className="text-xl font-bold text-green-600 dark:text-green-400">
              KFUPM Community
            </h2>
          </div>
        </Link>
      </div>
      <div className="flex flex-col gap-2">
        {menuItems.map((item, index) => {
          const isActive = item.path
            ? // if it’s the root page, only match exactly “/”
              item.path === "/"
              ? pathname === item.path
              : // otherwise match any sub-route under it
                pathname.startsWith(item.path)
            : false;

          return (
            <div
              key={index}
              onClick={() => router.push(item.path!)}
              className={cn(
                "flex items-center gap-3 px-4 py-2 rounded-lg cursor-pointer",
                isActive
                  ? "bg-emerald-500 dark:bg-emerald-700 text-white hover:bg-emerald-600 dark:hover:bg-emerald-600"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800",
              )}
            >
              {item.icon}
              <span className="text-sm">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Sidebar;
