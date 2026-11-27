import { GLASS_HOMEPAGE_SERVICE_GROUPS } from "@shared/glass-homepage-services";
import { GLASS_ALL_SERVICES_CARD, getServiceImage } from "@shared/glass-service-photo-cards";
import { ArrowRight } from "lucide-react";
import "./service-photo-card.css";
import "./home-service-gallery.css";

export function HomeServiceGallery() {
  return (
    <div className="home-services-gallery" data-testid="home-services-gallery">
      <header className="home-services-header">
        <p className="home-services-eyebrow">Services</p>
        <h2>
          <span>Made for your home.</span> <span>Installed with care.</span>
        </h2>
        <p className="home-services-intro">
          Custom glass and door solutions for every space — from beautiful bathroom upgrades to
          reliable commercial storefronts.
          <span className="home-services-desktop-copy">
            {" "}
            Quality work, expert installation, lasting results.
          </span>
        </p>
      </header>
      <div className="home-services-groups">
        {GLASS_HOMEPAGE_SERVICE_GROUPS.map((group) => {
          const image = getServiceImage(group.imagePath);
          return (
            <section key={group.title} className="home-services-group">
              {image && (
                <img
                  src={image.src}
                  alt={image.alt}
                  width={1200}
                  height={600}
                  loading="lazy"
                  decoding="async"
                />
              )}
              <div className="home-services-group-copy">
                <h3>{group.title}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item.title}>
                      {item.link ? <a href={item.link}>{item.title}</a> : item.title}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );
        })}
      </div>
      <div className="home-services-hub">
        <a className="service-hub-link" href={GLASS_ALL_SERVICES_CARD.href}>
          {GLASS_ALL_SERVICES_CARD.buttonText} <ArrowRight aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
