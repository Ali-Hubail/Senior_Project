import { useState } from "react";
import {
    View,
    Text,
    ActivityIndicator,
    TouchableOpacity,
    Modal,
} from "react-native";

interface ModalProps {
    message: string;
    modalVisible: boolean;
    setModalVisible: React.Dispatch<React.SetStateAction<boolean>>;
    onConfirm: () => void;
}

export default function CustomModal({
    message,
    modalVisible,
    setModalVisible,
    onConfirm,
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
                <View className="bg-white p-5 rounded-lg items-center shadow-lg">
                <Text className="text-lg font-bold mb-2">{message}</Text>
                {/* Adjust container to space buttons */}
                <View className="flex-row justify-between items-center mt-5 w-full">
                    <TouchableOpacity
                    onPress={() => onConfirm()}
                    className="bg-green-500 px-3 py-1 rounded-lg"
                    >
                    <Text className="text-white font-bold">
                        Confirm
                    </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                    onPress={onCancel}
                    className="bg-red-500 px-3 py-1 rounded-lg"
                    >
                    <Text className="text-white font-bold">Cancel</Text>
                    </TouchableOpacity>
                </View>
                </View>
            </View>
        </Modal>

    )
}