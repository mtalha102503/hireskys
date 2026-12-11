import Link from 'next/link';

const CATEGORIES = [
  "Development",
  "Mobile App",
  "AI & Machine Learning",
  "Design & Creative",
  "Video & Animation",
  "Audio & Voice",
  "Writing & Translation",
  "Marketing & Sales",
  "Admin & Support",
  "Customer Service",
  "Finance & Accounting",
  "Legal & HR",
  "Education & Coaching",
  "Data Science & Analytics",
  "Engineering & Architecture",
];

export default function CategorySection() {
  return (
    <section className="mt-10">
      <hr className="hs-rule" />
      <h2 className="font-bold text-lg mt-4">Explore by Category</h2>
      <p className="mt-1">
        Dive into our specialized directories to find the perfect remote fit.
      </p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-2 mt-4">
        {CATEGORIES.map((name) => {
          const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          return (
            <h3 key={name} className="font-normal">
              <Link href={`/category/${slug}`} className="hs-link">
                {name}
              </Link>
            </h3>
          );
        })}
      </div>
    </section>
  );
}
