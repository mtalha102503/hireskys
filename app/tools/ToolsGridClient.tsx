import Link from 'next/link';
import Image from 'next/image';

interface Tool {
  name: string;
  slug: string;
  category: string;
  description: string;
  pricing_model: string;
  logo_url: string;
}

interface ToolsGridProps {
  tools: Tool[];
  categories: string[];
  activeCategory: string;
}

export default function ToolsGridClient({ tools, categories, activeCategory }: ToolsGridProps) {
  const allCategories = ['All', ...categories];

  return (
    <div>
      {/* Category Filter Pills — real links now, each one a crawlable URL */}
      <div className="flex flex-wrap gap-3 mb-10">
        {allCategories.map((category) => {
          const isActive = activeCategory === category;
          const href = category === 'All' ? '/tools' : `/tools?category=${encodeURIComponent(category)}`;

          return (
            <Link
              key={category}
              href={href}
              className={`px-5 py-2 rounded-full text-sm font-medium${
                isActive
                  ? 'bg-[#5cb85c] text-white border border-[#5cb85c]'
                  : 'bg-white text-[#555555] border border-[#dddddd] hover:bg-[#eef4fb]'
              }`}
            >
              {category}
            </Link>
          );
        })}
      </div>

      {/* Tools Grid */}
      {tools.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {tools.map((tool) => (
            <Link href={`/tools/${tool.slug}`} key={tool.slug}>
              <div className="group bg-white p-6 rounded border border-[#dddddd] hover:border-[#999999] h-full flex flex-col cursor-pointer">
                <div className="flex justify-between items-start mb-4">
                  <span className="inline-block px-3 py-1 text-xs font-semibold text-[#0000cc] bg-[#eef4fb] rounded-full">
                    {tool.category}
                  </span>
                  <span className="inline-block px-3 py-1 text-xs font-semibold text-[#555555] bg-white rounded-full">
                    {tool.pricing_model}
                  </span>
                </div>

                {tool.logo_url && (
                  <div className="w-14 h-14 mb-4 relative bg-white border border-[#dddddd] rounded overflow-hidden flex items-center justify-center p-2">
                    <Image
                      src={tool.logo_url}
                      alt={`${tool.name} logo`}
                      fill
                      sizes="56px"
                      className="object-contain p-2"
                    />
                  </div>
                )}

                <h2 className="text-xl font-bold text-black mb-2">
                  {tool.name}
                </h2>
                <p className="text-[#555555] flex-grow text-sm leading-relaxed">
                  {tool.description}
                </p>

                <div className="mt-6 flex items-center text-[#0000cc] font-semibold text-sm">
                  View Details & Demo &rarr;
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-center text-[#555555] py-10">No tools found for this category.</p>
      )}
    </div>
  );
}