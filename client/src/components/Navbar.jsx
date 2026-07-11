import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, LogOut, LayoutDashboard, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import Logo from "@/components/Logo";

export default function Navbar() {
  const { user, isAuthenticated, isSeller, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
    setOpen(false);
  };

  const navLinks = (
    <>
      <Link to="/" className="text-base font-medium hover:text-primary" onClick={() => setOpen(false)}>
        Home
      </Link>
      <Link to="/explore" className="text-base font-medium hover:text-primary" onClick={() => setOpen(false)}>
        Explore
      </Link>
      <Link to="/cars" className="text-base font-medium hover:text-primary" onClick={() => setOpen(false)}>
        Cars
      </Link>
      <Link to="/parts" className="text-base font-medium hover:text-primary" onClick={() => setOpen(false)}>
        Parts
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur">
      <div className="container flex h-20 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center" onClick={() => setOpen(false)}>
          <Logo className="h-12 w-auto text-foreground" />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-8 md:flex">{navLinks}</nav>

        <div className="hidden items-center gap-2 md:flex">
          {isSeller && (
            <Button asChild variant="ghost">
              <Link to="/dashboard">
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Link>
            </Button>
          )}
          {isAdmin && (
            <Button asChild variant="ghost">
              <Link to="/admin">
                <ShieldCheck className="h-4 w-4" /> Admin
              </Link>
            </Button>
          )}
          {isAuthenticated ? (
            <>
              <span className="text-base text-muted-foreground">Hi, {user.name.split(" ")[0]}</span>
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="h-4 w-4" /> Logout
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link to="/login">Login</Link>
              </Button>
              <Button asChild>
                <Link to="/register">Sign up</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-border md:hidden">
          <div className="container flex flex-col gap-4 py-4">
            {navLinks}
            {isSeller && (
              <Link to="/dashboard" className="text-sm font-medium" onClick={() => setOpen(false)}>
                Dashboard
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin" className="text-sm font-medium" onClick={() => setOpen(false)}>
                Admin
              </Link>
            )}
            <div className="flex gap-2 pt-2">
              {isAuthenticated ? (
                <Button variant="outline" size="sm" className="w-full" onClick={handleLogout}>
                  Logout
                </Button>
              ) : (
                <>
                  <Button asChild variant="outline" size="sm" className="w-full">
                    <Link to="/login" onClick={() => setOpen(false)}>Login</Link>
                  </Button>
                  <Button asChild size="sm" className="w-full">
                    <Link to="/register" onClick={() => setOpen(false)}>Sign up</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
