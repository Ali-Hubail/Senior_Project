import { TouchableOpacity, Text, View } from "react-native";

interface ActionButtonProps {
    onPress: () => void;
    userStatus: string;
    full?: boolean;
}

export default function ActionButton({ onPress, userStatus, full }: ActionButtonProps) {

    if (userStatus === "owner") {
        return (
            <View className="flex items-center justify-center ml-6 mr-6 mt-2 mb-2">
                <TouchableOpacity
                    className="bg-slate-500 w-full py-3 rounded-full flex items-center"
                    onPress={onPress}
                >
                    <Text className="text-white font-bold text-lg">Modify Idea</Text>
                </TouchableOpacity>
            </View>
        )
    }
    else if (userStatus === "member") {
        return (
            <View className="flex items-center justify-center ml-6 mr-6 mt-2 mb-2">
                <TouchableOpacity
                    className="bg-[#B71C1C] w-full py-3 rounded-full flex items-center"
                    onPress={onPress}
                >
                    <Text className="text-white font-bold text-lg">Leave Team</Text>
                </TouchableOpacity>
            </View>
        )   
    }
    else {
        return (

            <View className="flex items-center justify-center ml-6 mr-6 mt-2 mb-2">
                {!full! && (
                    <TouchableOpacity
                        className="bg-green-500 w-full py-3 rounded-full flex items-center"
                        onPress={onPress}
                    >
                        <Text className="text-white font-bold text-lg">Request to Join</Text>
                    </TouchableOpacity>
                )}
                {full! && (
                    <TouchableOpacity
                        className="bg-[#B71C1C] w-full py-3 rounded-full flex items-center"
                        disabled
                        onPress={onPress}
                    >
                        <Text className="text-white font-bold text-lg">Full</Text>
                    </TouchableOpacity>
                )}  
            </View>
        )
    }
}