/* Shared tour settings for 1301 S 1020 E.
   videoEmbedUrl: "", a YouTube or Vimeo link, or a direct .mp4 / .webm / .mov address.
   videoFileUrl: optional file path relative to this script, such as "videos/walkthrough.mp4".
   When both are set, videoFileUrl is used.
   virtualOpenHouseSlots: preferred times on the scheduling panel. */
window.TOUR_CONFIG = {
  videoEmbedUrl: "",
  videoFileUrl: "",
  virtualOpenHouseSlots: [
    {
      id: "weekday-afternoon",
      label: "Weekday afternoon",
      detail: "Monday–Friday, 12–5"
    },
    {
      id: "weekday-evening",
      label: "Weekday evening",
      detail: "Monday–Friday, 5–8"
    },
    {
      id: "weekend",
      label: "Weekend",
      detail: "Saturday or Sunday"
    }
  ]
};
