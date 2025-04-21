import type React from "react";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  Users,
  DollarSign,
  Star,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";

export function EventMetrics() {
  return (
    <Card className="border border-gray-200">
      <CardHeader>
        <CardTitle>Event Participation & Performance Metrics</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Total seats"
            value="200"
            icon={<Users className="h-5 w-5 text-[#14AE5C]" />}
            change={{ value: "+0.49%", type: "increase", label: "this week" }}
          />
          <MetricCard
            title="Registered Attendance"
            value="180"
            icon={<Users className="h-5 w-5 text-[#14AE5C]" />}
            change={{ value: "+3.1%", type: "increase", label: "this week" }}
          />
          <MetricCard
            title="Students Attended"
            value="150"
            icon={<Users className="h-5 w-5 text-[#14AE5C]" />}
            change={{ value: "-0.91%", type: "decrease", label: "this week" }}
          />
          <MetricCard
            title="Drop out Rate"
            value="20%"
            icon={<Users className="h-5 w-5 text-[#14AE5C]" />}
            change={{ value: "+1.01%", type: "increase", label: "this week" }}
          />
          <MetricCard
            title="Total Budget"
            value="30,000"
            icon={<DollarSign className="h-5 w-5 text-[#14AE5C]" />}
            className="md:col-span-2"
          />
          <MetricCard
            title="Budget Used"
            value="28,000"
            icon={<DollarSign className="h-5 w-5 text-[#14AE5C]" />}
            className="md:col-span-2"
          />
          <MetricCard
            title="Event Rating"
            value="4.5"
            icon={<Star className="h-5 w-5 text-[#14AE5C]" />}
            className="md:col-span-4"
            change={{ value: "+7.2%", type: "increase", label: "this week" }}
          />
        </div>
      </CardContent>
    </Card>
  );
}

interface MetricCardProps {
  title: string;
  value: string;
  icon?: React.ReactNode;
  change?: {
    value: string;
    type: "increase" | "decrease";
    label: string;
  };
  className?: string;
}

function MetricCard({
  title,
  value,
  icon,
  change,
  className,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        "bg-white p-4 rounded-lg border border-gray-100 shadow-sm",
        className,
      )}
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="text-2xl font-bold mt-1">{value}</h3>
        </div>
        {icon && <div>{icon}</div>}
      </div>
      {change && (
        <div className="mt-2 flex items-center text-sm">
          {change.type === "increase" ? (
            <ArrowUpIcon className="h-4 w-4 text-[#14AE5C] mr-1" />
          ) : (
            <ArrowDownIcon className="h-4 w-4 text-red-500 mr-1" />
          )}
          <span
            className={cn(
              "font-medium",
              change.type === "increase" ? "text-[#14AE5C]" : "text-red-500",
            )}
          >
            {change.value}
          </span>
          <span className="text-gray-500 ml-1">{change.label}</span>
        </div>
      )}
    </div>
  );
}

import { cn } from "@/lib/utils";
