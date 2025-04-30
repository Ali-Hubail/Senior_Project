"use client";
import { useRouter } from "next/navigation";
import { api } from "@/trpc/client";

const ProfilePage: React.FC = () => {
  const router = useRouter();
  // const {
  //   data: profile,
  //   isPending: profileIsLoading,
  //   isError: profileError,
  //   error: error,
  // } = api.profile.getProfile.useQuery();

  // if (profileIsLoading) {
  //   return <div className="p-4 text-center pt-28">Loading profile…</div>;
  // }

  // if (profileError) {
  //   return (
  //     <div className="p-4 text-center text-red-600 pt-28">
  //       Error loading profile: {error.message}
  //     </div>
  //   );
  // }

  // const { name, major, bio, image } = data!;

  return (
    <div className="max-w-lg mx-auto p-6 bg-white rounded-xl shadow-md pt-28">
      <div className="flex flex-col items-center ">
        {/* <img
          src={"/default-avatar.png"}
          alt={`{name}'s avatar`}
          className="w-32 h-32 rounded-full object-cover"
        /> */}
        <h1 className="mt-4 text-2xl font-semibold">name</h1>
        <p className="text-gray-500">major</p>
      </div>

      <div className="mt-6">
        <h2 className="text-xl font-medium">Bio</h2>
        <p className="mt-2 text-gray-700 whitespace-pre-line">bio</p>
      </div>
    </div>
  );
};

export default ProfilePage;
