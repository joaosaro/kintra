import { useState } from "react";
import { Form, Link } from "react-router";
import { SiteHeader } from "~/components/ui/site-header";
import { useLocalizedPath } from "~/lib/i18n-react";
import { categories } from "~/lib/organizations/fixtures";
import { cities } from "~/lib/organizations/cities";
import type { SubmissionPhoto, SubmissionRecord } from "~/lib/submissions/types";
import * as styles from "./curator-edit-form.css";

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={styles.field}>
      <span>{label}</span>
      {children}
      {hint && !error && <span className={styles.hint}>{hint}</span>}
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}

export function CuratorEditForm({
  cancelPath = "/review",
  errors = {},
  photos = [],
  submission,
}: {
  cancelPath?: string;
  errors?: Partial<Record<string, string>>;
  photos?: SubmissionPhoto[];
  submission: SubmissionRecord;
}) {
  const localizedPath = useLocalizedPath();
  const [slug, setSlug] = useState(submission.slug ?? "");

  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Curator</p>
          <h1>{submission.name || "Untitled submission"}</h1>
        </header>

        <Form method="post" encType="multipart/form-data" className={styles.form}>
          {errors.form && <p className={styles.formError}>{errors.form}</p>}

          {/* Curator fields */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Publication settings</h2>
            <div className={styles.fields}>
              <Field
                label="URL slug"
                hint="Used in the public URL: /organizations/{slug}"
                error={errors.slug}
              >
                <input
                  type="text"
                  name="slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""))}
                  placeholder="e.g. rizoma-cooperativa"
                />
                {slug && (
                  <span className={styles.slugPreview}>/organizations/{slug}</span>
                )}
              </Field>
              <Field label="Acronym" hint="Optional short name (e.g. CAIS, LxFactory)" error={errors.acronym}>
                <input
                  type="text"
                  name="acronym"
                  defaultValue={submission.acronym ?? ""}
                  placeholder="Optional"
                />
              </Field>
            </div>
          </section>

          {/* Basic info */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>About the group</h2>
            <div className={styles.fields}>
              <Field label="Name" error={errors.name}>
                <input type="text" name="name" defaultValue={submission.name} />
              </Field>
              <Field label="Description" error={errors.description}>
                <textarea name="description" rows={5} defaultValue={submission.description} />
              </Field>
              <Field label="Primary category" error={errors.category}>
                <select name="categories" defaultValue={submission.category ?? ""}>
                  <option value="">— none —</option>
                  {categories.map((c) => (
                    <option key={c.key} value={c.key}>{c.label}</option>
                  ))}
                </select>
                {/* preserve additional categories */}
                {submission.categories.map((c) => (
                  <input key={c} type="hidden" name="categories" value={c} />
                ))}
              </Field>
            </div>
          </section>

          {/* Location */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Location</h2>
            <div className={styles.fields}>
              <Field label="City">
                <select name="city" defaultValue={submission.city}>
                  {cities.map((c) => (
                    <option key={c.key} value={c.key}>{c.label}</option>
                  ))}
                </select>
              </Field>
              <Field label="Neighborhood" error={errors.neighborhood}>
                <input type="text" name="neighborhood" defaultValue={submission.neighborhood} />
              </Field>
              <Field label="Address">
                <input type="text" name="address" defaultValue={submission.address} />
              </Field>
              <Field label="Latitude" error={errors.latitude}>
                <input
                  type="text"
                  name="latitude"
                  inputMode="decimal"
                  defaultValue={submission.latitude ?? ""}
                  placeholder="e.g. 38.7223"
                />
              </Field>
              <Field label="Longitude">
                <input
                  type="text"
                  name="longitude"
                  inputMode="decimal"
                  defaultValue={submission.longitude ?? ""}
                  placeholder="e.g. -9.1393"
                />
              </Field>
              <Field label="Location visibility" error={errors.locationVisibility}>
                <div className={styles.radioGroup}>
                  {(["exact", "approximate", "neighborhood_only"] as const).map((v) => (
                    <label key={v}>
                      <input
                        type="radio"
                        name="locationVisibility"
                        value={v}
                        defaultChecked={submission.locationVisibility === v}
                      />
                      {v.replaceAll("_", " ")}
                    </label>
                  ))}
                </div>
              </Field>
            </div>
          </section>

          {/* Contact & context */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Contact &amp; context</h2>
            <div className={styles.fields}>
              <Field label="Contact email" error={errors.contactEmail}>
                <input type="email" name="contactEmail" defaultValue={submission.contactEmail} />
              </Field>
              <Field label="Website" error={errors.websiteUrl}>
                <input type="url" name="websiteUrl" defaultValue={submission.websiteUrl} placeholder="https://" />
              </Field>
              <Field label="Submitter relationship" error={errors.submitterRelationship}>
                <input type="text" name="submitterRelationship" defaultValue={submission.submitterRelationship} />
              </Field>
              <Field label="Source URL" error={errors.sourceUrl}>
                <input type="url" name="sourceUrl" defaultValue={submission.sourceUrl ?? ""} placeholder="https://" />
              </Field>
              <Field label="Supporting note" error={errors.evidence}>
                <textarea name="supportingNote" rows={4} defaultValue={submission.supportingNote ?? ""} />
              </Field>
            </div>
          </section>

          {/* Photos */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Photos</h2>
            {photos.length > 0 && (
              <div className={styles.photoList}>
                {photos.map((photo) => (
                  <div key={photo.id} className={styles.photoItem}>
                    {photo.signedUrl && (
                      <img src={photo.signedUrl} alt={photo.originalName} />
                    )}
                    <label>
                      <input type="checkbox" name="removePhoto" value={photo.id} />
                      Remove
                    </label>
                  </div>
                ))}
              </div>
            )}
            <label className={styles.upload}>
              Add photos
              <input
                type="file"
                name="photos"
                accept="image/jpeg,image/png,image/webp"
                multiple
              />
            </label>
          </section>

          <div className={styles.actions}>
            <button type="submit" className={styles.saveBtn}>Save changes</button>
            <Link to={localizedPath(cancelPath)} className={styles.cancelLink}>
              {cancelPath === "/review" ? "Back to review" : "Back to profile"}
            </Link>
          </div>
        </Form>
      </main>
    </div>
  );
}
