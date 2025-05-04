import React, { useState } from "react";
import { FileText, ExternalLink, Trash2, Edit2 } from "lucide-react";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@repo/ui/components/dialog";
import { api } from "@/trpc/client";
import Tx from "@/types/transactions";

const TransactionCell = ({ transaction }: { transaction: Tx }) => {
  const utils = api.useUtils();
  const deleteTxn = api.expense.deleteTransaction.useMutation({
    onSuccess: () => {
      utils.expense.getTransactions.invalidate();
      utils.expense.getClubInfo.invalidate();
    },
  });
  const editTxn = api.expense.editTransaction.useMutation({
    onSuccess: () => {
      utils.expense.getTransactions.invalidate();
      utils.expense.getClubInfo.invalidate();
    },
  });

  const handleDelete = async (id: string) => {
    await deleteTxn.mutateAsync({ id });
  };

  const [amount, setAmount] = useState(transaction.amount.toString());
  const [type, setType] = useState<"deposit" | "withdrawal">(
    transaction.status,
  );
  const [description, setDescription] = useState(transaction.description);

  const handleEdit = async (
    data: Partial<typeof transaction> & { id: string },
  ) => {
    await editTxn.mutateAsync({
      id: data.id,
      amount: data.amount!,
      status: data.status!,
      description: data.description!,
    });
  };
  return (
    <>
      <Dialog>
        <DialogTrigger>
          <Edit2 size={16} />
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you absolutely sure?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete your
              account and remove your data from our servers.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              e.stopPropagation();
              void (await handleEdit({
                id: transaction.id,
                amount: parseFloat(amount),
                status: type,
                description,
              }));
            }}
            className="p-4 space-y-4"
          >
            {/* Date */}
            <div>
              <label className="block text-sm font-medium mb-1">Date</label>
              <input
                type="date"
                value={transaction.date}
                disabled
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
                value={transaction.amount}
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
                value={transaction.description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border rounded"
                rows={3}
              />
            </div>
            {/* Actions */}
            <div className="flex justify-end gap-3 mt-4">
              <button
                type="submit"
                className="px-4 py-2 bg-[#14AE5C] text-white rounded hover:bg-[#34A853] disabled:opacity-50"
                disabled={editTxn.isPending}
              >
                {editTxn.isPending ? "Editing" : "Edit Transaction"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <button onClick={() => handleDelete(transaction.id)} title="Delete">
        <Trash2 size={16} />
      </button>
    </>
  );
};

export default TransactionCell;
