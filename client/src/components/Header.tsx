import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Header() {
  const { itemCount } = useCart();
  const { user, checking } = useAuth();

  return (
    <header className="site-header">
      <Link to="/" className="logo">
        ShopLocal US
      </Link>
      <nav className="header-nav">
        {user?.role === "ADMIN" && (
          <Link to="/admin" data-testid="admin-link">
            Admin
          </Link>
        )}
        {!checking &&
          (user ? (
            <Link to="/account" data-testid="account-link">
              Hi, {user.name.split(" ")[0]}
            </Link>
          ) : (
            <Link to="/login" data-testid="login-link">
              Log in
            </Link>
          ))}
        <Link to="/cart" className="cart-link" data-testid="cart-link">
          Cart <span className="cart-count" data-testid="cart-count">{itemCount}</span>
        </Link>
      </nav>
    </header>
  );
}
