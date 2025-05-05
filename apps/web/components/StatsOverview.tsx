// src/components/StatsOverview.tsx
"use client";

import React from "react";
import { PlusCircle, MinusCircle, DollarSign } from "lucide-react";
import { api } from "@/trpc/client";
import { RiyalIcon } from "./riyal-icon";

export default function StatsOverview() {
  const { data, isLoading, error } = api.expense.getClubInfo.useQuery();

  if (isLoading) {
    return <p className="text-center py-10">Loading stats…</p>;
  }
  if (error) {
    return (
      <p className="text-center py-10 text-red-600">
        Error loading stats: {error.message}
      </p>
    );
  }
  if (!data) {
    return (
      <p className="text-center py-10 text-gray-600">No data available.</p>
    );
  }

  const { totalIncome, totalWithdrawal: totalExpenses, balance } = data;
  const cards = [
    {
      label: "Total Income",
      value: totalIncome,
      Icon: PlusCircle,
      bg: "bg-green-100",
      color: "text-green-600",
    },
    {
      label: "Total Expenses",
      value: totalExpenses,
      Icon: MinusCircle,
      bg: "bg-red-100",
      color: "text-red-600",
    },
    {
      label: "Balance",
      value: balance,
      Icon: DollarSign,
      bg: "bg-blue-100",
      color: "text-blue-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {cards.map(({ label, value, Icon, bg, color }) => (
        <div
          key={label}
          className="bg-white p-6 rounded-lg shadow-sm border border-gray-100"
        >
          <div className="flex items-center gap-2 mb-2">
            <div className={`p-2 rounded-md ${bg}`}>
              <Icon className={`h-5 w-5 ${color}`} />
            </div>
            <h2 className="text-lg font-medium text-gray-700">{label}</h2>
          </div>
          <p className="text-3xl font-bold">
            {" "}
            <RiyalIcon className="w-8 h-8" />
            {value}
          </p>
        </div>
      ))}
    </div>
  );
}
