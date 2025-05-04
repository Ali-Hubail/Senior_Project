// File: src/app/(dashboard)/page.tsx
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { api } from "@/trpc/client";
import StatsOverview from "../components/StatsOverview";
import FilterBar from "../components/FilterBar";
import TransactionsTable from "../components/TransactionsTable";
import AddTransactionDialog from "../components/add-transaction-dialog";

export default function DashboardPage() {
  const {
    data: txnsRaw = [],
    isLoading: loadingTxns,
    refetch,
  } = api.expense.getTransactions.useQuery();

  const addTxn = api.expense.addTransaction.useMutation({
    onSuccess: () => refetch(),
  });

  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  // Map raw API data to table-friendly Tx type
  const tableTxns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return txnsRaw
      .map((t) => ({
        id: t.id,
        name: t.name,
        date: t.date.toISOString(),
        amount: parseFloat(t.amount),
        status: t.status,
        description: t.description,
        invoiceUrl: t.invoiceUrl ?? "",
      }))
      .filter(
        (t) =>
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q),
      );
  }, [txnsRaw, search]);

  const handleAdd = async (input: Omit<(typeof tableTxns)[0], "id">) => {
    await addTxn.mutateAsync({
      invoiceUrl: input.invoiceUrl,
      amount: input.amount,
      date: new Date(input.date),
      status: input.status,
      description: input.description,
    });
    setDialogOpen(false);
  };

  return (
    <main className="p-8 space-y-8">
      <StatsOverview />

      <FilterBar
        search={search}
        onSearch={setSearch}
        onAdd={() => setDialogOpen(true)}
      />

      <TransactionsTable transactions={tableTxns} isLoading={loadingTxns} />

      <AddTransactionDialog
        isOpen={dialogOpen}
        onClose={() => setDialogOpen(false)}
      />
    </main>
  );
}
