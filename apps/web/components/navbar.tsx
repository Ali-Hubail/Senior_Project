import AuthButtons from "@/components/auth-buttons";
import Link from "next/link";
import Image from "next/image";

export default function Navbar() {
  return (
    <nav className="flex justify-between items-center py-3 px-4 fixed top-0 left-0 right-0 z-500 bg-white shadow-sm border-b border-gray-100">
      <Link
        href="/"
        className="text-xl font-bold text-green-600 hover:text-green-700 transition-colors"
      >
        <div className="flex flex-row gap-4 items-center">
          <Image
            src="https://i2iohbztj6.ufs.sh/f/8kMNzcYyPUWbsjte3eSHIyvUeCEVk9zi03axbcurGQRFOftL"
            alt="logo"
            height={40}
            width={40}
            className="rounded-xl"
          />
          <h2 className="text-xl font-bold text-green-600 dark:text-green-400">
            KFUPM Community
          </h2>
        </div>
      </Link>
      <AuthButtons />
    </nav>
  );
}
