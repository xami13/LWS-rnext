export default function FooterColumn({ title, links }) {
  return (
    <div className="flex flex-col justify-start items-start gap-3 flex-1 min-w-[120px]">
      <div className="self-stretch text-[rgba(73,66,61,0.50)] text-sm font-medium leading-5">
        {title}
      </div>
      <div className="flex flex-col justify-start items-start gap-2">
        {links.map((link) => (
          <div
            key={link}
            className="self-stretch text-[#49423D] text-sm font-normal leading-5 cursor-pointer hover:text-[#37322F] transition-colors"
          >
            {link}
          </div>
        ))}
      </div>
    </div>
  );
}