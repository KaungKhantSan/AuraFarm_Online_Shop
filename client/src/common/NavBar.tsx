import { useState } from "react";
import TopBar from "../components/TopBar";
import CartDrawer from "../components/cart/CartDrawer";
import { Toaster } from "@/components/ui/toast";

function NavBar() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  const toggleCart = () => {
    setIsCartOpen((prev) => !prev);
  };

  return (
    <>
      <TopBar toggleCart={toggleCart} />
      <CartDrawer iscartopen={isCartOpen} toggleCart={toggleCart} />
      <Toaster
        viewportClassName={
          isCartOpen
            ? "z-[60] lg:right-[calc(28rem+1.5rem)]"
            : undefined
        }
      />
    </>
  );
}

export default NavBar;
