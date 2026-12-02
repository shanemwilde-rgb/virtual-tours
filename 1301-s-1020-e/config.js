/* Shared tour settings for 1301 S 1020 E.
   videoEmbedUrl accepts "", or an https YouTube or Vimeo link
   (watch, share, shorts, embed, or player URL).
   virtualOpenHouseSlots is the preferred-time list on the scheduling panel. */
window.TOUR_CONFIG = {
  videoEmbedUrl: "",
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
