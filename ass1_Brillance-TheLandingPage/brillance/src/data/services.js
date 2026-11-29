import workOrderImg from "../assets/images/services/work-order.png";
import workSyncImg from "../assets/images/services/work-sync.png";
import integrationImg from "../assets/images/services/integration.png";
import speakImg from "../assets/images/services/speak.png";

export const services = [
  {
    id: 1,
    title: "Smart. Simple. Brilliant.",
    description:
      "Your data is beautifully organized so you see everything clearly without the clutter.",
    image: workOrderImg,
    alt: "Smart. Simple. Brilliant.",
    cardClass: "border-b border-r-0 md:border-r border-[rgba(55,50,47,0.12)]",
    imageClass: "h-1/2 object-cover",
  },
  {
    id: 2,
    title: "Your work, in sync",
    description:
      "Every update flows instantly across your team and keeps collaboration effortless and fast.",
    image: workSyncImg,
    alt: "Your work, in sync",
    cardClass: "border-b border-[rgba(55,50,47,0.12)]",
    imageClass: "h-full object-cover",
  },
  {
    id: 3,
    title: "Effortless integration",
    description:
      "All your favorite tools connect in one place and work together seamlessly by design.",
    image: integrationImg,
    alt: "Effortless integration",
    cardClass:
      "border-r-0 md:border-r border-[rgba(55,50,47,0.12)] bg-transparent",
    imageClass: "h-full object-cover",
  },
  {
    id: 4,
    title: "Numbers that speak",
    description:
      "Track growth with precision and turn raw data into confident decisions you can trust.",
    image: speakImg,
    alt: "Numbers that speak",
    cardClass: "",
    imageClass: "h-full object-cover",
  },
];