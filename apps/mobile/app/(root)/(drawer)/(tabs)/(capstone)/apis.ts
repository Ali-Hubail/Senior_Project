import { api } from "../../../../../lib/trpc-client";


export  async function projectPage_APIs(utiles: any) {
  await utiles.capstone.getIdeaMembers.invalidate();
  await utiles.capstone.getMembershipRequests.invalidate();
  await utiles.capstone.getIdeaById.invalidate();
}

export  async function mainCapstonPage_APIs(utiles: any) {
  await utiles.capstone.getAllIdeas.invalidate();
  await utiles.capstone.getUserStatus.invalidate();
}

export  async function allIdeasPage_APIs(utiles: any) {
  await utiles.capstone.getAllIdeas.invalidate();
}

export async function candidatePage_APIs(utiles: any) {
  await utiles.capstone.getAllStudents.invalidate();
  await utiles.capstone.searchStudents.invalidate();
  await utiles.capstone.getInvitations.invalidate();
}

export async function invitationPage_APIs(utiles: any) {
  await utiles.capstone.getInvitations.invalidate();
}
