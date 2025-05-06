// src/server/api/routers/expensesRouter.ts

import { createTRPCRouter, protectedProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { and, asc, eq, isNull, sql } from "drizzle-orm";
import { clubMembers, clubs, transactions } from "@repo/db/schema";
import { PgColumn } from "drizzle-orm/pg-core";

// Helper to fetch the current user's clubId or throw
async function getUserClubId(ctx: {
  session: { user: { id: string } };
  db: any;
}): Promise<string> {
  const rec = await ctx.db
    .select({ clubId: clubMembers.clubId })
    .from(clubMembers)
    .where(eq(clubMembers.userId, ctx.session.user.id))
    .then((r: any[]) => r[0]);

  if (!rec) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "User does not belong to any club.",
    });
  }
  return rec.clubId;
}

export const expensesRouter = createTRPCRouter({
  // 1) Get all non-deleted transactions for the user's club
  getTransactions: protectedProcedure.query(async ({ ctx }) => {
    const clubId = await getUserClubId(ctx);

    return ctx.db
      .select()
      .from(transactions)
      .where(
        and(eq(transactions.clubId, clubId), isNull(transactions.deletedAt)),
      )
      .orderBy(asc(transactions.date));
  }),

  getMonthlyExpense: protectedProcedure.query(async ({ ctx }) => {
    const clubId = await getUserClubId(ctx);
    const dateSql = sql`TO_CHAR(${transactions.date}, 'YYYY-MM-DD')`;

    const monthlyData = await ctx.db
      .select({
        // call date_trunc('month', date) via raw SQL
        month: dateSql.mapWith(String),
        totalTransaction: transactions.amount,
      })
      .from(transactions)
      .where(
        and(
          eq(transactions.clubId, clubId),
          isNull(transactions.deletedAt),
          eq(transactions.status, "deposit"),
        ),
      )
      .orderBy(asc(transactions.date));
    // .groupBy(dateSql);
    console.log(monthlyData);

    return monthlyData;
  }),

  getMonthlyWithdrawal: protectedProcedure.query(async ({ ctx }) => {
    const clubId = await getUserClubId(ctx);
    const dateSql = sql`TO_CHAR(${transactions.date}, 'YYYY-MM-DD')`;

    const monthlyData = await ctx.db
      .select({
        // call date_trunc('month', date) via raw SQL
        month: dateSql.mapWith(String),
        totalTransaction: transactions.amount,
      })
      .from(transactions)
      .where(
        and(
          eq(transactions.clubId, clubId),
          isNull(transactions.deletedAt),
          eq(transactions.status, "withdrawal"),
        ),
      )
      .orderBy(asc(transactions.date));
    // .groupBy(dateSql);
    console.log(monthlyData);

    return monthlyData;
  }),

  // 2) Add a transaction & update club balance
  addTransaction: protectedProcedure
    .input(
      z.object({
        invoiceUrl: z.string().url().or(z.literal("")),
        amount: z.number().positive(),
        date: z.date(),
        status: z.enum(["deposit", "withdrawal"]),
        description: z.string().min(1),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const clubId = await getUserClubId(ctx);

      return await ctx.db.transaction(async (tx) => {
        // Insert new transaction
        // insert transaction
        const [txn] = await tx
          .insert(transactions)
          .values({
            name: ctx.session.user.name,
            invoiceUrl: input.invoiceUrl,
            amount: sql`${input.amount}::numeric`, // Use SQL literal with explicit cast
            date: input.date,
            status: input.status,
            description: input.description,
            deletedAt: null,
            updatedAt: sql`now()`,
            clubId,
          })
          .returning();

        // Adjust club balance
        const delta = input.status === "deposit" ? input.amount : -input.amount;
        await tx
          .update(clubs)
          .set({ balance: sql`${clubs.balance} + ${delta}` })
          .where(eq(clubs.id, clubId));

        return txn;
      });
    }),

  // 3) Edit a transaction (and optionally adjust club balance)
  // 3) Edit a transaction (and adjust balance if amount/status changed)
  editTransaction: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        invoiceUrl: z.string().url().optional(),
        amount: z.number().positive().optional(),
        date: z.date().optional(),
        status: z.enum(["deposit", "withdrawal"]).optional(),
        description: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const clubId = await getUserClubId(ctx);
      return await ctx.db.transaction(async (tx) => {
        // Fetch existing record
        const existing = await tx
          .select({
            amount: transactions.amount,
            status: transactions.status,
            clubId: transactions.clubId,
          })
          .from(transactions)
          .where(eq(transactions.id, input.id))
          .then((r) => r[0]);

        if (!existing) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Transaction not found",
          });
        }
        if (existing.clubId !== clubId) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Cannot edit other club's transaction",
          });
        }

        // Calculate how the balance should change
        const oldAmt = parseFloat(existing.amount as unknown as string);
        const oldSigned = existing.status === "deposit" ? oldAmt : -oldAmt;
        const newAmt = input.amount ?? oldAmt;
        const newSigned = ((): number => {
          const status = input.status ?? existing.status;
          return status === "deposit" ? newAmt : -newAmt;
        })();
        const balanceDelta = newSigned - oldSigned;

        // Build update object
        const updateObj: Record<string, unknown> = { updatedAt: sql`now()` };
        if (input.invoiceUrl) updateObj.invoiceUrl = input.invoiceUrl;
        if (input.date) updateObj.date = input.date;
        if (input.status) updateObj.status = input.status;
        if (input.description) updateObj.description = input.description;
        if (input.amount !== undefined) updateObj.amount = input.amount;

        // Perform update
        const [updated] = await tx
          .update(transactions)
          .set(updateObj)
          .where(eq(transactions.id, input.id))
          .returning();

        // Adjust club balance
        if (balanceDelta !== 0) {
          await tx
            .update(clubs)
            .set({ balance: sql`${clubs.balance} + ${balanceDelta}` })
            .where(eq(clubs.id, clubId));
        }

        return updated;
      });
    }),
  // 4. Perform update with proper security checks

  // 4) Soft-delete a transaction (and reverse its effect on balance)
  deleteTransaction: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const clubId = await getUserClubId(ctx);

      return await ctx.db.transaction(async (tx) => {
        // Fetch and validate
        const existing = await tx
          .select({
            amount: transactions.amount,
            status: transactions.status,
          })
          .from(transactions)
          .where(eq(transactions.id, input.id))
          .then((r) => r[0]);

        if (!existing) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Transaction not found",
          });
        }

        // Soft-delete
        const [deleted] = await tx
          .update(transactions)
          .set({ deletedAt: sql`now()` })
          .where(eq(transactions.id, input.id))
          .returning();

        // Reverse its balance impact
        const signed =
          existing.status === "deposit" ? existing.amount : -existing.amount;
        await tx
          .update(clubs)
          .set({ balance: sql`${clubs.balance} - ${signed}` })
          .where(eq(clubs.id, clubId));

        return deleted;
      });
    }),

  // 5) Get club financial summary
  getClubInfo: protectedProcedure.query(async ({ ctx }) => {
    const clubId = await getUserClubId(ctx);

    const [{ total: totalIncome }] = await ctx.db
      .select({ total: sql<number>`COALESCE(SUM(${transactions.amount}),0)` })
      .from(transactions)
      .where(
        and(
          eq(transactions.clubId, clubId),
          eq(transactions.status, "deposit"),
          isNull(transactions.deletedAt),
        ),
      );

    const [{ total: totalWithdrawal }] = await ctx.db
      .select({ total: sql<number>`COALESCE(SUM(${transactions.amount}),0)` })
      .from(transactions)
      .where(
        and(
          eq(transactions.clubId, clubId),
          eq(transactions.status, "withdrawal"),
          isNull(transactions.deletedAt),
        ),
      );

    const club = await ctx.db
      .select({ budget: clubs.budget, balance: clubs.balance })
      .from(clubs)
      .where(eq(clubs.id, clubId))
      .then((r) => r[0]);

    return {
      totalIncome,
      totalWithdrawal,
      budget: club.budget,
      balance: club.balance,
    };
  }),
});
function sum(
  amount: PgColumn<
    {
      name: "amount";
      tableName: "transactions";
      dataType: "string";
      columnType: "PgNumeric";
      data: string;
      driverParam: string;
      notNull: true;
      hasDefault: false;
      isPrimaryKey: false;
      isAutoincrement: false;
      hasRuntimeDefault: false;
      enumValues: undefined;
      baseColumn: never;
      identity: undefined;
      generated: undefined;
    },
    {},
    {}
  >,
): any {
  throw new Error("Function not implemented.");
}
