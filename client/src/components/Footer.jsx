import { Link } from "react-router-dom";
import { Car } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="container grid gap-8 py-10 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Car className="h-4 w-4" />
            </span>
            <span className="font-bold">UF Auto</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Your trusted marketplace for new & used cars and quality auto parts.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Browse</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/cars" className="hover:text-primary">All Cars</Link></li>
            <li><Link to="/parts" className="hover:text-primary">All Parts</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Account</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/login" className="hover:text-primary">Login</Link></li>
            <li><Link to="/register" className="hover:text-primary">Sign up</Link></li>
            <li><Link to="/dashboard" className="hover:text-primary">Seller Dashboard</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-4">
        <p className="container text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} UF Auto — Cars & Parts. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
