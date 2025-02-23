export interface Member {
  id: string | null;
  name: string | null;
  role: string;
  major: string | null;
}

export interface TeamCardProps {
  ideaId: string;
  title: string;
  description: string;
}
