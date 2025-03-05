import { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Modal, Image } from "react-native";
import { api } from "../../../../../../lib/trpc-client";
import { authClient } from "@/lib/auth-client";
import { router } from "expo-router";
import CustomToast from "../components/custom-toast";

export default function PostIdea() {
    const utils = api.useUtils();
    const { data: session } = authClient.useSession();
    const userId = session?.user?.id;

    // State for form fields
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState<string | null>(null);

    // State for toast message
    const [toastVisible, setToastVisible] = useState(false);
    const [toastMessage, setToastMessage] = useState("");

    // Fetch idea data for modification
    const {
        data: apiData_owner,
        isPending: isLoading_owner,
        isError: isError_owner,
    } = api.capstone.getOwnerIdea.useQuery(userId!.toString());

    // Check if modifying an existing idea
    const modify = apiData_owner !== undefined;

    // Prefill form fields when editing an existing idea
    useEffect(() => {
        if (apiData_owner) {
            setTitle(apiData_owner.title);
            setDescription(apiData_owner.description);
        }
    }, [apiData_owner]);

    // Mutation to submit the idea
    const { mutate: postIdea, isPending: isLoading_postIdea } = api.capstone.postIdea.useMutation({
        onSuccess: (response) => {
            if (response.status === "success") {
                setToastMessage("✅ Idea created successfully!");
                setToastVisible(true);
                setTimeout(() => {
                    setToastVisible(false);
                    router.push("../");
                    utils.capstone.getAllIdeas.invalidate();
                    utils.capstone.getUserStatus.invalidate();
                }, 1500);
                setTitle(""); 
                setDescription("");
            }
            else{
                setToastMessage("❌ Error: Idea not created.");
                setToastVisible(true);
                setTimeout(() => setToastVisible(false), 1500);
            }
        },
        onError: (error) => {
            setToastMessage(`❌ Error: ${error.message}`);
            setToastVisible(true);
            setTimeout(() => setToastVisible(false), 1500);
        }
    });

    // Mutation to modify an existing idea
    const { mutate: modifyIdea, isPending: isLoading_modifyIdea } = api.capstone.modifyIdea.useMutation({
        onSuccess: () => {
            setToastMessage("✅ Idea modified successfully!");
            setToastVisible(true);
            setTimeout(() => {
                setToastVisible(false);
                router.push("../");
                utils.capstone.getAllIdeas.invalidate();
                utils.capstone.getUserStatus.invalidate();
                utils.capstone.getIdeaById.invalidate();
            }, 1500);
        },
        onError: (error) => {
            setToastMessage(`❌ Error: ${error.message}`);
            setToastVisible(true);
            setTimeout(() => setToastVisible(false), 1500);
        }
    });

    // Handle form submission for a new idea
    const handleSubmit = () => {
        if (!title.trim() || !description.trim()) {
            setToastMessage("⚠️ Title and description cannot be empty.");
            setToastVisible(true);
            setTimeout(() => setToastVisible(false), 3000);
            return;
        }

        if (!userId) {
            setToastMessage("⚠️ User not authenticated.");
            setToastVisible(true);
            setTimeout(() => setToastVisible(false), 3000);
            return;
        }

        postIdea({
            idea: {
                title,
                description,
                creatorId: userId
            }
        });
    };

    // Handle modifying an existing idea
    const handleModify = () => {
        if (!title.trim() || !description.trim()) {
            setToastMessage("⚠️ Title and description cannot be empty.");
            setToastVisible(true);
            setTimeout(() => setToastVisible(false), 3000);
            return;
        }

        if (!userId) {
            setToastMessage("⚠️ User not authenticated.");
            setToastVisible(true);
            setTimeout(() => setToastVisible(false), 3000);
            return;
        }

        modifyIdea({
            description,
            title,
            ideaId: apiData_owner!.id
        });
    };

    return (
        <View className="flex-1 p-6 bg-white">
            <Text className="text-2xl font-bold mb-4 text-center">
                {!modify ? "Post a New Idea" : "Modify Idea"} 
            </Text>

            {/* Title Input */}
            <Text className="text-lg font-semibold mb-1">Title</Text>
            <TextInput
                className="border border-gray-300 p-3 rounded-lg mb-4"
                placeholder="Enter idea title"
                value={title}
                onChangeText={setTitle}
            />

            {/* Description Input */}
            <Text className="text-lg font-semibold mb-1">Description</Text>
            <TextInput
                className="border border-gray-300 p-3 rounded-lg mb-4 h-60"
                placeholder="Enter idea description"
                multiline
                value={description}
                onChangeText={setDescription}
            />

            {/* Submit Button */}
            {!modify ? (
                <TouchableOpacity
                    className="bg-green-500 py-3 rounded-lg flex items-center"
                    onPress={handleSubmit}
                    disabled={isLoading_postIdea}
                >
                    {isLoading_postIdea ? (
                        <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                        <Text className="text-white font-bold text-lg">Submit Idea</Text>
                    )}
                </TouchableOpacity>
            ) : (
                <TouchableOpacity
                    className="bg-green-500 py-3 rounded-lg flex items-center"
                    onPress={handleModify}
                    disabled={isLoading_modifyIdea}
                >
                    {isLoading_modifyIdea ? (
                        <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                        <Text className="text-white font-bold text-lg">Save Changes</Text>
                    )}
                </TouchableOpacity>
            )}

            {/* Success/Error Modal */}
            <CustomToast
                visible={toastVisible}
                message={toastMessage}
                duration={1500}
                onHide={() => setToastVisible(false)}
            />
        </View>
    );
}
