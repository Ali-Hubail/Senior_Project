import { useState } from "react";
import {
    View,
    Text,
    ActivityIndicator,
    TouchableOpacity,
    Modal,
} from "react-native";

interface ModalProps {
    children?: React.ReactNode;
    loading: boolean;
    message?: string;
    modalVisible: boolean;
    setModalVisible: React.Dispatch<React.SetStateAction<boolean>>;
    onConfirm: () => void;
    confirmMessage?: string;    
}

export default function CustomModal({
    children,
    loading,
    message,
    modalVisible,
    setModalVisible,
    onConfirm,
    confirmMessage,
    }: ModalProps) {
    // const utils = api.useUtils();
    // utils.capstone.getAllIdeas.refetch(); // Refresh the ideas list
    // utils.capstone.getUserStatus.refetch(); // Refresh the user status

    const [modalMessage, setModalMessage] = useState("");
    

    const onCancel = () => {
        setModalVisible(false);
    }

    return (
        <Modal visible={modalVisible} transparent animationType="fade">
            <View className="flex-1 justify-center items-center bg-black/50">
                <View className="bg-white p-5 rounded-lg items-center shadow-lg w-12/12">
                    {message && (
                        <Text className="text-lg font-bold mb-0">{message}</Text>
                    )}
                    {children}
                    {/* Adjust container to space buttons */}
                    <View className="flex-row justify-center items-center mt-5 gap-4">
                        <TouchableOpacity
                            onPress={onConfirm}
                            className="bg-green-500 px-4 py-2 rounded-lg"
                        >
                            <Text className="text-white font-bold">
                                {loading ? <ActivityIndicator /> : 
                                confirmMessage ? confirmMessage : "Confirm"}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={onCancel}
                            className="bg-red-500 px-4 py-2 rounded-lg"
                        >
                            <Text className="text-white font-bold">Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    )
}