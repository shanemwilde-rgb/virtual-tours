/* Shared tour settings for 11105 N Wrangler Cir.
   videoEmbedUrl: "", a YouTube or Vimeo link, or a direct .mp4 / .webm / .mov address.
   videoFileUrl: optional file path relative to this script, such as "videos/walkthrough.mp4".
   When both are set, videoFileUrl is used.
   When both are empty, Virtual Tour plays the photograph walkthrough.
   virtualOpenHouseSlots: preferred times on the scheduling panel.
   leadGateEnabled: the branded page asks for a name and email before the tour plays.
   The unbranded MLS page never shows that gate.
   leadNotificationEmail: FormSubmit delivers the lead here when leadWebhookUrl is empty.
   leadWebhookUrl: paste a GoHighLevel Inbound Webhook URL to send the lead straight
   into GoHighLevel. A Zapier Catch Hook URL works the same way. Leave this empty
   to email leadNotificationEmail instead. */
window.TOUR_CONFIG = {
  videoEmbedUrl: "https://www.youtube.com/embed/ViRSZr7-LTg?autoplay=1&rel=0",
  videoFileUrl: "",
  leadGateEnabled: true,
  leadNotificationEmail: "shane.wilde@engelvoelkers.com",
  leadWebhookUrl: "",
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
