// src/components/AddTransactionDialog.tsx
"use client";

import React, { useState } from "react";
import { X, Upload, FileText, Loader2 } from "lucide-react";
import { useUploadThing } from "@/lib/uploadthing";
import { format } from "date-fns";
import { api } from "@/trpc/client";

export type TransactionInput = {
  invoiceUrl: string;
  amount: number;
  date: Date;
  status: "deposit" | "withdrawal";
  description: string;
};

interface AddTransactionDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddTransactionDialog({
  isOpen,
  onClose,
}: AddTransactionDialogProps) {
  const utils = api.useContext();
  const addTxn = api.expense.addTransaction.useMutation({
    onSuccess() {
      onClose();
      utils.expense.getTransactions.invalidate();
      utils.expense.getClubInfo.invalidate();
    },
  });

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
      if (res?.[0]) {
        setInvoiceUrl(res[0].ufsUrl);
        setUploadError("");
      }
      setIsUploading(false);
    },
    onUploadError: (err) => {
      console.error(err);
      setUploadError(err.message ?? "Upload failed");
      setIsUploading(false);
    },
  });

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setFileName(file.name);
    await startUpload([file]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !date) return;
    await addTxn.mutateAsync({
      invoiceUrl,
      amount: parseFloat(amount),
      date: new Date(date),
      status: type,
      description,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-semibold">Add Transaction</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Date */}
          <div>
            <label className="block text-sm font-medium mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 border rounded"
              required
            />
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium mb-1">Amount</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 border rounded"
              placeholder="0.00"
              required
            />
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-medium mb-1">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              className="w-full px-3 py-2 border rounded"
            >
              <option value="withdrawal">Withdrawal</option>
              <option value="deposit">Deposit</option>
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border rounded"
              rows={3}
            />
          </div>

          {/* Invoice Upload */}
          <div>
            <label className="block text-sm font-medium mb-1">Invoice</label>
            <div className="border border-dashed rounded p-4 relative">
              {invoiceUrl ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText size={20} className="text-blue-500" />
                    <span className="truncate max-w-xs">{fileName}</span>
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
                <div className="flex flex-col items-center">
                  {isUploading ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="animate-spin text-[#14AE5C]" />
                      <span>Uploading...</span>
                    </div>
                  ) : (
                    <>
                      <Upload size={24} className="text-gray-400 mb-2" />
                      <p className="text-sm text-gray-500">
                        Click or drag to upload
                      </p>
                    </>
                  )}
                </div>
              )}
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={handleFileChange}
                disabled={isUploading}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
            {uploadError && (
              <p className="text-sm text-red-600">{uploadError}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#14AE5C] text-white rounded hover:bg-[#34A853] disabled:opacity-50"
              disabled={addTxn.status === "pending" || !date || !amount}
            >
              {addTxn.status === "pending" ? "Adding…" : "Add Transaction"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
