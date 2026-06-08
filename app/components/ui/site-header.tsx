import { Link } from "react-router";
import { Icon } from "~/components/icons";
import * as styles from "./site-header.css";

export function SiteHeader({ mode }: { mode: "discovery" | "profile" }) {
  return (
    <header className={styles.header}>
      <Link className={styles.logo} to="/" aria-label="Kintra home">KINTRA</Link>
      <p className={styles.tagline}>
        {mode === "discovery" ? "Local communities and initiatives." : "Explore Lisbon's social fabric."}
      </p>
      <nav className={styles.nav} aria-label="Main navigation">
        <Link className={styles.secondary} to="/">Map</Link>
        <a className={styles.secondary} href="#about">About</a>
        <a className={styles.secondary} href="#organizations">For organizations</a>
        <a className={styles.saved} href="#saved"><Icon className={styles.icon} name="bookmark" />Saved</a>
        <button className={styles.avatar} type="button" aria-label="Account">K</button>
      </nav>
    </header>
  );
}
