import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { api } from "@/lib/trpc-client";
import { useEffect } from "react";
import { set } from "react-hook-form";
import Ionicons from "@expo/vector-icons/Ionicons";

interface Request {
  id: string;
  name: string;
  major: string | null;
  email: string;
  requested_at: Date;
}
const RequestCard = ({
  setModalLoading,
  setModalVisible,
  setToastMessage,
  setToastVisible,
  setRejectConfirmed,
  setRejectedID,
  rejectedID,
  rejectConfirmed,
  request,
  ideaID,
}: {
  setModalLoading: React.Dispatch<React.SetStateAction<boolean>>;
  setModalVisible: React.Dispatch<React.SetStateAction<boolean>>;
  setToastMessage: React.Dispatch<React.SetStateAction<string>>;
  setToastVisible: React.Dispatch<React.SetStateAction<boolean>>;
  setRejectConfirmed: React.Dispatch<React.SetStateAction<boolean>>;
  setRejectedID: React.Dispatch<React.SetStateAction<string>>;
  rejectedID: string;
  rejectConfirmed: boolean;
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
        setToastMessage("❌ Failed to accept member");
        setToastVisible(true);
        setTimeout(() => setToastVisible(false), 3000);
      } else if (response.status === "success") {
        setToastMessage("✅ Member accepted successfully");
        setToastVisible(true);
        setTimeout(() => setToastVisible(false), 3000);
        utils.capstone.getIdeaMembers.invalidate();
        utils.capstone.getMembershipRequests.invalidate();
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
        setToastMessage("❌ Failed to reject member");
        setModalVisible(false);
        setModalLoading(false);
        setToastVisible(true);
        setTimeout(() => setToastVisible(false), 3000);
      } else if (response.status === "success") {
        setToastMessage("✅ Member rejected successfully");
        setModalVisible(false);
        setModalLoading(false);
        setToastVisible(true);
        setTimeout(() => setToastVisible(false), 3000);
        utils.capstone.getIdeaMembers.invalidate();
        utils.capstone.getMembershipRequests.invalidate();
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

  useEffect(() => {
    if (rejectConfirmed && rejectedID === request.id) {
      onReject(request.id, ideaID);
    }
    setRejectConfirmed(false);
  }, [rejectConfirmed]);

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => console.log("Request Card Pressed")}
    >
      <View className="bg-white rounded-3xl shadow-md mx-4 p-4 mb-6">
        <View className="flex-row items-center">
          <View className="w-16 h-16 rounded-full bg-emerald-100 justify-center items-center shadow-sm">
            <Text className="text-2xl font-bold text-[#1ed87e]">
              {request.name?.[0] || "A"}
            </Text>
          </View>

          <View className="flex-1 ml-4">
            <Text className="text-lg font-semibold text-gray-800">
              {request.name || "User"}
            </Text>

            <View className="px-2 py-2 rounded-lg ">
              <Text className="text-[#1ed87e] font-medium">
                {request.major}
              </Text>
            </View>
          </View>
          <View>
            <TouchableOpacity
              className="bg-green-500 px-4 py-2 rounded-lg mr-2"
              onPress={() => onAccept(request.id, ideaID)}
            >
              <Text className="text-white font-semibold">
                {isLoading_acceptMember ? <ActivityIndicator /> : "Accept"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-red-500 px-4 py-2 rounded-lg mr-2 mt-1"
              onPress={() => {
                setModalVisible(true);
                setRejectedID(request.id);
              }}
            >
              <Text className="text-white font-semibold">Reject</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default RequestCard;
