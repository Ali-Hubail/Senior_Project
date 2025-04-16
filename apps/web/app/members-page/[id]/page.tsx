"use client";
import React, { useEffect, useState } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { api } from "../../../trpc/client";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { useToast } from "@repo/ui/hooks/use-toast";

export default function AddOrEditMemberPage() {
    const { toast } = useToast();
    const router = useRouter();
    const params = useParams();
    const searchParams = useSearchParams();
    const { id } = params; // "new" indicates add mode; otherwise, edit mode
    const clubID = searchParams.get("clubId");

    const isEditing = id !== "new";

    // Local state for form fields
    const [formData, setFormData] = useState({
        name: "",
        phoneNumber: "",
        email: "",
        position: "",
    });

    const { data: positionsData, isLoading: positionsLoading } = api.clubs.getClubPositions.useQuery();

    // In edit mode, fetch member details using clubId and userId (id)
    const {
        data: memberDetails,
        isLoading: detailsLoading,
    } = api.clubs.getMemberDetails.useQuery(
        { 
            userId: id?.toString() ?? "", 
            clubId: clubID || "" 
        },
        { enabled: isEditing && !!clubID && id !== "new" }
    );

    // tRPC mutations: one for joining a club and one for updating the member's position.
    const {
        mutate: joinClubMutation,
        isPending: isJoining,
        isError: joinError,
        isSuccess: joinSuccess,
    } = api.clubs.joinClub.useMutation({});

    const {
        mutate: modifyMemberPositionMutation,
        isPending: isUpdating,
        isError: updateError,
        isSuccess: updateSuccess,
    } = api.clubs.modifyMemberPosition.useMutation({
        onSuccess: () => {
            toast({
                title: "Success!",
                description: `You've successfully updated ${formData.name}'s position to ${formData.position}.`,
                variant: "default",
            });
            setTimeout(() => {
                router.push(`/members-page/new`);
                router.refresh();
            }, 4000);
        },
        onError: (err) => {
            toast({
                title: "Error",
                description: err.message,
                variant: "destructive",
            });
        },
    });
    
    // In edit mode, update the form values from the fetched member details.
    useEffect(() => {
        if (isEditing && memberDetails && memberDetails.length > 0) {
        const member = memberDetails[0];
        console.log("Member details: ", member);
        setFormData({
            name: member.name,
            phoneNumber: "+966 54 895 5257", // Phone number is not returned by getMemberDetails; adjust if available
            email: member.email,
            position: member.position,
        });
        }
    }, [isEditing, memberDetails]);

    const isFormIncomplete = formData.name.trim() === "" || formData.phoneNumber.trim() === "" || formData.email.trim() === "" || formData.position.trim() === "";

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!clubID) {
        alert("Club ID is required.");
        return;
        }
        if (isEditing) {
        // For editing, update the position via modifyMemberPosition.
            modifyMemberPositionMutation({
                clubId: clubID,
                userId: id!.toString(),
                role: formData.position,
            });
        } else {
        // In add mode, submit a join request.
            joinClubMutation({
                clubID: clubID,
            });

        }
    };

    return (
        <div className="mx-auto w-full max-w-8xl p-8">
        <h2 className="text-2xl font-semibold mb-4 text-center mt-12">
            {isEditing ? "Edit Member" : "Join Club"}
        </h2>

        <form
            onSubmit={handleSubmit}
            className="bg-white shadow-sm rounded-lg p-8 w-full max-w-7xl mx-auto"
        >
            {/* Centered Photo Upload */}
            <div className="flex flex-col items-center mb-6">
            <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                {/* Placeholder for user photo */}
                <span className="text-gray-400 text-sm">No Image</span>
            </div>

            <Label
                htmlFor="photoUpload"
                className="cursor-pointer text-blue-600 hover:underline"
            >
                Upload Photo
            </Label>
            <Input
                id="photoUpload"
                type="file"
                accept="image/*"
                className="hidden"
            />
            </div>

            {/* Two-column layout for form fields */}
            <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
                <Label htmlFor="name" className="mb-1 block">
                Name
                </Label>
                <Input
                id="name"
                type="text"
                placeholder="Enter full name"
                value={formData.name}
                onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                disabled={isEditing} // In edit mode, disable updating name.
                className="w-full"
                />
            </div>

            <div>
                <Label htmlFor="phoneNumber" className="mb-1 block">
                Phone Number
                </Label>
                <Input
                id="phoneNumber"
                type="text"
                placeholder="Enter phone number"
                value={formData.phoneNumber}
                onChange={(e) =>
                    setFormData((prev) => ({
                    ...prev,
                    phoneNumber: e.target.value,
                    }))
                }
                disabled={isEditing} // In edit mode, disable updating phone number.
                className="w-full"
                />
            </div>

            <div>
                <Label htmlFor="email" className="mb-1 block">
                Email
                </Label>
                <Input
                id="email"
                type="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={(e) =>
                    setFormData((prev) => ({ ...prev, email: e.target.value }))
                }
                disabled={isEditing} // In edit mode, disable updating email.
                className="w-full"
                />
            </div>

            <div>
                <Label htmlFor="position" className="mb-1 block">
                    Position
                </Label>
                {positionsLoading ? (
                    <p>Loading positions...</p>
                ) : (
                    <select
                        id="position"
                        value={formData.position}
                        onChange={(e) =>
                            setFormData((prev) => ({ ...prev, position: e.target.value }))
                        }
                        className="w-full p-2 border rounded"
                    >
                        <option value="">Select Position</option>
                        {positionsData?.map((pos) => (
                            <option key={pos.position} value={pos.position}>
                                {pos.position}
                            </option>
                        ))}
                    </select>
                )}
            </div>
            </div>

            {/* Submit button */}
            <div className="flex justify-center">
            <Button
                type="submit"
                disabled={(isEditing ? isUpdating : isJoining) || isFormIncomplete}
                variant="default"
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-medium text-lg py-7 rounded-xl transition-all shadow-md hover:shadow-lg active:shadow-sm active:translate-y-0.5 transform"
            >
                {(isEditing ? isUpdating : isJoining) ? (
                <span className="flex items-center justify-center">
                    <svg
                    className="animate-spin -ml-1 mr-3 h-6 w-6 text-white"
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
                    ></circle>
                    <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                    </svg>
                    {isEditing ? "Saving Changes..." : "Submitting Request..."}
                </span>
                ) : (
                <span className="flex items-center justify-center">
                    {isEditing ? "Save Changes" : "Submit Request"}
                </span>
                )}
            </Button>
            </div>
        </form>
        </div>
    );
}