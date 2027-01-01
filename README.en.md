# Demo: notice routing

Each notice goes to the person who handles that client. And when it isn't clear whose it is, the system doesn't guess: it sets the notice aside and says why.

**[Open the demo](https://carmenhat.github.io/demo-reparto-avisos/#en)** · [README en español](README.md)

![Eight notices are routed: five reach their person and three go to review](docs/img/walkthrough.gif)

> Built from scratch, with a made-up accounting firm and clients. It contains no code, data or names from any company.

## The problem

Routing notices is easy when they carry the tax number. But some have half a name, some a name nobody has written down, and some don't even say whose they are. Sending one to the wrong person is worse than not routing it.

## What you can do

- **Route the inbox** and see why each notice ends up where it does.
- **Change the directory**: add another name for a client or take away the person who handles it.
- **Watch a notice wait** when it doesn't say whose it is, until another one that does arrives.
- **Try two failures** that happened to me, with the old rule and the current one.

## How it decides

```mermaid
flowchart TD
    A[Notice] --> B{Whose is it?<br/>tax number, name,<br/>other names, short name}
    B -->|one client| C{Who handles it?}
    B -->|two clients| R[By hand,<br/>with the reason]
    B -->|none| R
    C -->|someone| D[That person]
    C -->|nobody, but someone coordinates| E[The coordinator]
    C -->|nobody| R
```

It tries the safest match first and stops at the first one it finds. If two clients match, it doesn't choose.

A notice with only a file number waits up to 48 hours for another with the same number. If none arrives, it goes to a person.

## What went wrong

| Failure | What stops it |
|---|---|
| The sender adds a number to the subject line | The rule no longer needs the subject to end right there |
| The same document arrives several times, each with its own identifier | It compares the invoice number, not the email's |

Each case runs both versions of the rule; no result is written in advance.

## What's here

| File | What it does |
|---|---|
| [`src/route.js`](src/route.js) | The rules: whose it is, who gets it and when to wait. **This is the one worth reading** |
| [`src/office.js`](src/office.js) | The made-up firm, its clients and the notices |
| [`src/failures.js`](src/failures.js) | The two failures, with the old rule and the current one |
| [`src/app.js`](src/app.js) | The screen |
| [`src/texts.js`](src/texts.js) | The texts, in Spanish and English |
| [`tests/route.test.js`](tests/route.test.js) | Twelve tests |
| [`docs/DECISIONES.md`](docs/DECISIONES.md) | Why it's built this way, and how it differs from the real one (in Spanish) |

Code comments are in Spanish.

## Stack

HTML, CSS and JavaScript, with no dependencies and no build step. Published with GitHub Pages.

To see it locally, open `index.html`. To run the tests you need Node.js 18 or later:

```
node --test
```

## What it isn't

It doesn't send emails or read any inbox. It shows how the decision is made, not how it connects.

Last updated: 01/01/2027
