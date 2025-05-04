import ExpenseTracker from "@/components/expense-tracker";
import Sidebar from "@/components/sidebar";

export default function ExpensesPage() {
  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-80">
        <div className="container mx-auto py-24 px-4">
          <h1 className="text-3xl font-bold mb-6 text-[#14AE5C]">
            Expense Tracker
          </h1>
          <ExpenseTracker />
        </div>
      </div>
    </div>
  );
}
