import { Link } from "react-router";
import { useCart } from "../context/CartContext";

export default function Header() {
  const { itemCount } = useCart();

  return (
    <header className="site-header">
      <Link to="/" className="logo">
        ShopLocal US
      </Link>
      <Link to="/cart" className="cart-link" data-testid="cart-link">
        Cart <span className="cart-count" data-testid="cart-count">{itemCount}</span>
      </Link>
    </header>
  );
}
