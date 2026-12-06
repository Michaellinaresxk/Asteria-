export interface LaunchVideo {
  url: string;
  thumbnail: string;
  title: string;
  source: string;
}

export interface Launch {
  id: string;
  name: string;
  net: string;
  status: string;
  statusAbbrev: string;
  imageUrl: string;
  patchUrl: string;
  agency: string;
  agencyLogo: string;
  rocket: string;
  mission: string;
  description: string;
  pad: string;
  location: string;
  video: LaunchVideo | null;
  infoUrl: string;
  webcastLive: boolean;
}
