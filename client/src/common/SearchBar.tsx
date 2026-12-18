import { Search, X } from "lucide-react";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";

const SearchBar = () => {
  const [searchParams] = useSearchParams();
  const keywordFromUrl = searchParams.get("keyword") || "";
  const [keyword, setKeyword] = useState(keywordFromUrl);
  const navigate = useNavigate();

  // Keep the field in sync when the URL changes from elsewhere (category
  // clicks, back/forward navigation, or the clear-all filters button).
  useEffect(() => {
    setKeyword(keywordFromUrl);
  }, [keywordFromUrl]);

  const updateKeyWordInUrl = (newkeyword: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (newkeyword) {
      newParams.set("keyword", newkeyword);
    } else {
      newParams.delete("keyword");
    }

    const newSearchQuery = newParams.toString();
    const path = newSearchQuery
      ? `/product/filter?${newSearchQuery}`
      : "/product/filter";
    navigate(path, { replace: true });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    updateKeyWordInUrl(keyword.trim());
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setKeyword(value);

    if (value === "" && searchParams.get("keyword")) {
      updateKeyWordInUrl("");
    }
  };

  const handleClear = () => {
    setKeyword("");
    updateKeyWordInUrl("");
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      <form
        role="search"
        onSubmit={handleSubmit}
        className="relative mx-auto w-full max-w-xl"
      >
        <label htmlFor="product-search" className="sr-only">
          Search products
        </label>
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id="product-search"
          type="search"
          value={keyword}
          onChange={handleInputChange}
          placeholder="Search for products…"
          autoComplete="off"
          className="h-11 w-full rounded-full border border-border bg-background py-2 pl-10 pr-10 text-sm text-foreground shadow-sm outline-none transition-shadow placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
        />
        {keyword && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </form>
    </div>
  );
};

export default SearchBar;
