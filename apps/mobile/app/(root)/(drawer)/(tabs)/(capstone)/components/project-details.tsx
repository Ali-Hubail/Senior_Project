import { View, Image, Text } from "react-native";

interface Project {
  id: string;
  title: string;
  description: string;
  image: string | null;
}

export default function ProjectDetails({ project }: { project: Project }) {
  return (
    <View className="rounded-lg ml-6 mr-6">
      <Image
        source={{
          uri: project.image ?? "https://placehold.co/160x160",
        }}
        className="w-full h-64 rounded-lg mr-4 mt-5"
      />
      <Text className="text-lg font-bold mb-2">{project.title}</Text>
      <Text className="text-sm text-gray-600 mb-2 leading-tight">
        {project.description}
      </Text>
    </View>
  );
}
