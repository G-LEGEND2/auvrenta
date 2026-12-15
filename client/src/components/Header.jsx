import { Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaHome, FaSearch, FaInfoCircle, FaEnvelope, FaBriefcase, FaThLarge } from "react-icons/fa";

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const admin = localStorage.getItem("adminToken");
  const isAdminPage = location.pathname.startsWith("/admin");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const logout = () => {
    localStorage.removeItem("adminToken");
    navigate("/");
    window.location.reload();
  };

  const navItems = [
    { to: "/", label: "Home", icon: FaHome },
    { to: "/search", label: "Search", icon: FaSearch },
    { to: "/about", label: "About", icon: FaInfoCircle },
    { to: "/contact", label: "Contact", icon: FaEnvelope },
    { to: "/career", label: "Career", icon: FaBriefcase },
  ];

  return (
    <>
      <header className={`fixed w-full z-50 transition-all duration-300 bg-white shadow border-b-2 border-[#7a2530] ${scrolled ? "py-2" : "py-3"}`}>
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.jpg" alt="Auvrenta" className="h-10 w-10 rounded object-cover" />
            <span className="text-lg font-extrabold text-[#7a2530] leading-tight">
              AUVRENTA
              <br />
              <span className="text-xs font-semibold text-gray-700 tracking-widest">
                PROPERTY GROUP
              </span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className="hover:text-[#7a2530]">Home</Link>
            <Link to="/search" className="hover:text-[#7a2530]">Search</Link>
            <Link to="/about" className="hover:text-[#7a2530]">About</Link>
            <Link to="/contact" className="hover:text-[#7a2530]">Contact</Link>
            <Link to="/career" className="hover:text-[#7a2530]">Career</Link>
            {admin && (
              <>
                <Link to="/admin" className="text-[#7a2530] font-medium">Dashboard</Link>
                <button onClick={logout} className="text-red-600 hover:underline">Logout</button>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Mobile bottom navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t-2 border-[#7a2530] flex justify-around items-center py-2 shadow-lg">
        {navItems.map((item) => {
          const active = location.pathname === item.to;
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center text-[10px] tracking-widest uppercase px-2 py-1 ${
                active ? "text-[#7a2530] font-bold" : "text-gray-600"
              }`}
            >
              <Icon className="text-lg mb-1" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom padding on mobile so content isn't hidden behind the bar */}
      <style>{`
        @media (max-width: 767px) {
          body { padding-bottom: 70px; }
        }
      `}</style>
    </>
  );
}
