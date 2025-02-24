import { View, Text, Image, TouchableOpacity } from "react-native";
import { api } from "@/lib/trpc-client";

interface Request {
  id: string;
  name: string;
  major: string | null;
  email: string;
  requested_at: Date;
}
const RequestCard = ({
  request,
  ideaID,
}: {
  request: Request;
  ideaID: string;
}) => {
  const utils = api.useUtils();
  const {
    mutate: acceptMember,
    data: apiData_acceptMember,
    isPending: isLoading_acceptMember,
    isError: isError_acceptMember,
  } = api.capstone.approveRequest.useMutation({
    onSuccess: (response) => {
      if (response.status === "error") {
      } else if (response.status === "success") {
        utils.capstone.getIdeaMembers.refetch(request.id);
        utils.capstone.getMembershipRequests.refetch(request.id);
      }
    },
    onError: () => {},
  });
  const {
    mutate: rejectMember,
    data: apiData_rejectMember,
    isPending: isLoading_rejectMember,
    isError: isError_rejectMember,
  } = api.capstone.rejectRequest.useMutation({
    onSuccess: (response) => {
      if (response.status === "error") {
      } else if (response.status === "success") {
        utils.capstone.getIdeaMembers.refetch(request.id);
        utils.capstone.getMembershipRequests.refetch(request.id);
      }
    },
    onError: () => {},
  });
  function onAccept(userIid: string, ideaId: string) {
    acceptMember({ capstoneId: ideaID!, userId: request.id });
  }
  function onReject(userIid: string, ideaId: string) {
    rejectMember({ capstoneId: ideaID!, userId: request.id });
  }
  return (
    <View className="bg-white flex-row items-center p-4 pr-0 rounded-lg shadow-md m-5 mt-0">
      {/* Profile Image */}
      <Image
        source={require("@/assets/images/valorant_promo.png")}
        className="w-12 h-12 rounded-full mr-4"
      />

      {/* Student Info */}
      <View className="flex-1">
        <Text className="text-lg font-semibold">{request.name}</Text>
        <Text className="text-gray-500">{request.major}</Text>
      </View>

      {/* Action Buttons */}
      <TouchableOpacity
        className="bg-green-500 px-4 py-2 rounded-lg mr-2"
        onPress={() => onAccept(request.id, ideaID)}
      >
        <Text className="text-white font-semibold">Accept</Text>
      </TouchableOpacity>

      <TouchableOpacity
        className="bg-red-500 px-4 py-2 rounded-lg mr-5"
        onPress={() => onReject(request.id, ideaID)}
      >
        <Text className="text-white font-semibold">Reject</Text>
      </TouchableOpacity>
    </View>
  );
};

export default RequestCard;
