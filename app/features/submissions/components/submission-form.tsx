import { Form, Link } from "react-router";
import { SiteHeader } from "~/components/ui/site-header";
import { categories } from "~/lib/organizations/fixtures";
import type {
  SubmissionFormValues,
  SubmissionPhoto,
} from "~/lib/submissions/types";
import type { SubmissionErrors } from "~/lib/submissions/validation";
import * as styles from "./submission-form.css";

const emptyValues: SubmissionFormValues = {
  address: "",
  category: null,
  contactEmail: "",
  description: "",
  latitude: null,
  locationVisibility: null,
  longitude: null,
  name: "",
  neighborhood: "",
  sourceUrl: null,
  submitterRelationship: "",
  supportingNote: null,
  websiteUrl: "",
};

function ErrorText({ children }: { children?: string }) {
  return children ? (
    <span className={styles.error} role="alert">
      {children}
    </span>
  ) : null;
}

export function SubmissionForm({
  errors = {},
  photos = [],
  values = emptyValues,
}: {
  errors?: SubmissionErrors;
  photos?: SubmissionPhoto[];
  values?: SubmissionFormValues;
}) {
  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Community knowledge</p>
          <h1 className={styles.title}>
            Submit a community group or initiative
          </h1>
          <p className={styles.description}>
            Share what you know. Every submission is reviewed before it can
            affect Kintra&apos;s public listings.
          </p>
        </header>

        <Form method="post" encType="multipart/form-data" className={styles.form}>
          {errors.form && <p className={styles.formError}>{errors.form}</p>}

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>01</span>
              <div>
                <h2>About the group</h2>
                <p>Basic information people will use to understand it.</p>
              </div>
            </div>
            <div className={styles.fields}>
              <label className={styles.field}>
                <span>Name</span>
                <input name="name" defaultValue={values.name} />
                <ErrorText>{errors.name}</ErrorText>
              </label>
              <label className={styles.field}>
                <span>Description</span>
                <textarea
                  name="description"
                  rows={6}
                  defaultValue={values.description}
                />
                <ErrorText>{errors.description}</ErrorText>
              </label>
              <label className={styles.field}>
                <span>Category</span>
                <select name="category" defaultValue={values.category ?? ""}>
                  <option value="">Choose a category</option>
                  {categories.map((category) => (
                    <option key={category.key} value={category.key}>
                      {category.label}
                    </option>
                  ))}
                </select>
                <ErrorText>{errors.category}</ErrorText>
              </label>
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>02</span>
              <div>
                <h2>Place and privacy</h2>
                <p>
                  Choose how precisely the location may eventually be shown.
                </p>
              </div>
            </div>
            <div className={styles.fields}>
              <label className={styles.field}>
                <span>Neighborhood</span>
                <input
                  name="neighborhood"
                  defaultValue={values.neighborhood}
                />
                <ErrorText>{errors.neighborhood}</ErrorText>
              </label>
              <label className={styles.field}>
                <span>Address</span>
                <input name="address" defaultValue={values.address} />
              </label>
              <fieldset className={styles.fieldset}>
                <legend>Location privacy</legend>
                <label>
                  <input
                    type="radio"
                    name="locationVisibility"
                    value="exact"
                    defaultChecked={values.locationVisibility === "exact"}
                  />
                  Exact address
                </label>
                <label>
                  <input
                    type="radio"
                    name="locationVisibility"
                    value="approximate"
                    defaultChecked={values.locationVisibility === "approximate"}
                  />
                  Approximate location
                </label>
                <label>
                  <input
                    type="radio"
                    name="locationVisibility"
                    value="neighborhood_only"
                    defaultChecked={
                      values.locationVisibility === "neighborhood_only"
                    }
                  />
                  Neighborhood only
                </label>
                <ErrorText>
                  {errors.locationVisibility ?? errors.location}
                </ErrorText>
              </fieldset>
              <div className={styles.coordinates}>
                <label className={styles.field}>
                  <span>Latitude</span>
                  <input
                    name="latitude"
                    inputMode="decimal"
                    defaultValue={values.latitude ?? ""}
                  />
                  <ErrorText>{errors.latitude}</ErrorText>
                </label>
                <label className={styles.field}>
                  <span>Longitude</span>
                  <input
                    name="longitude"
                    inputMode="decimal"
                    defaultValue={values.longitude ?? ""}
                  />
                  <ErrorText>{errors.longitude}</ErrorText>
                </label>
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>03</span>
              <div>
                <h2>Contact and context</h2>
                <p>Help reviewers verify the information.</p>
              </div>
            </div>
            <div className={styles.fields}>
              <label className={styles.field}>
                <span>Contact email</span>
                <input
                  name="contactEmail"
                  type="email"
                  defaultValue={values.contactEmail}
                />
                <ErrorText>{errors.contactEmail}</ErrorText>
              </label>
              <label className={styles.field}>
                <span>Website</span>
                <input
                  name="websiteUrl"
                  type="url"
                  placeholder="https://"
                  defaultValue={values.websiteUrl}
                />
                <ErrorText>{errors.websiteUrl}</ErrorText>
              </label>
              <label className={styles.field}>
                <span>Your relationship to this group or initiative</span>
                <input
                  name="submitterRelationship"
                  defaultValue={values.submitterRelationship}
                />
                <ErrorText>{errors.submitterRelationship}</ErrorText>
              </label>
              <label className={styles.field}>
                <span>Source URL</span>
                <input
                  name="sourceUrl"
                  type="url"
                  placeholder="https://"
                  defaultValue={values.sourceUrl ?? ""}
                />
                <ErrorText>{errors.sourceUrl}</ErrorText>
              </label>
              <label className={styles.field}>
                <span>Supporting note</span>
                <textarea
                  name="supportingNote"
                  rows={4}
                  defaultValue={values.supportingNote ?? ""}
                />
                <ErrorText>{errors.evidence}</ErrorText>
              </label>
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>04</span>
              <div>
                <h2>Photos</h2>
                <p>Optional. Add up to three JPEG, PNG, or WebP images.</p>
              </div>
            </div>
            {photos.length > 0 && (
              <div className={styles.photoList}>
                {photos.map((photo) => (
                  <label key={photo.id} className={styles.photo}>
                    {photo.signedUrl && (
                      <img src={photo.signedUrl} alt="" />
                    )}
                    <span>{photo.originalName}</span>
                    <span>
                      <input
                        type="checkbox"
                        name="removePhoto"
                        value={photo.id}
                      />
                      Remove
                    </span>
                  </label>
                ))}
              </div>
            )}
            <label className={styles.upload}>
              <span>Choose photos</span>
              <input
                type="file"
                name="photos"
                accept="image/jpeg,image/png,image/webp"
                multiple
              />
            </label>
          </section>

          <div className={styles.actions}>
            <button type="submit" name="intent" value="draft">
              Save draft
            </button>
            <button
              className={styles.primary}
              type="submit"
              name="intent"
              value="submit"
            >
              Submit for review
            </button>
            <Link to="/submissions">Cancel</Link>
          </div>
        </Form>
      </main>
    </div>
  );
}
