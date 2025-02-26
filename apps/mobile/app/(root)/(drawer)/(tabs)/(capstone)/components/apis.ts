import { api } from "../../../../../../lib/trpc-client";


export  async function projectPage_APIs(utiles: any) {
  await utiles.capstone.getIdeaMembers.invalidate();
  await utiles.capstone.getMembershipRequests.invalidate();
}

export  async function mainCapstonPage_APIs(utiles: any) {
  await utiles.capstone.getIdeaByUserId.invalidate();
  await utiles.capstone.getAllIdeas.invalidate();
}

export  async function allIdeasPage_APIs(utiles: any) {
  await utiles.capstone.getAllIdeas.invalidate();
}
