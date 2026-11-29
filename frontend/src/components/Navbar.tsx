import { Link } from "react-router-dom";

const linkClass = "text-gray-600 hover:text-slate-900";

function Navbar() {
  const scrollToContact = () =>
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });

  return (
    <nav className="bg-white shadow print:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="text-xl font-bold text-slate-900">
          BusSearch
        </Link>
        <div className="flex gap-4 text-sm font-medium sm:gap-6 sm:text-base">
          <Link to="/" className={linkClass}>
            Home
          </Link>
          <Link to="/buses" className={linkClass}>
            Routes
          </Link>
          <button type="button" onClick={scrollToContact} className={linkClass}>
            Contact
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
