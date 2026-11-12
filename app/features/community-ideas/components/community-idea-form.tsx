import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Button, ButtonLink } from "~/components/ui/button";
import { LegalLinks } from "~/features/legal/components/legal-links";
import { useCategories } from "~/lib/categories/use-categories";
import {
  communityIdeaOrganizerVisibilities,
  communityIdeaParticipationTypes,
} from "~/lib/community-ideas/types";
import {
  getCommunityIdeaParticipationLabel,
  getCommunityIdeaTypeLabel,
} from "~/lib/community-ideas/validation";
import { useLocalizedPath } from "~/lib/i18n-react";
import { organizationTypes } from "~/lib/organizations/types";

import * as styles from "./community-ideas.css";

import type { CommunityIdeaFormValues } from "~/lib/community-ideas/types";
import type { CommunityIdeaFormErrors } from "~/lib/community-ideas/validation";
import type { LocationCityOption } from "~/lib/locations/location-taxonomy";
import type en from "~/locales/en";

type TKey = keyof typeof en;

const defaultValues: CommunityIdeaFormValues = {
  category: "other",
  city: "",
  description: "",
  ideaType: "initiative",
  neighborhood: "",
  organizerVisibility: "members",
  participationNeeds: [],
  summary: "",
  title: "",
};

export function CommunityIdeaForm({
  errors,
  locationOptions,
  mode,
  values,
}: {
  errors?: CommunityIdeaFormErrors;
  locationOptions: LocationCityOption[];
  mode: "create" | "edit";
  values?: CommunityIdeaFormValues;
}) {
  const { t } = useTranslation();
  const categories = useCategories();
  const localizedPath = useLocalizedPath();
  const formValues = values ?? defaultValues;
  const [selectedCity, setSelectedCity] = useState(formValues.city);
  const [selectedNeighborhood, setSelectedNeighborhood] = useState(formValues.neighborhood);
  const selectedCityOption = locationOptions.find((option) => option.key === selectedCity);
  const neighborhoodOptions = selectedCityOption?.neighborhoods ?? [];
  const selectedNeighborhoodIsValid =
    !selectedNeighborhood || neighborhoodOptions.includes(selectedNeighborhood);

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>{t("Community Ideas")}</p>
            <h1>{mode === "create" ? t("Start a community idea") : t("Edit community idea")}</h1>
            <p>
              {t("Describe what should exist, where it could happen, and how others can help.")}
            </p>
          </div>
          <ButtonLink to={localizedPath("/ideas")}>{t("Back to ideas")}</ButtonLink>
        </header>

        {errors?.form ? <p className={styles.dangerNotice}>{t(errors.form as TKey)}</p> : null}

        <Form className={styles.form} method="post">
          <div className={styles.field}>
            <label htmlFor="title">{t("Idea title")}</label>
            <input id="title" name="title" defaultValue={formValues.title} maxLength={120} />
            {errors?.title ? <p className={styles.error}>{t(errors.title as TKey)}</p> : null}
          </div>

          <div className={styles.field}>
            <label htmlFor="summary">{t("Short summary")}</label>
            <textarea
              id="summary"
              name="summary"
              defaultValue={formValues.summary}
              maxLength={240}
            />
            <p className={styles.hint}>{t("Use one or two sentences people can scan quickly.")}</p>
            {errors?.summary ? <p className={styles.error}>{t(errors.summary as TKey)}</p> : null}
          </div>

          <div className={styles.field}>
            <label htmlFor="description">{t("Full description")}</label>
            <textarea
              id="description"
              name="description"
              defaultValue={formValues.description}
              maxLength={4000}
            />
            {errors?.description ? (
              <p className={styles.error}>{t(errors.description as TKey)}</p>
            ) : null}
          </div>

          <div className={styles.field}>
            <label htmlFor="ideaType">{t("Idea type")}</label>
            <select id="ideaType" name="ideaType" defaultValue={formValues.ideaType}>
              {organizationTypes.map((ideaType) => (
                <option key={ideaType} value={ideaType}>
                  {t(getCommunityIdeaTypeLabel(ideaType) as TKey)}
                </option>
              ))}
            </select>
            <p className={styles.hint}>
              {t(
                "Ideas with a space need a recognizable place. Ideas without a fixed space are organized around a purpose, area, or participation path.",
              )}
            </p>
          </div>

          <div className={styles.field}>
            <label htmlFor="category">{t("Category")}</label>
            <select id="category" name="category" defaultValue={formValues.category}>
              {categories.list.map((category) => (
                <option key={category.key} value={category.key}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="city">{t("City")}</label>
            <select
              id="city"
              name="city"
              value={selectedCity}
              onChange={(event) => {
                setSelectedCity(event.target.value);
                setSelectedNeighborhood("");
              }}
            >
              <option value="">{t("Not specified")}</option>
              {locationOptions.map((city) => (
                <option key={city.key} value={city.key}>
                  {city.label}
                </option>
              ))}
            </select>
            {errors?.city ? <p className={styles.error}>{t(errors.city as TKey)}</p> : null}
          </div>

          <div className={styles.field}>
            <label htmlFor="neighborhood">{t("Neighborhood")}</label>
            <select
              id="neighborhood"
              name="neighborhood"
              value={selectedNeighborhoodIsValid ? selectedNeighborhood : ""}
              onChange={(event) => setSelectedNeighborhood(event.target.value)}
              disabled={!selectedCity || neighborhoodOptions.length === 0}
            >
              <option value="">{t("City-wide")}</option>
              {neighborhoodOptions.map((neighborhood) => (
                <option key={neighborhood} value={neighborhood}>
                  {neighborhood}
                </option>
              ))}
            </select>
            {errors?.neighborhood ? (
              <p className={styles.error}>{t(errors.neighborhood as TKey)}</p>
            ) : null}
          </div>

          <div className={styles.field}>
            <label>{t("What this idea needs")}</label>
            <div className={styles.checkGrid}>
              {communityIdeaParticipationTypes.map((type) => (
                <label className={styles.checkbox} key={type}>
                  <input
                    type="checkbox"
                    name="participationNeeds"
                    value={type}
                    defaultChecked={formValues.participationNeeds.includes(type)}
                  />
                  {t(getCommunityIdeaParticipationLabel(type) as TKey)}
                </label>
              ))}
            </div>
            {errors?.participationNeeds ? (
              <p className={styles.error}>{t(errors.participationNeeds as TKey)}</p>
            ) : null}
          </div>

          <div className={styles.field}>
            <label htmlFor="organizerVisibility">{t("Organizer visibility")}</label>
            <select
              id="organizerVisibility"
              name="organizerVisibility"
              defaultValue={formValues.organizerVisibility}
            >
              {communityIdeaOrganizerVisibilities.map((visibility) => (
                <option key={visibility} value={visibility}>
                  {t(visibility === "public" ? "Public" : "Members only")}
                </option>
              ))}
            </select>
          </div>

          <label className={styles.checkbox}>
            <input name="ageConfirmation" type="checkbox" value="yes" required />
            {t("I confirm I am at least 18 and will not post for someone under 18.")}
          </label>
          <p className={styles.hint}>
            {t("Kintrae does not collect government ID for this check by default.")}
          </p>
          {errors?.ageConfirmation ? (
            <p className={styles.error}>{t(errors.ageConfirmation as TKey)}</p>
          ) : null}

          <LegalLinks pages={["privacy", "terms", "reporting"]} />
          <Button type="submit" variant="primary">
            {mode === "create" ? t("Publish idea") : t("Save idea")}
          </Button>
        </Form>
      </main>
    </div>
  );
}
