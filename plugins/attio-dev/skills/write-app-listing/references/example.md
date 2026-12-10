# Example draft

Read this file before you write your first listing, for the format and the level of detail. The app and its vendor are made up.

Docs: `/share/app-listings`, `/share/listing-images`.

## The app

Acme is an invoicing tool. Its Attio app has:

- a record widget on companies, `label: "Acme invoices"`, showing each invoice's status, amount and due date
- a record action on deals, `label: "Create Acme invoice"`, whose dialog creates a draft invoice in Acme
- a step block, `title: "Create Acme invoice"`, and a trigger block, `title: "Acme invoice paid"`
- one setting, "Default currency"
- `getWorkspaceConnection()` in the API client. The developer said it's an OAuth workspace connection, and the only Attio scope is read access to records.

The developer's plan also mentions "sync Acme customers to companies". There's no code for it.

## The draft

### Tagline (41 / 60)

```text
Create and track Acme invoices from Attio
```

Sources: record action and step block "Create Acme invoice"; widget "Acme invoices".

### Overview (259 / 3,000)

```markdown
Acme is invoicing software for small businesses. It creates invoices, sends them to customers and tracks payments.

The Acme app shows each company's Acme invoices in Attio, lets you create an invoice from a deal, and starts workflows when an invoice is paid.
```

Sources: Acme's home page (first paragraph); the widget, the record action and the trigger block (second paragraph).

### How it works (652 / 3,000)

```markdown
**See invoices on companies**

The Acme invoices widget on each company record shows the company's open and paid invoices from Acme, with their amounts and due dates.

**Create an invoice from a deal**

On a deal, choose Create Acme invoice from the record actions. Pick the line items in the dialog, and the app creates a draft invoice in Acme for the deal's company.

**Workflow blocks**

- Create Acme invoice: a workflow step that creates an invoice in Acme from a deal, for example when the deal moves to Won.
- Acme invoice paid: a workflow trigger that starts when a customer pays an Acme invoice, so you can update the deal or notify the owner.
```

Sources: `src/app/extensions/acme-invoices/` (renders status, amount and due date); `src/app/extensions/create-invoice/` (the API client creates invoices with `status: "draft"`); `src/app/blocks/create-invoice/block.ts`; `src/app/blocks/invoice-paid/block.ts`. "When the deal moves to Won" is an example workflow, not a feature.

### Configure (624 / 3,000)

```markdown
You need an Acme account with permission to connect apps.

1. A workspace admin installs the Acme app from the Attio App Store.
2. The admin selects Connect and signs in to Acme to approve access. This connects one Acme account for the whole workspace.
3. In the app's settings, the admin picks a Default currency for new invoices.
4. To create invoices automatically, add the Create Acme invoice block to a workflow, for example after a deal's stage changes.

The app reads companies and deals. It sends a company's name and domain, and the line items you pick, to Acme. It can't create, change or delete anything in Attio.
```

Sources: `getWorkspaceConnection()` and the developer (OAuth workspace connection, read scope: answer 1); "Default currency" from `src/app/settings/`; the GraphQL queries and the API client's request bodies; "permission to connect apps" from the README.

### Links

```text
Website: [Acme home page]
Support contact: [support email]
```

### Gallery image brief

1. **Acme invoices widget** on a company record with three sample invoices, one overdue. Source: `src/app/extensions/acme-invoices/`.
2. **Create Acme invoice dialog** open on a deal, with two line items. Source: `src/app/extensions/create-invoice/`.
3. **A workflow** with the Acme invoice paid trigger and a step that updates the deal. Source: `src/app/blocks/invoice-paid/`.

### Open items

- Website, documentation, terms and support email: not given yet.
- Developer account name: needed to confirm the app can be called just "Acme".
- "Sync Acme customers to companies" is in the plan but not in the code, so it's left out.
