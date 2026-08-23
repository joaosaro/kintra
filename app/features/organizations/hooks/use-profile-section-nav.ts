import { useEffect, useState, type MouseEvent } from "react";

import { profileSections, type ProfileSectionId } from "../components/organization-profile-data";

function isProfileSectionId(value: string): value is ProfileSectionId {
  return profileSections.some((section) => section.id === value);
}

function getHashSection(): ProfileSectionId {
  if (typeof window === "undefined") {
    return "about";
  }

  const sectionId = window.location.hash.slice(1);

  return isProfileSectionId(sectionId) ? sectionId : "about";
}

export function useProfileSectionNav() {
  const [activeSection, setActiveSection] = useState<ProfileSectionId>(getHashSection);

  useEffect(() => {
    const updateFromHash = () => setActiveSection(getHashSection());
    window.addEventListener("hashchange", updateFromHash);
    window.addEventListener("popstate", updateFromHash);

    return () => {
      window.removeEventListener("hashchange", updateFromHash);
      window.removeEventListener("popstate", updateFromHash);
    };
  }, []);

  useEffect(() => {
    const sections = profileSections
      .map(({ id }) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);

    if (sections.length === 0) {
      return;
    }

    let frameId = 0;
    const updateActiveSection = () => {
      frameId = 0;

      const activationLine = 150;
      const currentSection =
        sections.find((section) => {
          const bounds = section.getBoundingClientRect();

          return bounds.top <= activationLine && bounds.bottom > activationLine;
        }) ??
        sections
          .map((section) => ({
            distance: Math.abs(section.getBoundingClientRect().top - activationLine),
            section,
          }))
          .sort((first, second) => first.distance - second.distance)[0]?.section ??
        sections[0];

      if (currentSection && isProfileSectionId(currentSection.id)) {
        setActiveSection(currentSection.id);
      }
    };

    const scheduleUpdate = () => {
      if (frameId !== 0) {
        return;
      }

      frameId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);

      if (frameId !== 0) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  function handleSectionClick(event: MouseEvent<HTMLAnchorElement>, sectionId: ProfileSectionId) {
    const section = document.getElementById(sectionId);

    if (!section) {
      return;
    }

    event.preventDefault();
    setActiveSection(sectionId);
    window.history.pushState(null, "", `#${sectionId}`);
    section.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  }

  return { activeSection, handleSectionClick };
}
