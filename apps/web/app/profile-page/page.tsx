"use client";
import { useRouter } from "next/navigation";
import { api } from "@/trpc/client";
import React, { useEffect, useState } from "react";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { useToast } from "@repo/ui/hooks/use-toast";
import Sidebar from "@/components/sidebar";

const ProfilePage = () => {
  const {
    data: profile,
    isPending: profileIsLoading,
    isError: profileError,
    error: profileErrorMessage,
  } = api.profile.getProfile.useQuery();

  const {
    data: majors,
    isPending: majorsIsLoading,
    isError: majorsError,
    error: majorsErrorMessage,
  } = api.profile.getMajors.useQuery();

  const { toast } = useToast();
  const {
    mutate: updateProfile,
    isPending: isSaving,
    isError: saveError,
    isSuccess: saveSuccess,
  } = api.profile.updateProfile.useMutation({
    onSuccess: () => {
      toast({ title: "Profile updated!", variant: "default" });
    },
    onError: (err) => {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const [editMajor, setEditMajor] = useState<string>(profile?.major || "");
  const [editBio, setEditBio] = useState<string>(profile?.bio ?? "");
  const [editName, setEditName] = useState<string>(profile?.name || "");

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>(
    profile?.image ||
      "https://github.com/test-images/png/blob/main/202105/ia-forrest.png?raw=true",
  );

  useEffect(() => {
    if (profile?.image) {
      setAvatarPreview(profile.image);
    }
  }, [profile?.image]);

  useEffect(() => {
    if (profile) {
      setEditName(profile.name);
      setEditMajor(profile.major);
      setEditBio(profile.bio ?? "");
    }
  }, [profile]);

  const handleSave = () => {
    updateProfile({
      name: editName!,
      bio: editBio,
      image: avatarFile?.toString() || "",
      major: majors?.find((m: any) => m.name === editMajor)?.id ?? undefined,
    });
  };

  const hasChanges =
    editName !== profile?.name ||
    editMajor !== profile?.major ||
    editBio !== (profile?.bio ?? "") ||
    avatarFile !== null;

  if (profileIsLoading || majorsIsLoading) {
    return <div className="p-4 text-center pt-28">Loading profile…</div>;
  }

  if (profileError || majorsError) {
    return (
      <div className="p-4 text-center text-red-600 pt-28">
        Error loading profile:{" "}
        {profileErrorMessage?.message || majorsErrorMessage?.message}
      </div>
    );
  }

  const { name, major, bio, image } = profile!;

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-64">
        <div className="max-w-lg mx-auto p-6 bg-white rounded-xl pt-28">
          <h1 className="text-3xl font-bold text-center">My Profile</h1>
          <div className="flex flex-col items-center ">
            <img
              src={avatarPreview}
              alt={`${name}'s avatar`}
              className="w-32 h-32 rounded-full object-cover"
            />
            <Button className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-16 mt-4">
              <label className="cursor-pointer flex items-center justify-center w-full">
                Upload Avatar
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setAvatarFile(file);
                      setAvatarPreview(URL.createObjectURL(file));
                    }
                  }}
                  className="hidden"
                />
              </label>
            </Button>
            <div className="mt-4 w-full max-w-xs">
              <Label
                htmlFor="profile-name"
                className="block text-center text-gray-700 mb-1"
              >
                Name
              </Label>
              <Input
                id="profile-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="text-center"
              />
            </div>
            <select
              className="mt-2 border rounded-md p-2 w-full"
              value={editMajor}
              onChange={(e) => setEditMajor(e.target.value)}
            >
              {majors.map((m: any) => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-6">
            <h2 className="text-xl font-medium">Bio</h2>
            <textarea
              className="mt-2 border rounded-md p-2 w-full"
              rows={4}
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
            />
          </div>

          <div className="flex justify-center mt-6">
            <Button
              onClick={handleSave}
              disabled={isSaving || !hasChanges}
              variant="default"
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-16"
            >
              {isSaving ? (
                <span className="flex items-center">
                  <svg
                    className="animate-spin -ml-1 mr-2 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Saving Changes...
                </span>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
