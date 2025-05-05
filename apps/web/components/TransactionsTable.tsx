"use client";

import React, { useState } from "react";
import { FileText, ExternalLink, Trash2, Edit2 } from "lucide-react";
import { format } from "date-fns";
import TransactionCell from "./transaction-cell";
import { RiyalIcon } from "./riyal-icon";

type Tx = {
  id: string;
  name: string;
  date: string;
  amount: number;
  status: "deposit" | "withdrawal";
  description: string;
  invoiceUrl: string;
};

interface TableProps {
  transactions: Tx[];
  isLoading: boolean;
}

export default function TransactionsTable({
  transactions,
  isLoading,
}: TableProps) {
  if (isLoading) {
    return <div className="flex justify-center py-8">Loading…</div>;
  }
  return (
    <div className="overflow-x-auto bg-white rounded-lg shadow-sm border border-gray-100">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="py-3 px-4 text-left">Name</th>
            <th className="py-3 px-4 text-left">Date</th>
            <th className="py-3 px-4 text-left">Amount</th>
            <th className="py-3 px-4 text-left">Description</th>
            <th className="py-3 px-4 text-left">Invoice</th>
            <th className="py-3 px-4 text-left">Status</th>
            <th className="py-3 px-4 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => (
            <tr key={t.id} className="border-t hover:bg-gray-50">
              <td className="py-4 px-4">{t.name}</td>
              <td className="py-4 px-4">
                {format(new Date(t.date), "EEE, dd MMM yyyy")}
              </td>
              <td className="py-4 px-4">
                {" "}
                <p>
                  <RiyalIcon className="w-6 h-6" /> {t.amount.toFixed(2)}
                </p>
              </td>
              <td className="py-4 px-4">{t.description}</td>
              <td className="py-4 px-4">
                {t.invoiceUrl ? (
                  <a
                    href={t.invoiceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-blue-500 hover:text-blue-700"
                  >
                    <FileText size={16} />
                    <ExternalLink size={14} />
                  </a>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </td>
              <td className="py-4 px-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${t.status === "deposit" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                >
                  {t.status === "deposit" ? "Deposit" : "Withdrawal"}
                </span>
              </td>
              <td className="py-4 px-4 flex gap-2">
                <TransactionCell transaction={t} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
