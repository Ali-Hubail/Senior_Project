import { api } from "../../../../../lib/trpc-client";

export function getMyIdeaId(userId: string){
    const {
        data: apiData,
        isLoading: isLoading,
        isError: isError,
    } = api.capstone.getOwnerIdea.useQuery(userId);

    return {
        ideaID: apiData? apiData.id : "X",
        isLoading_ideaID: isLoading,
        isError_ideaID: isError,
    };
}

export function getInvitationsCount(userId: string){
    const {
        data: apiData_Invitations,
        isPending: isLoading_Invitations,
        isError: isError_Invitations,
    } = api.capstone.getInvitations.useQuery(userId);

    return {
        invitationsCount: apiData_Invitations? apiData_Invitations.length : 0,
        isLoading_iCount: isLoading_Invitations,
        isError_iCount: isError_Invitations,
    };
}

// export function getCandidates(searchQuery: string) {
//     const {
//         data: apiData_Candidates,
//         isPending: isLoading_Candidates,
//         isError: isError_Candidates,
//     } = searchQuery.length >= 2 
//     ? api.capstone.searchStudents.useQuery({ searchTerm: searchQuery })
//     : api.capstone.getAllStudents.useQuery();

//     return {
//         apiData_Candidates: apiData_Candidates,
//         isLoading_Candidates: isLoading_Candidates,
//         isError_Candidates: isError_Candidates,
//     };
// }