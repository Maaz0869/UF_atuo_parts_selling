import { Mail, Phone, MapPin, MessageCircle, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { store } from "@/lib/demoStore";

/**
 * "Contact Seller" panel shown on listing detail pages. Pulls the seller's
 * profile (shop name, phone/WhatsApp, location) from the store when available.
 */
export default function SellerContact({ seller, subject }) {
  const profile = seller?._id ? store.getProfile(seller._id) : null;
  const name = profile?.shopName || seller?.name || "UF Auto Seller";
  const email = seller?.email || "sales@ufauto.com";
  const phone = profile?.phone;
  const waNumber = phone ? phone.replace(/[^\d]/g, "") : "";

  return (
    <div className="mt-6 rounded-lg border border-border bg-card p-5">
      <h2 className="flex items-center gap-2 font-semibold">
        <Store className="h-4 w-4 text-primary" /> Contact Seller
      </h2>

      <p className="mt-2 font-medium">{name}</p>
      {profile?.location && (
        <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" /> {profile.location}
        </p>
      )}
      {profile?.about && (
        <p className="mt-2 text-sm text-muted-foreground">{profile.about}</p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {waNumber && (
          <Button asChild className="bg-emerald-600 text-white hover:bg-emerald-700">
            <a
              href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Hi, I'm interested in: ${subject}`)}`}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          </Button>
        )}
        {phone && (
          <Button asChild variant="outline">
            <a href={`tel:${waNumber}`}>
              <Phone className="h-4 w-4" /> Call
            </a>
          </Button>
        )}
        <Button asChild variant="outline">
          <a href={`mailto:${email}?subject=${encodeURIComponent(subject)}`}>
            <Mail className="h-4 w-4" /> Email
          </a>
        </Button>
      </div>
    </div>
  );
}
