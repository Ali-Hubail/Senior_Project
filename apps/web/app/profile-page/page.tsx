"use client";
import { api } from "@/trpc/client";
import { useEffect, useState } from "react";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { useToast } from "@repo/ui/hooks/use-toast";
import Sidebar from "@/components/sidebar";
import { Textarea } from "@repo/ui/components/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";
import { Card, CardContent } from "@repo/ui/components/card";
import { Loader2 } from "lucide-react";
import { UploadAvatar } from "@/components/upload-avatar";
import { authClient } from "@/lib/auth-client";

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
      toast({ title: "Profile updated successfully!", variant: "default" });
    },
    onError: (err) => {
      toast({
        title: "Error updating profile",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const { mutate: updateImage, isPending: isUpdating } =
    api.profile.updateImage.useMutation({
      onSuccess: () => {
        toast({ title: "Image updated successfully!", variant: "default" });
      },
      onError: (err) => {
        toast({
          title: "Error updating profile image",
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
      major: majors?.find((m: any) => m.name === editMajor)?.id ?? undefined,
    });
  };

  const hasChanges =
    editName !== profile?.name ||
    editMajor !== profile?.major ||
    editBio !== (profile?.bio ?? "") ||
    avatarFile !== null;

  if (profileIsLoading || majorsIsLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
          <p className="text-lg font-medium text-gray-700">
            Loading profile...
          </p>
        </div>
      </div>
    );
  }

  if (profileError || majorsError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="max-w-md rounded-lg bg-white p-8 shadow-lg">
          <h2 className="mb-4 text-xl font-bold text-red-600">
            Error loading profile
          </h2>
          <p className="text-gray-700">
            {profileErrorMessage?.message || majorsErrorMessage?.message}
          </p>
        </div>
      </div>
    );
  }

  const { name, major, bio, image } = profile!;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 p-6 pl-64">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-8 text-3xl font-bold text-gray-800">My Profile</h1>

          <Card className="overflow-hidden bg-white shadow-md">
            <div className="relative h-40 bg-gradient-to-r from-emerald-400 to-teal-500">
              <div className="absolute -bottom-16 left-8">
                <UploadAvatar
                  currentImage={avatarPreview}
                  onUploadComplete={async (url) => {
                    updateImage({ image: url });
                  }}
                />
              </div>
            </div>

            <CardContent className="mt-20 space-y-6 p-8">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label
                    htmlFor="profile-name"
                    className="text-sm font-medium text-gray-700"
                  >
                    Full Name
                  </Label>
                  <Input
                    id="profile-name"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="border-gray-200"
                    placeholder="Your name"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="profile-major"
                    className="text-sm font-medium text-gray-700"
                  >
                    Major
                  </Label>
                  <Select value={editMajor} onValueChange={setEditMajor}>
                    <SelectTrigger
                      id="profile-major"
                      className="border-gray-200"
                    >
                      <SelectValue placeholder="Select your major" />
                    </SelectTrigger>
                    <SelectContent>
                      {majors.map((m: any) => (
                        <SelectItem key={m.id} value={m.name}>
                          {m.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="profile-bio"
                  className="text-sm font-medium text-gray-700"
                >
                  Bio
                </Label>
                <Textarea
                  id="profile-bio"
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="min-h-[120px] resize-none border-gray-200"
                  placeholder="Tell us about yourself..."
                />
              </div>

              <div className="flex justify-end pt-4">
                <Button
                  onClick={handleSave}
                  disabled={isSaving || !hasChanges}
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 px-8 text-white transition-all hover:from-emerald-600 hover:to-teal-600 disabled:opacity-50"
                >
                  {isSaving ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving Changes...
                    </span>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
