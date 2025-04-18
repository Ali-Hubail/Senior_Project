"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Calendar, FileText, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import AddTransactionDialog from "./add-transaction-dialog";

// Define a simple transaction type
type Transaction = {
  id: string;
  name: string;
  date: Date;
  amount: number;
  type: "deposit" | "withdrawal";
  description: string;
  invoiceUrl: string;
};

// Mock API functions (replace with actual API calls)
const fetchTransactions = async (): Promise<Transaction[]> => {
  // In a real app, this would be an API call
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          id: "1",
          name: "Adobe After Effect",
          date: new Date("2024-04-20"),
          amount: 80.09,
          type: "withdrawal",
          description: "Monthly subscription",
          invoiceUrl: "https://example.com/invoice1.pdf",
        },
        {
          id: "2",
          name: "Client Payment",
          date: new Date("2024-04-15"),
          amount: 3500.0,
          type: "deposit",
          description: "Website development project",
          invoiceUrl: "",
        },
        {
          id: "3",
          name: "Office Supplies",
          date: new Date("2024-04-10"),
          amount: 120.5,
          type: "withdrawal",
          description: "Printer paper and ink cartridges",
          invoiceUrl: "https://example.com/invoice3.pdf",
        },
      ]);
    }, 500);
  });
};

const saveTransaction = async (
  transaction: Omit<Transaction, "id">,
): Promise<Transaction> => {
  // In a real app, this would be an API call
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        ...transaction,
        id: Date.now().toString(),
      });
    }, 500);
  });
};

export default function ExpenseTracker() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredTransactions, setFilteredTransactions] = useState<
    Transaction[]
  >([]);

  // Fetch transactions on component mount
  useEffect(() => {
    const loadTransactions = async () => {
      setIsLoading(true);
      try {
        const data = await fetchTransactions();
        setTransactions(data);
        setFilteredTransactions(data);
      } catch (error) {
        console.error("Failed to fetch transactions:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadTransactions();
  }, []);

  // Filter transactions when search query changes
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredTransactions(transactions);
    } else {
      const filtered = transactions.filter(
        (transaction) =>
          transaction.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          transaction.description
            .toLowerCase()
            .includes(searchQuery.toLowerCase()),
      );
      setFilteredTransactions(filtered);
    }
  }, [searchQuery, transactions]);

  const addTransaction = async (transactionData: Omit<Transaction, "id">) => {
    try {
      const newTransaction = await saveTransaction(transactionData);
      setTransactions([newTransaction, ...transactions]);
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Failed to save transaction:", error);
      // Handle error (show error message, etc.)
    }
  };

  const deleteTransaction = async (id: string) => {
    // Show confirmation dialog
    if (!window.confirm("Are you sure you want to delete this transaction?")) {
      return;
    }

    try {
      // In a real app, this would be an API call
      // await fetch(`/api/transactions/${id}`, { method: 'DELETE' });

      // Remove the transaction from state
      setTransactions(
        transactions.filter((transaction) => transaction.id !== id),
      );
    } catch (error) {
      console.error("Failed to delete transaction:", error);
      // Handle error (show error message, etc.)
    }
  };

  const totalIncome = transactions.reduce((total, transaction) => {
    if (transaction.type === "deposit") {
      return total + transaction.amount;
    }
    return total;
  }, 0);

  const totalExpenses = transactions.reduce((total, transaction) => {
    if (transaction.type === "withdrawal") {
      return total + transaction.amount;
    }
    return total;
  }, 0);

  const balance = totalIncome - totalExpenses;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-green-100 rounded-md">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-green-600"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <h2 className="text-lg font-medium text-gray-700">Total Income</h2>
          </div>
          <p className="text-3xl font-bold">${totalIncome.toFixed(2)}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-red-100 rounded-md">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-red-600"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <h2 className="text-lg font-medium text-gray-700">
              Total Expenses
            </h2>
          </div>
          <p className="text-3xl font-bold">${totalExpenses.toFixed(2)}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-blue-100 rounded-md">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-blue-600"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <h2 className="text-lg font-medium text-gray-700">Balance</h2>
          </div>
          <p className="text-3xl font-bold">${balance.toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <h2 className="text-xl font-semibold">Transactions</h2>
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className="relative flex-grow">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Search for anything..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-md w-full"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="relative">
                <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md">
                  <Calendar size={18} />
                  <span>Filter by date</span>
                </button>
              </div>
              <button
                onClick={() => setIsDialogOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-[#14AE5C] text-white rounded-md hover:bg-[#34A853] transition-colors"
              >
                <Plus size={18} />
                <span>Add Transaction</span>
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#14AE5C]"></div>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left py-3 px-4 font-medium text-gray-500">
                    Name
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">
                    Date
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">
                    Amount
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">
                    Description
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">
                    Invoice
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((transaction) => (
                  <tr
                    key={transaction.id}
                    className="border-t border-gray-200 hover:bg-gray-50"
                  >
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            transaction.type === "deposit"
                              ? "bg-green-100"
                              : transaction.name.includes("Food")
                                ? "bg-yellow-100"
                                : transaction.name.includes("Adobe")
                                  ? "bg-purple-100"
                                  : transaction.name.includes("Office")
                                    ? "bg-blue-100"
                                    : "bg-gray-100"
                          }`}
                        ></div>
                        <span className="font-medium">{transaction.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      {format(transaction.date, "EEE, dd MMM yyyy")}
                    </td>
                    <td className="py-4 px-4">
                      ${transaction.amount.toFixed(2)}
                    </td>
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
                        {transaction.type === "deposit"
                          ? "Deposit"
                          : "Withdrawal"}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <button
                        onClick={() => deleteTransaction(transaction.id)}
                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
                        title="Delete transaction"
                      >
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
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <AddTransactionDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onAddTransaction={addTransaction}
      />
    </div>
  );
}
