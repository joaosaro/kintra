import type { Route } from "./+types/home";
import {
  badge,
  card,
  eyebrow,
  feature,
  featureList,
  heading,
  page,
  statusDot,
  subtitle,
} from "./home.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Kintra" },
    {
      name: "description",
      content: "Kintra is ready with React Router, Supabase, and vanilla-extract.",
    },
  ];
}

export function loader() {
  return {
    supabaseConfigured: Boolean(
      import.meta.env.VITE_SUPABASE_URL &&
        import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    ),
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <main className={page}>
      <section className={card}>
        <p className={eyebrow}>Kintra</p>
        <h1 className={heading}>Project foundation ready.</h1>
        <p className={subtitle}>
          React Router Framework Mode is server-rendering this page, with
          Supabase SSR utilities and zero-runtime vanilla-extract styles ready
          for application work.
        </p>

        <div className={badge}>
          <span className={statusDot} aria-hidden="true" />
          Supabase{" "}
          {loaderData.supabaseConfigured
            ? "environment configured"
            : "awaiting environment variables"}
        </div>

        <ul className={featureList}>
          <li className={feature}>React Router 7.17 with SSR</li>
          <li className={feature}>Supabase browser and server clients</li>
          <li className={feature}>vanilla-extract CSS through Vite</li>
        </ul>
      </section>
    </main>
  );
}
