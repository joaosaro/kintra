# Outreach Email Rules

Status: proposed policy; Portuguese counsel validation open
Version: 2026-12-28
Owner: outreach lead
Review: monthly while outreach is active

These rules apply when a person at Kintrae writes to community representatives.
They cover one-to-one emails only, never bulk sending. The public version is the
community contact policy at `/:language/legal/outreach`.

## Two kinds of message

| Kind                | What it covers                                                                                               | Proposed basis                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Service message     | Checking or correcting a listing, following up on a submission or claim, helping a representative manage it  | GDPR 6(1)(b) where the person asked for the service; otherwise 6(1)(f), accurate directory |
| Optional invitation | Sharing the page, inviting members to indicate their connection, taking part, being featured on social media | See the recipient table below                                                              |

A service message contains no invitation. A message that mixes both follows the
optional-invitation rules, so send them separately.

## Who may receive an optional invitation

| Recipient                                                     | Rule                                                        |
| ------------------------------------------------------------- | ----------------------------------------------------------- |
| Organisation with legal personality, at its own address       | 6(1)(f); allowed until it refuses. Lei 41/2004 art. 13-A(2) |
| A person's own or named address, including a representative's | Prior express consent only. Lei 41/2004 art. 13-A(1)        |
| Informal group without legal personality                      | Treat as a person                                           |
| Unsure                                                        | Treat as a person                                           |

Before inviting an organisation, consult the Direção-Geral do Consumidor list of
legal persons who refuse direct marketing (Lei 41/2004 art. 13-B(2) and (5),
updated monthly and provided on request). **Until Kintrae has obtained the list,
send no unrequested optional invitations.** The public policy does not mention
the list check yet; add it once the check is in operation.

Consent means an active, specific and informed agreement from the person, for
example a written request to be featured. Record who, when, the wording and the
channel. Silence, an account, accepting the terms or uploading a photo is not
consent. Do not send an email whose purpose is to ask for marketing consent until
counsel has answered whether that is itself direct marketing.

## Member preferences

Representatives with an account choose in profile settings. `reminders`
(completion reminders, on by default, GDPR 6(1)(f) with opt-out) may only point
out what is missing: no sharing or social media asks. `invitations` (off by
default) is the consent for optional invitations to that member. A refusal
received by email wins over a switch that is still on: add it to the suppression
register.

Before writing to a person, run this in the Supabase SQL editor:

```sql
with input(address) as (values ('name@example.org')),
account as (
  select u.id from auth.users u, input where lower(u.email) = lower(input.address)
),
member as (
  select account.id,
    exists (select 1 from public.spaces_representatives r where r.user_id = account.id)
      or exists (select 1 from public.initiatives_representatives r where r.user_id = account.id)
      as represents
  from account
),
latest as (
  select distinct on (e.kind) e.kind, e.enabled
  from public.contact_preference_events e
  join account on account.id = e.user_id
  order by e.kind, e.created_at desc
)
select
  input.address,
  case
    when member.id is null then 'no account'
    when not member.represents then 'account, not a representative'
    else 'representative'
  end as status,
  case when member.represents then
    coalesce((select enabled from latest where kind = 'reminders'), true)
  end as reminders,
  case when member.represents then
    coalesce((select enabled from latest where kind = 'invitations'), false)
  end as invitations
from input
left join member on true;
```

Check the suppression register whatever the result: someone who refused by email
may still show a switch that is on. Empty `reminders` and `invitations` are not
permission: follow the recipient table above. A community's contact address may
differ from its representative's account address.

## Classification before sending

Record for each contact:

- source URL or source note;
- recipient: organisation with legal personality, person, or informal group;
- message kind: service message or optional invitation;
- consent evidence, when consent is required;
- last contact date, follow-up date, and objection status.

In `docs/outreach/associations-outreach.csv`, `civic_research` and
`service_communication` are service messages only when the message is limited to
verification or correction. `marketing` is an optional invitation.

## Message rules

- Say who is writing, for Kintrae, and why.
- Send from a `kintrae.org` address whose replies are read.
- Send individually, or hide recipients from one another.
- Every message, service or optional, says how to stop, for example: "Se não
  quiser receber mais mensagens destas, responda a este email."
- Do not include sensitive inferences, hidden-location details, affiliation
  claims, or special-category information.
- Keep it short and proportionate to the directory purpose.

## Photos and social media

The upload confirmation covers the directory. Before featuring a community on
Kintrae's social media, obtain separate permission that names the photos and the
channels, and confirm that identifiable people agreed (Código Civil art. 79).
A community page's photo or logo is also its link-preview image.

## Objections and suppression

Honour a refusal before the next send. Refusing optional invitations needs no
reason and never affects the listing. Keep the smallest suppression record:
normalized address or domain, reason if given, date, and source. Do not keep the
message thread longer than needed unless there is a legal or safety reason.

Use `docs/outreach/suppression-register.template.csv` as the private register
shape. The template row must not be treated as a real suppression record.

Unanswered contact details are deleted or reviewed after six months. Outreach
history and suppression records follow the retention register.

## Legal position and open questions

Sources read on 2026-12-28:

- [Lei n.º 46/2012](https://files.dre.pt/1s/2012/08/16700/0481304826.pdf), which
  added arts. 13-A and 13-B to Lei n.º 41/2004 and revoked art. 22 of
  Decreto-Lei n.º 7/2004. Later amendments were not checked.
- [Decreto-Lei n.º 7/2004](https://diariodarepublica.pt/redirect/LinkAntigo.aspx?referencia=20040034),
  2004 wording of art. 20. The current consolidated wording was not verified.
- [CNPD Diretriz 1/2022](https://www.cnpd.pt/decisoes/diretrizes/) on electronic
  direct marketing. It does not cover legal persons and is framed around
  customers, products and services.

Questions for Portuguese counsel:

1. Are Kintrae's invitations "marketing direto" under Lei 41/2004? Art. 20(1)(b)
   of Decreto-Lei 7/2004 says messages promoting ideas, principles, initiatives
   or institutions are not network advertising communication. That alone does not
   remove art. 13-A, so these rules do not rely on it.
2. Is legal personality the right line? How should an organisation's address at a
   consumer provider, or a role address, be classified?
3. May an account-holding representative receive invitations at their own address
   on any basis other than consent?
4. How may consent be requested and evidenced?
5. Is an unrequested request to check a listing a service message?
