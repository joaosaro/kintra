import { expect, test, type Page } from "@playwright/test";

import {
  cleanupE2eData,
  createE2eUser,
  deleteE2eUser,
  e2eEmail,
  getAdminClient,
  seedApprovedOrganization,
  seedPendingSubmission,
  signInE2eUser,
  uniqueE2eId,
} from "./helpers/supabase-e2e";

import type { SupabaseClient } from "@supabase/supabase-js";

test.describe("authenticated critical paths", () => {
  test.describe.configure({ mode: "serial" });

  let admin: SupabaseClient;
  let cleanupIds: string[] = [];
  let userIds: string[] = [];

  test.beforeEach(() => {
    admin = getAdminClient();
    cleanupIds = [];
    userIds = [];
  });

  test.afterEach(async () => {
    for (const id of cleanupIds.reverse()) {
      await cleanupE2eData(admin, id);
    }

    for (const userId of userIds.reverse()) {
      await deleteE2eUser(admin, userId);
    }
  });

  async function createUser(role: "member" | "curator" | "admin", id: string) {
    const user = await createE2eUser(admin, {
      email: e2eEmail(id, role),
      name: `Kintrae ${role} ${id}`,
      role,
    });
    userIds.push(user.id);

    return user;
  }

  async function submitMinimalContribution(page: Page, name: string) {
    await page.goto("/en/submissions/new");

    await expect(
      page.getByRole("heading", { name: "Submit a community group or initiative" }),
    ).toBeVisible();
    await page.getByLabel("Space").check();
    await page.getByLabel("Organization name").fill(name);
    await page.getByLabel("Description", { exact: true }).fill(`${name} full description`);
    await page.getByRole("button", { name: "Submit for review" }).click();
  }

  async function openSavedPageUntil(
    page: Page,
    predicate: () => Promise<boolean>,
    timeout = 10_000,
  ) {
    await expect
      .poll(
        async () => {
          await page.goto("/en/saved");

          return predicate();
        },
        { timeout },
      )
      .toBe(true);
  }

  async function expectCanSaveAndUnsaveOrganization(
    page: Page,
    organization: { slug: string },
    visibleName: string,
  ) {
    await page.goto(`/en/organizations/${organization.slug}`);
    await expect(page.getByRole("heading", { name: visibleName })).toBeVisible();
    const saveResponse = page.waitForResponse(
      (response) =>
        response.request().method() === "POST" &&
        response.url().includes(`/en/organizations/${organization.slug}`),
    );
    await page.getByRole("button", { name: "Save" }).click();
    const saveResult = await saveResponse;
    expect(saveResult.ok()).toBe(true);
    await expect(page.getByRole("button", { name: "Saved" })).toBeVisible();

    await openSavedPageUntil(page, async () => {
      await expect(page.getByRole("heading", { name: "Saved", exact: true })).toBeVisible();

      return (await page.getByRole("link", { name: new RegExp(visibleName) }).count()) > 0;
    });
    const unsaveResponse = page.waitForResponse(
      (response) =>
        response.request().method() === "POST" &&
        response.url().includes(`/en/organizations/${organization.slug}`),
    );
    await page.getByRole("button", { name: "Remove from saved" }).click();
    const unsaveResult = await unsaveResponse;
    expect(unsaveResult.ok()).toBe(true);
    await openSavedPageUntil(page, async () => {
      return (await page.getByText("No saved organizations yet.").count()) > 0;
    });
  }

  async function seedMemberAffiliation({
    organizationId,
    relationship,
    userId,
    visibility,
  }: {
    organizationId: string;
    relationship: "member" | "supporter";
    userId: string;
    visibility: "organization_page" | "private";
  }) {
    const { error } = await admin.from("spaces_member_affiliations").insert({
      relationship,
      space_id: organizationId,
      user_id: userId,
      visibility,
    });

    if (error) {
      throw new Error(`Unable to seed member affiliation: ${error.message}`);
    }
  }

  test("P1 member can access their profile page", async ({ browser }) => {
    const id = uniqueE2eId("profile");
    const member = await createUser("member", id);
    const context = await browser.newContext();
    await signInE2eUser(context, member.email);
    const page = await context.newPage();

    await page.goto("/en/profile");

    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { name: "Profile" })).toBeVisible();
    await expect(main.getByText(member.name)).toBeVisible();
    await expect(main.getByText(member.email)).toBeVisible();
    await expect(main.getByText("Member", { exact: true })).toBeVisible();
    await expect(page.getByText("An unexpected error occurred.")).toHaveCount(0);

    await context.close();
  });

  test("P1 member can save, revisit, and unsave an organization", async ({ browser }) => {
    const id = uniqueE2eId("saved");
    cleanupIds.push(id);
    const member = await createUser("member", id);
    const curator = await createUser("curator", `${id}-curator`);
    const organization = await seedApprovedOrganization(admin, {
      approverEmail: curator.email,
      name: `${id} Saved Organization`,
      slug: `${id}-saved-organization`,
      submitterEmail: member.email,
      submitterId: member.id,
    });
    const context = await browser.newContext();
    await signInE2eUser(context, member.email);
    const page = await context.newPage();

    await expectCanSaveAndUnsaveOrganization(page, organization, `${id} Saved Organization`);

    await context.close();
  });

  test("P1 organization connection visibility follows audience permissions", async ({
    browser,
  }) => {
    const id = uniqueE2eId("affiliations");
    cleanupIds.push(id);
    const owner = await createUser("member", `${id}-owner`);
    const member = await createUser("member", id);
    const privateMember = await createUser("member", `${id}-private`);
    const curator = await createUser("curator", id);
    const organization = await seedApprovedOrganization(admin, {
      approverEmail: curator.email,
      name: `${id} Connected Organization`,
      ownerUserId: owner.id,
      slug: `${id}-connected-organization`,
      submitterEmail: member.email,
      submitterId: member.id,
    });
    await seedMemberAffiliation({
      organizationId: organization.id,
      relationship: "member",
      userId: member.id,
      visibility: "organization_page",
    });
    await seedMemberAffiliation({
      organizationId: organization.id,
      relationship: "supporter",
      userId: privateMember.id,
      visibility: "private",
    });

    const publicContext = await browser.newContext();
    const publicPage = await publicContext.newPage();
    await publicPage.goto(`/en/organizations/${organization.slug}`);
    await expect(
      publicPage.getByRole("heading", { name: `${id} Connected Organization` }),
    ).toBeVisible();
    await expect(publicPage.getByRole("heading", { name: /people are connected here/i })).toHaveCount(
      0,
    );
    await expect(publicPage.getByText("People connected here")).toHaveCount(0);

    const memberContext = await browser.newContext();
    await signInE2eUser(memberContext, member.email);
    const memberPage = await memberContext.newPage();
    await memberPage.goto(`/en/organizations/${organization.slug}`);
    await expect(
      memberPage.getByRole("heading", { name: "1 connected" }),
    ).toBeVisible();
    await expect(memberPage.getByText("Member · 1")).toBeVisible();
    await expect(memberPage.getByText("Supporter · 1")).toHaveCount(0);
    await expect(memberPage.getByText(member.name)).toBeVisible();
    await expect(memberPage.getByText(privateMember.name)).toHaveCount(0);

    const ownerContext = await browser.newContext();
    await signInE2eUser(ownerContext, owner.email);
    const ownerPage = await ownerContext.newPage();
    await ownerPage.goto(`/en/organizations/${organization.slug}`);
    await expect(
      ownerPage.getByRole("heading", { name: "2 connected" }),
    ).toBeVisible();
    await expect(ownerPage.getByText("Member · 1")).toBeVisible();
    await expect(ownerPage.getByText("Supporter · 1")).toBeVisible();
    await expect(ownerPage.getByText(member.name)).toBeVisible();
    await expect(ownerPage.getByText(privateMember.name)).toBeVisible();

    const curatorContext = await browser.newContext();
    await signInE2eUser(curatorContext, curator.email);
    const curatorPage = await curatorContext.newPage();
    await curatorPage.goto(`/en/organizations/${organization.slug}`);
    await expect(
      curatorPage.getByRole("heading", { name: "2 connected" }),
    ).toBeVisible();
    await expect(curatorPage.getByText("Member · 1")).toBeVisible();
    await expect(curatorPage.getByText("Supporter · 1")).toBeVisible();
    await expect(curatorPage.getByText(member.name)).toBeVisible();
    await expect(curatorPage.getByText(privateMember.name)).toBeVisible();

    await publicContext.close();
    await memberContext.close();
    await ownerContext.close();
    await curatorContext.close();
  });

  test("P1 member can save, revisit, and unsave an initiative", async ({ browser }) => {
    const id = uniqueE2eId("saved-initiative");
    cleanupIds.push(id);
    const member = await createUser("member", id);
    const curator = await createUser("curator", `${id}-curator`);
    const initiative = await seedApprovedOrganization(admin, {
      approverEmail: curator.email,
      name: `${id} Saved Initiative`,
      organizationType: "initiative",
      slug: `${id}-saved-initiative`,
      submitterEmail: member.email,
      submitterId: member.id,
    });
    const context = await browser.newContext();
    await signInE2eUser(context, member.email);
    const page = await context.newPage();

    await expectCanSaveAndUnsaveOrganization(page, initiative, `${id} Saved Initiative`);

    await context.close();
  });

  test("P2 contributor can submit, edit, and delete a pending contribution", async ({
    browser,
  }) => {
    const id = uniqueE2eId("submission");
    cleanupIds.push(id);
    const member = await createUser("member", id);
    const context = await browser.newContext();
    await signInE2eUser(context, member.email);
    const page = await context.newPage();
    const originalName = `${id} Pending Contribution`;
    const updatedName = `${id} Updated Contribution`;

    await submitMinimalContribution(page, originalName);

    await expect(page).toHaveURL(/\/en\/submissions\/[^/?]+\?submitted=1$/);
    await expect(page.getByRole("heading", { name: originalName })).toBeVisible();
    await expect(page.getByText("Under review", { exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Edit submission" }).click();
    await page.getByLabel("Organization name").fill(updatedName);
    await page.getByRole("button", { name: "Submit for review" }).click();

    await expect(page).toHaveURL(/\/en\/submissions\/[^/?]+\?updated=1$/);
    await expect(page.getByRole("heading", { name: updatedName })).toBeVisible();
    await page.goto("/en/submissions");
    await expect(page.getByRole("heading", { name: updatedName })).toBeVisible();
    await page.getByRole("button", { name: "Delete submission" }).click();
    await expect(page.getByText("No submissions yet")).toBeVisible();

    await context.close();
  });

  test("P3 curator can approve/reject submissions and public location privacy is respected", async ({
    browser,
  }) => {
    const id = uniqueE2eId("review");
    cleanupIds.push(id);
    const member = await createUser("member", id);
    const curator = await createUser("curator", id);
    const approved = await seedPendingSubmission({
      name: `${id} Approval Candidate`,
      slug: `${id}-approval-candidate`,
      submitterEmail: member.email,
      submitterId: member.id,
    });
    const rejected = await seedPendingSubmission({
      name: `${id} Rejection Candidate`,
      slug: `${id}-rejection-candidate`,
      submitterEmail: member.email,
      submitterId: member.id,
    });
    const approximate = await seedApprovedOrganization(admin, {
      approverEmail: curator.email,
      name: `${id} Approximate Location`,
      slug: `${id}-approximate-location`,
      submitterEmail: member.email,
      submitterId: member.id,
      visibility: "approximate",
    });
    const context = await browser.newContext();
    await signInE2eUser(context, curator.email);
    const page = await context.newPage();

    await page.goto("/en/review");
    await expect(page.getByRole("heading", { name: "Review queue" })).toBeVisible();
    await expect(page.getByRole("heading", { name: `${id} Approval Candidate` })).toBeVisible();
    await page
      .locator("article")
      .filter({ hasText: `${id} Approval Candidate` })
      .getByRole("button", { name: "Approve" })
      .click();
    await expect(page.getByRole("heading", { name: `${id} Approval Candidate` })).toBeHidden();

    await expect(page.getByRole("heading", { name: `${id} Rejection Candidate` })).toBeVisible();
    await page
      .locator("article")
      .filter({ hasText: `${id} Rejection Candidate` })
      .getByRole("button", { name: "Reject" })
      .click();
    await expect(page.getByRole("heading", { name: `${id} Rejection Candidate` })).toBeHidden();

    await page.goto(`/en/organizations/${approved.slug}`);
    await expect(page.getByRole("heading", { name: `${id} Approval Candidate` })).toBeVisible();
    await page.goto(`/en/organizations/${rejected.slug}`);
    await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
    await expect(page.getByText("The requested page could not be found.")).toBeVisible();

    await page.goto(`/en/organizations/${approximate.slug}`);
    await expect(page.getByRole("heading", { name: `${id} Approximate Location` })).toBeVisible();
    await expect(page.getByText("Rua E2E 10")).toHaveCount(0);
    await expect(page.getByText("1000-001 Lisbon")).toHaveCount(0);

    await context.close();
  });

  test("P4 ownership claims and admin role management work for seeded roles", async ({
    browser,
  }) => {
    const id = uniqueE2eId("operations");
    cleanupIds.push(id);
    const member = await createUser("member", id);
    const curator = await createUser("curator", id);
    const adminUser = await createUser("admin", id);
    const targetMember = await createUser("member", `${id}-target`);
    const organization = await seedApprovedOrganization(admin, {
      approverEmail: curator.email,
      name: `${id} Claimable Organization`,
      slug: `${id}-claimable-organization`,
      submitterEmail: member.email,
      submitterId: member.id,
    });

    const memberContext = await browser.newContext();
    await signInE2eUser(memberContext, member.email);
    const memberPage = await memberContext.newPage();

    await memberPage.goto(`/en/organizations/${organization.slug}/claim`);
    await expect(
      memberPage.getByRole("heading", { name: `Claim ${id} Claimable Organization` }),
    ).toBeVisible();
    await memberPage.getByLabel("Your relationship to the organization").selectOption("staff");
    await memberPage.getByLabel("Role or title").fill("Coordinator");
    await memberPage.getByLabel("Organization email").fill("claim@example.com");
    await memberPage
      .getByLabel("How can Kintrae verify your relationship?")
      .fill("E2E ownership claim verification note.");
    await memberPage.getByRole("button", { name: "Submit claim" }).click();
    await expect(memberPage).toHaveURL("/en/profile/organizations?claimed=1");
    await expect(
      memberPage.getByRole("heading", { name: `${id} Claimable Organization` }),
    ).toBeVisible();
    await expect(memberPage.getByText("pending")).toBeVisible();

    const curatorContext = await browser.newContext();
    await signInE2eUser(curatorContext, curator.email);
    const curatorPage = await curatorContext.newPage();

    await curatorPage.goto("/en/review/ownership");
    await expect(
      curatorPage.getByRole("heading", { name: `${id} Claimable Organization` }),
    ).toBeVisible();
    await curatorPage.getByRole("button", { name: "Approve ownership" }).click();
    await expect(curatorPage.getByText("No ownership claims need review.")).toBeVisible();

    await memberPage.goto("/en/profile/organizations");
    const managedOrganizationCard = memberPage
      .getByRole("article")
      .filter({ hasText: `${id} Claimable Organization` })
      .filter({ hasText: "Manage organization" });
    await expect(managedOrganizationCard.getByRole("heading")).toBeVisible();
    await expect(managedOrganizationCard.getByText("Owner")).toBeVisible();

    const adminContext = await browser.newContext();
    await signInE2eUser(adminContext, adminUser.email);
    const adminPage = await adminContext.newPage();

    await adminPage.goto(`/en/admin/users?q=${encodeURIComponent(targetMember.email)}`);
    const targetMemberRow = adminPage.getByRole("row").filter({ hasText: targetMember.email });
    await expect(targetMemberRow).toBeVisible();
    await targetMemberRow.getByRole("button", { name: "Promote to curator" }).click();
    await expect(adminPage.getByText("Role updated successfully.")).toBeVisible();
    await expect(targetMemberRow.getByText("Curator")).toBeVisible();
    adminPage.once("dialog", async (dialog) => {
      await dialog.accept();
    });
    await targetMemberRow.getByRole("button", { name: "Delete user" }).click();
    await expect(adminPage.getByText("User deleted successfully.")).toBeVisible();
    await expect(adminPage.getByRole("row").filter({ hasText: targetMember.email })).toHaveCount(0);

    await memberContext.close();
    await curatorContext.close();
    await adminContext.close();
  });
});
