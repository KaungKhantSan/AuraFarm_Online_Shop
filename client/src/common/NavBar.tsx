import { useState } from "react";
import TopBar from "../components/TopBar";
import CartDrawer from "../components/cart/CartDrawer";

function NavBar() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  const toggleCart = () => {
    setIsCartOpen((prev) => !prev);
  };

  return (
    <>
      <TopBar toggleCart={toggleCart} />
      <CartDrawer iscartopen={isCartOpen} toggleCart={toggleCart} />
    </>
  );
}

export default NavBar;
