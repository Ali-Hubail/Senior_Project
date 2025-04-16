import AuthButtons from "@/components/auth-buttons";
import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="flex justify-between items-center py-3 px-4 fixed top-0 left-0 right-0 z-500 bg-white shadow-sm border-b border-gray-100">
      <Link
        href="/"
        className="text-xl font-bold text-green-600 hover:text-green-700 transition-colors"
      >
        KFUPM Community Admin
      </Link>
      <AuthButtons />
    </nav>
  );
}
