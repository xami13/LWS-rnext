import { footerColumns } from "../data/footer";
import TwitterIcon from "./icons/TwitterIcon";
import LinkedInIcon from "./icons/LinkedInIcon";
import GitHubIcon from "./icons/GitHubIcon";
import FooterColumn from "./ui/FooterColumn";

export default function Footer() {
  return (
    <div className="w-full pt-10 flex flex-col justify-start items-start border-t border-[rgba(55,50,47,0.12)]">
      {/* Main Footer Content */}
      <div className="self-stretch h-auto flex flex-col md:flex-row justify-between items-stretch pr-0 pb-8 pt-0">
        {/* Brand Section */}
        <div className="h-auto p-4 md:p-8 flex flex-col justify-start items-start gap-8">
          <div className="self-stretch flex justify-start items-center gap-3">
            <div className="text-center text-[#49423D] text-xl font-semibold leading-4">
              Brillance
            </div>
          </div>
          <div className="text-[rgba(73,66,61,0.90)] text-sm font-medium leading-[18px]">
            Coding made effortless
          </div>
          {/* Social Icons */}
          <div className="flex justify-start items-start gap-4">
            <div className="w-6 h-6 relative overflow-hidden">
              <TwitterIcon />
            </div>
            <div className="w-6 h-6 relative overflow-hidden">
              <LinkedInIcon />
            </div>
            <div className="w-6 h-6 relative overflow-hidden">
              <GitHubIcon />
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="self-stretch p-4 md:p-8 flex flex-col sm:flex-row flex-wrap justify-start sm:justify-between items-start gap-6 md:gap-8">
          {footerColumns.map((column) => (
            <FooterColumn
              key={column.id}
              title={column.title}
              links={column.links}
            />
          ))}
        </div>
      </div>

      {/* Bottom Pattern */}
      <div className="self-stretch h-12 relative overflow-hidden border-t border-b border-[rgba(55,50,47,0.12)]">
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          <div className="w-full h-full relative" />
        </div>
      </div>
    </div>
  );
}