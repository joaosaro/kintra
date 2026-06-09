# Predefined Organization Tags Design

## Goal

Replace the current single primary category and broad category list with a
multi-select set of 22 predefined organization tags. Use the same translated,
controlled vocabulary for organization discovery and community submissions.

## Vocabulary

Store stable lowercase kebab-case keys and translate their labels in the
application:

| Key | English label | Portuguese label |
| --- | --- | --- |
| `family-friendly` | Family-friendly | Adequado para famílias |
| `children` | Children | Crianças |
| `elderly` | Elderly | Pessoas idosas |
| `accessible` | Accessible | Acessível |
| `lgbtqia-plus` | LGBTQIA+ | LGBTQIA+ |
| `migrant-friendly` | Migrant-friendly | Acolhe migrantes |
| `english-speaking` | English-speaking | Atendimento em inglês |
| `portuguese-speaking` | Portuguese-speaking | Atendimento em português |
| `women-led` | Women-led | Liderado por mulheres |
| `open-to-new-members` | Open to new members | Aberto a novos membros |
| `online` | Online | Online |
| `in-person` | In-person | Presencial |
| `recurring-events` | Recurring events | Eventos recorrentes |
| `mutual-aid` | Mutual aid | Apoio mútuo |
| `workshops` | Workshops | Workshops |
| `advocacy` | Advocacy | Defesa de causas |
| `non-political` | Non-political | Não político |
| `faith-based` | Faith-based | De base religiosa |
| `cooperative` | Cooperative | Cooperativa |
| `informal-collective` | Informal collective | Coletivo informal |
| `registered-association` | Registered association | Associação registada |
| `ipss` | IPSS | IPSS |

`IPSS` means *Instituição Particular de Solidariedade Social* and remains the
display label in both languages.

## Data Model

Organizations use `categories text[]` as the canonical array of predefined tag
keys. Remove `primary_category`; an organization may have any number of tags
and no tag is treated as more important than another.

Keep the existing free-form organization `tags` field as descriptive profile
metadata. It is not part of this controlled vocabulary and is not exposed by
the category filter.

Submissions also use only `categories text[]`. Remove the legacy singular
`category` field and require at least one predefined tag before a submission
can be sent for review. Drafts may temporarily have no selected tags.

Database constraints reject values outside the predefined key list. The
application validates against the same list before writing, while the database
remains the final integrity boundary.

## Existing Data

Add a forward migration instead of rewriting previously applied migrations.
The migration:

1. removes category constraints that refer to the old keys;
2. maps existing organization and submission values to suitable predefined
   tags;
3. removes values that cannot be mapped safely;
4. drops singular category columns;
5. adds array constraints that permit only predefined keys; and
6. updates submission completeness checks to require a non-empty array.

Use conservative mappings:

- culture or education -> `workshops` when the record describes workshops;
- environment, housing, health, or community support -> `advocacy` or
  `mutual-aid` only when supported by the record;
- food cooperatives -> `cooperative`;
- mobility workshops -> `workshops`;
- records with a physical venue -> `in-person`.

Migration SQL should map the known seeded records explicitly. It must not infer
sensitive attributes such as LGBTQIA+ focus, faith, political status,
accessibility, or audience from names or descriptions.

Nested profile JSON that currently uses old category keys only for decorative
color receives neutral styling and no longer participates in the category type
system.

## Application Model

Define one `CategoryKey` union and one ordered category metadata collection
containing all 22 keys, translation labels, and visual tones. Derive selection,
validation, and filtering behavior from that collection to avoid parallel
hard-coded lists.

Remove `primaryCategory` from organization summary and detail types. Components
receive `categories: CategoryKey[]` and resolve translated labels at render
time. Database mapping validates or narrows returned strings before exposing
them as category keys.

The existing custom-category path in the submission combobox is removed.
Users can search, select, and remove only predefined translated options.

## Discovery

The discovery filter initially selects one tag at a time. An organization
matches when its `categories` array contains the selected key. Clearing the
filter shows all organizations.

Search includes translated tag labels in addition to organization text, so a
search for either the current English or Portuguese display term can find a
matching organization.

Organization result rows and profiles display all selected tags as translated
labels. Category visuals use a restrained repeating palette and a neutral
generic mark; the taxonomy is too large and heterogeneous for a unique,
semantically reliable icon per tag. Map markers use the first tag's tone only
as a stable visual accent, not as an indication of priority. Organizations
without tags use the neutral fallback tone.

## Validation And Errors

Submission validation:

- removes duplicate selections while preserving vocabulary order;
- rejects unknown or custom values;
- permits an empty array when saving a draft;
- requires at least one value when submitting for review; and
- returns the existing localized category error for an empty final selection.

Invalid category data returned by the database is ignored at the mapping
boundary rather than rendered as untranslated user-facing text. A record with
no valid tags remains displayable with neutral styling.

## Testing

Add focused tests before implementation for:

- the exact ordered vocabulary and translated labels;
- submission parsing rejecting custom values and removing duplicates;
- final submission validation requiring at least one tag;
- organization mapping without `primaryCategory`;
- discovery matching any selected array member;
- translated category rendering in English and Portuguese;
- neutral rendering for organizations without valid tags; and
- migration constraints rejecting unknown array values.

Run the focused tests during the red-green cycle, then run the full test suite,
typecheck, and production build.

## Out Of Scope

This change does not add custom tags, automatic translation, multi-tag
intersection filters, tag administration, or machine-generated category
suggestions. Custom tags can be reconsidered when there is a moderation and
translation workflow that guarantees labels in every supported locale.
