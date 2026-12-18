import { useNavigate, useSearchParams } from "react-router";

const categories = ["T-Shirt", "Hoodie"];

const SecondaryBar = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentCategory = searchParams.get("category");

  const handleCategory = (category: string) => {
    const newParams = new URLSearchParams(searchParams);
    const categoryLower = category.toLowerCase();

    if (currentCategory === categoryLower) {
      newParams.delete("category");
    } else {
      newParams.set("category", categoryLower);
    }
    const newSearchQuery = newParams.toString();
    const path = newSearchQuery
      ? `/product/filter?${newSearchQuery}`
      : "/product/filter";
    navigate(path, { replace: true });
  };

  return (
    <nav
      aria-label="Product categories"
      className="border-b border-border/70"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-4 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
        <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Categories
        </span>
        <div className="flex items-center gap-1">
          {categories.map((category) => {
            const isActive = currentCategory === category.toLowerCase();
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategory(category)}
                aria-pressed={isActive}
                className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default SecondaryBar;
