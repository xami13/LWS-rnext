import { features } from "../data/features";
import FeatureCard from "./ui/FeatureCard";
import SidePattern from "./ui/SidePattern";

export default function Features() {
  return (
    <div className="self-stretch border-t border-b border-[#E0DEDB] flex justify-center items-start mt-60">
      {/* Left Pattern */}
      <SidePattern />

      {/* Feature Cards */}
      <div className="flex-1 px-0 sm:px-2 md:px-0 flex flex-col md:flex-row justify-center items-stretch gap-0">
        {features.map((feature) => (
          <FeatureCard
            key={feature.id}
            title={feature.title}
            description={feature.description}
            image={feature.image}
            alt={feature.alt}
          />
        ))}
      </div>

      {/* Right Pattern */}
      <SidePattern />
    </div>
  );
}