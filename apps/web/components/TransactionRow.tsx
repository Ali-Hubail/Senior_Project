import React from "react";
import { FileText, ExternalLink } from "lucide-react";
import { format } from "date-fns";

type Transaction = {
  id: string;
  name: string;
  date: Date;
  amount: number;
  type: "deposit" | "withdrawal";
  description: string;
  invoiceUrl: string;
};

interface TransactionRowProps {
  transaction: Transaction;
  onDelete: (id: string) => void;
}

export default function TransactionRow({
  transaction,
  onDelete,
}: TransactionRowProps) {
  const bgClass =
    transaction.type === "deposit"
      ? "bg-green-100"
      : transaction.name.includes("Food")
        ? "bg-yellow-100"
        : transaction.name.includes("Adobe")
          ? "bg-purple-100"
          : transaction.name.includes("Office")
            ? "bg-blue-100"
            : "bg-gray-100";

  return (
    <tr className="border-t border-gray-200 hover:bg-gray-50">
      <td className="py-4 px-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center ${bgClass}`}
          ></div>
          <span className="font-medium">{transaction.name}</span>
        </div>
      </td>
      <td className="py-4 px-4">
        {format(transaction.date, "EEE, dd MMM yyyy")}
      </td>
      <td className="py-4 px-4">${transaction.amount.toFixed(2)}</td>
      <td className="py-4 px-4">{transaction.description}</td>
      <td className="py-4 px-4">
        {transaction.invoiceUrl ? (
          <a
            href={transaction.invoiceUrl}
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
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            transaction.type === "deposit"
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {" "}
          {transaction.type === "deposit" ? "Deposit" : "Withdrawal"}{" "}
        </span>
      </td>
      <td className="py-4 px-4">
        <button
          onClick={() => onDelete(transaction.id)}
          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
          title="Delete transaction"
        >
          {/* Trash Icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </td>
    </tr>
  );
}
