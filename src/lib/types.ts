export type Experience = {
  title: string;
  org: string;
  dates: string;
  bullets: string[];
};

export type ProjectImage = {
  src: string;
  alt?: string;
  fit?: "cover" | "contain";
};

export type Project = {
  name: string;
  url: string;
  repoUrl?: string;
  blurb: string;
  showCommitTicker?: boolean;
  featured?: boolean;
  image?: string;
  imageAlt?: string;
  imageFit?: "cover" | "contain";
  images?: ProjectImage[];
  mediaFallback?: "live-site" | "planning";
};

export type Certification = {
  name: string;
  issuer?: string;
  image: string;
  credlyUrl: string;
};

export type Education = {
  school: string;
  detail: string;
  dates: string;
  bullets?: string[];
};

export type Profile = {
  name: string;
  tagline: string;
  location: string;
  email: string;
  github: string;
  linkedin?: string;
  website?: string;
  citizen?: string;
  resumePdf?: string;
  tryhackme: {
    username: string;
    userPublicId?: string;
    userHash?: string;
  };
  summary: string;
  experience: Experience[];
  projects: Project[];
  skills: Record<string, string[]>;
  certifications?: Certification[];
  certificationsInProgress?: { name: string; issuer?: string }[];
  education: Education[];
};

export type ThmRoom = {
  code: string;
  title: string;
  image: string | null;
  url: string;
  difficulty?: string | null;
  completedAt?: string | null;
  localImage?: string | null;
};

export type ThmData = {
  live: boolean;
  username: string;
  fetchedAt: string;
  stats: {
    streak: string;
    rank: number | string | null;
    badges: number | null;
    completedRooms: number | null;
    level: string | null;
    profileImage?: string | null;
  };
  /** @deprecated use rooms — kept for older caches */
  recentRooms?: ThmRoom[];
  rooms?: ThmRoom[];
};

export type CachedCommit = {
  sha: string;
  shortSha: string;
  message: string;
  date: string;
  url: string;
  authorName?: string;
};

export type CommitCache = Record<string, CachedCommit>;
