"use client";

import type React from "react";
import { useState } from "react";
import { X, Upload, FileText, Loader2 } from "lucide-react";
import { useUploadThing } from "@/lib/uploadthing";
import { format } from "date-fns";

// Define the Transaction type
type Transaction = {
  id: string;
  name: string;
  date: Date;
  amount: number;
  type: "deposit" | "withdrawal";
  description: string;
  invoiceUrl: string;
};

interface AddTransactionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTransaction: (transaction: Omit<Transaction, "id">) => void;
}

export default function AddTransactionDialog({
  isOpen,
  onClose,
  onAddTransaction,
}: AddTransactionDialogProps) {
  const [name, setName] = useState("");
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"deposit" | "withdrawal">("withdrawal");
  const [description, setDescription] = useState("");
  const [invoiceUrl, setInvoiceUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const { startUpload } = useUploadThing("invoiceUploader", {
    onClientUploadComplete: (res) => {
      if (res && res[0]) {
        setInvoiceUrl(res[0].url);
        setUploadError("");
      }
      setIsUploading(false);
    },
    onUploadError: (error) => {
      console.error("Error uploading:", error);
      setUploadError(error.message || "Failed to upload file");
      setIsUploading(false);
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      setFileName(file.name);
      await startUpload([file]);
    } catch (err) {
      console.error("Upload error:", err);
      setUploadError("Failed to upload file");
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !amount || !date) return;

    const newTransaction: Omit<Transaction, "id"> = {
      name,
      date: new Date(date),
      amount: Number.parseFloat(amount),
      type,
      description,
      invoiceUrl,
    };

    onAddTransaction(newTransaction);

    // Reset form
    setName("");
    setDate(format(new Date(), "yyyy-MM-dd"));
    setAmount("");
    setType("withdrawal");
    setDescription("");
    setInvoiceUrl("");
    setFileName("");
    setUploadError("");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-semibold">Add Transaction</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Transaction Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="e.g., Adobe Subscription"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Amount</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="0.00"
                step="0.01"
                min="0"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <select
                value={type}
                onChange={(e) =>
                  setType(e.target.value as "deposit" | "withdrawal")
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="withdrawal">Withdrawal</option>
                <option value="deposit">Deposit</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Add a description..."
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Invoice</label>
              <div className="border border-dashed border-gray-300 rounded-md p-4 relative">
                {invoiceUrl ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText size={20} className="text-blue-500" />
                      <span className="text-sm truncate max-w-[200px]">
                        {fileName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setInvoiceUrl("");
                        setFileName("");
                      }}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center">
                    {isUploading ? (
                      <div className="flex items-center gap-2">
                        <Loader2
                          size={20}
                          className="animate-spin text-[#14AE5C]"
                        />
                        <span className="text-sm">Uploading...</span>
                      </div>
                    ) : (
                      <>
                        <Upload size={24} className="text-gray-400 mb-2" />
                        <p className="text-sm text-gray-500 mb-1">
                          <span className="text-[#14AE5C] font-medium">
                            Click to upload
                          </span>{" "}
                          or drag and drop
                        </p>
                        <p className="text-xs text-gray-400">
                          PDF or images (max. 8MB)
                        </p>
                      </>
                    )}
                    <input
                      type="file"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      onChange={handleFileChange}
                      accept=".pdf,image/*"
                      disabled={isUploading}
                    />
                  </div>
                )}
                {uploadError && (
                  <p className="text-sm text-red-500 mt-2">{uploadError}</p>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#14AE5C] text-white rounded-md hover:bg-[#34A853] disabled:opacity-50"
              disabled={isUploading || !name || !amount || !date}
            >
              Add Transaction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
