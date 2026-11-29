import { services } from "../data/services";
import ServicesIcon from "./icons/ServicesIcon";
import SectionBadge from "./ui/SectionBadge";
import ServiceCard from "./ui/ServiceCard";
import SidePattern from "./ui/SidePattern";

export default function Services() {
  return (
    <div className="w-full border-b border-[rgba(55,50,47,0.12)] flex flex-col justify-center items-center">
      {/* Header */}
      <div className="self-stretch px-4 sm:px-6 md:px-8 lg:px-0 lg:max-w-[1060px] lg:w-[1060px] py-8 sm:py-12 md:py-16 border-b border-[rgba(55,50,47,0.12)] flex justify-center items-center gap-6">
        <div className="w-full max-w-[616px] lg:w-[616px] px-4 sm:px-6 py-4 sm:py-5 shadow-none overflow-hidden rounded-lg flex flex-col justify-start items-center gap-3 sm:gap-4">
          <SectionBadge icon={<ServicesIcon />} label="Services" />
          <div className="w-full max-w-[598.06px] lg:w-[598.06px] text-center flex justify-center flex-col text-[#49423D] text-xl sm:text-2xl md:text-3xl lg:text-5xl font-semibold leading-tight md:leading-[60px] tracking-tight">
            Built for absolute clarity and focused work
          </div>
          <div className="self-stretch text-center text-[#605A57] text-sm sm:text-base font-normal leading-6 sm:leading-7">
            Stay focused with tools that organize, connect
            <br />
            and turn information into confident decisions.
          </div>
        </div>
      </div>

      {/* Services Content */}
      <div className="self-stretch flex justify-center items-start">
        {/* Left Pattern */}
        <SidePattern className="w-12 self-stretch relative overflow-hidden hidden md:block" />

        {/* Grid Content */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-0 border-l border-r border-[rgba(55,50,47,0.12)]">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              title={service.title}
              description={service.description}
              image={service.image}
              alt={service.alt}
              cardClass={service.cardClass}
              imageClass={service.imageClass}
            />
          ))}
        </div>

        {/* Right Pattern */}
        <SidePattern className="w-12 self-stretch relative overflow-hidden hidden md:block" />
      </div>
    </div>
  );
}