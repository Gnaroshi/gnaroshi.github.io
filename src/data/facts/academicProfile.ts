// Owner-supplied CV, November 2026. This is a public selection, not a CV export.
export const academicProfile = {
  labUrl: "https://mmai-laboratory.github.io/",
  graduateStart: 2025,
  undergraduateYear: 2024,
  honorsYear: 2022,
  publications: [
    {
      id: "flowvla",
      title: "FlowVLA: Enabling World Dynamics Understanding through Pluggable 3D Flow Learning",
      authors: ["Junhyeong Go", "Mingyu Jung", "Woobin Im", "Jongbin Ryu"],
      venue: "CoRL",
      year: 2026,
      paper: "https://arxiv.org/abs/2610.16160",
      project: "https://mmai-laboratory.github.io/flowvla/"
    },
    {
      id: "battery-rul",
      title: "Single-cycle battery remaining useful life prediction with compressed continuous wavelet features and deep neural networks",
      authors: ["Sungeun Kim", "Mingyu Jung", "Yuri Kim", "Jin-Sung Park", "Jongbin Ryu"],
      venue: "Applied Energy",
      year: 2027,
      onlineYear: 2026,
      volume: 427,
      article: "128798",
      paper: "https://doi.org/10.1016/j.apenergy.2026.128798"
    }
  ]
} as const;
