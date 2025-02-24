import { View, Image, Text } from "react-native";


interface Project {
    id: string;
    title: string;
    description: string;
}

export default function ProjectDetails({project}: {project: Project}) { 
    
    return (
        <View className="rounded-lg ml-6 mr-6">
            <Image
                source={require("@/assets/images/valorant_promo.png")}
                className="w-full h-fill rounded-lg mb-3"
            />
            <Text className="text-lg font-bold mb-2">{project.title}</Text>
            <Text className="text-sm text-gray-600 mb-2 leading-tight">
                {project.description}
            </Text>
        </View>
    )
}