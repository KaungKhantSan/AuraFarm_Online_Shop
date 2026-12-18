import type { ProductImage } from "@/types/product";
import ProductCard from "./ProductCard";

interface ProductListProps {
  products: ProductImage[];
}

const ProductList = ({ products }: ProductListProps) => {
  return (
    <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          name={product.name}
          price={product.price}
          image={product.images?.[0]?.url}
          rating_count={product.rating_count}
          key={product._id}
          id={product._id}
        />
      ))}
    </div>
  );
};

export default ProductList;
