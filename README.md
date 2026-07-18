# AI Reasoning Lab

**An immersive laboratory for learning how evidence, contradictions, and bias shape AI reasoning.**

[Play the live experience](https://ai-reasoning-lab.fsaguilar16.chatgpt.site) · [Watch the narrated demo](https://ai-reasoning-lab.fsaguilar16.chatgpt.site/ai-reasoning-lab-demo.mp4)

AI Reasoning Lab turns AI literacy into an explorable world. Instead of reading an explanation or chatting with a model, the player moves through an idea, encounters evidence as objects, and watches the environment respond to what they choose to examine.

## Chapter 001: The Mountain of Certainty

The player investigates the belief that Northstar is a strong investment.

1. Three glowing objects present evidence that supports the belief.
2. Exploring only those objects gradually makes the path feel certain.
3. The world darkens and identifies the player's pattern as confirmation bias.
4. A mysterious door appears, offering a path toward contradictory evidence.
5. New customer-risk evidence breaks the straight bridge to certainty.
6. The idea remains visible, but the player must find a more careful route toward it.

The lesson is experiential: contradiction does not necessarily destroy an idea. It changes the strength and shape of the path leading to it.

## Features

- Playable keyboard and touch movement
- Evidence represented as explorable objects
- Confirmation-bias detection based on player choices
- A narrative contradiction event
- Environmental state changes and responsive storytelling
- Accessible interaction labels and reduced-motion support
- Embedded 84-second narrated demo
- Responsive desktop and mobile layouts

## Controls

| Control | Action |
| --- | --- |
| `A` / `←` | Move left |
| `D` / `→` | Move right |
| `E` | Examine nearby evidence |
| Touch controls | Move and examine on mobile |

## Technology

- React 19
- TypeScript
- Next.js-compatible app structure
- vinext and Vite
- Cloudflare Workers-compatible deployment
- CSS-driven game world and animation

## Run locally

Requirements: Node.js 22.13 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Build the production version:

```bash
npm run build
```

## Project vision

Future chapters can explore ambiguity, instruction framing, missing evidence, conflicting sources, confidence calibration, and prompt sensitivity. Together, they form a world where people build intuition about AI reasoning through play.

## License

This project is available under the MIT License.
