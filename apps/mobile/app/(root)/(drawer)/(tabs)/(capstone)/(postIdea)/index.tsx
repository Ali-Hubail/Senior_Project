import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Modal, Image } from "react-native";
import { api } from "../../../../../../lib/trpc-client";
import { authClient } from "@/lib/auth-client";
import { router } from "expo-router";

export default function PostIdea() {
    const utils = api.useUtils();
    const { data: session } = authClient.useSession();
    const userId = session?.user?.id;

    // State for form fields
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState<string | null>(null);
    
    // State for modal
    const [modalVisible, setModalVisible] = useState(false);
    const [modalMessage, setModalMessage] = useState("");

    // Mutation to submit the idea
    const {
        mutate: postIdea,
        isPending: isLoading_postIdea
    } = api.capstone.postIdea.useMutation({
        onSuccess: (response) => {
            utils.capstone.getAllIdeas.refetch(); // Refresh the ideas list
            utils.capstone.getUserStatus.refetch(); // Refresh the user status
            setModalMessage("✅ Idea created successfully!");
            setModalVisible(true);
            setTimeout(() => {
                setModalVisible(false);
                router.push("../");
            }, 3000);
            setTitle("");  // Reset form
            setDescription("");
        },
        onError: (error) => {
            setModalMessage(`❌ Error: ${error.message}`);
            setModalVisible(true);
            setTimeout(() => setModalVisible(false), 3000);
        }
    });

    // Function to handle form submission
    const handleSubmit = () => {
        if (!title.trim() || !description.trim()) {
            setModalMessage("⚠️ Title and description cannot be empty.");
            setModalVisible(true);
            setTimeout(() => setModalVisible(false), 3000);
            return;
        }
        
        if (!userId) {
            setModalMessage("⚠️ User not authenticated.");
            setModalVisible(true);
            setTimeout(() => setModalVisible(false), 3000);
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

    // Function to Pick an Image
    const pickImage = async () => {
        // let result = await ImagePicker.launchImageLibraryAsync({
        //     mediaTypes: ImagePicker.MediaTypeOptions.Images,
        //     allowsEditing: true,
        //     quality: 1,
        // });

        // if (!result.canceled) {
        //     setImage(result.assets[0].uri); // Set selected image URI
        // }
    };

    return (
        <View className="flex-1 p-6 bg-white">
            <Text className="text-2xl font-bold mb-4 text-center">Post a New Idea</Text>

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
                className="border border-gray-300 p-3 rounded-lg mb-4 h-32"
                placeholder="Enter idea description"
                multiline
                value={description}
                onChangeText={setDescription}
            />

            {/* Image Upload Button */}
            <TouchableOpacity
                className="bg-blue-500 py-3 rounded-lg flex items-center mb-4"
                onPress={pickImage}
            >
                <Text className="text-white font-bold text-lg">Upload Image</Text>
            </TouchableOpacity>

            {/* Show Selected Image Preview */}
            {image && (
                <Image
                    source={{ uri: image }}
                    className="w-full h-40 rounded-lg mb-4"
                />
            )}

            {/* Submit Button */}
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

            {/* Success/Error Modal */}
            <Modal visible={modalVisible} transparent animationType="fade">
                <View className="flex-1 justify-center items-center bg-black/50">
                    <View className="bg-white p-5 rounded-lg items-center shadow-lg">
                        <Text className="text-lg font-bold">{modalMessage}</Text>
                    </View>
                </View>
            </Modal>
        </View>
    );
}
