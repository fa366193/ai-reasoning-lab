# AI Reasoning Lab

**A playable research environment for building intuition about how AI agents respond to evidence, contradiction, context, and human attention.**

[Enter the live lab](https://ai-reasoning-lab.fsaguilar16.chatgpt.site) · [Watch the current demo](https://ai-reasoning-lab.fsaguilar16.chatgpt.site/ai-reasoning-lab-demo.mp4) · [Watch the first prototype](https://ai-reasoning-lab.fsaguilar16.chatgpt.site/ai-reasoning-lab-demo-v1.mp4)

AI Reasoning Lab replaces the chatbot metaphor with an explorable reasoning world. A learner asks a question, research agents assemble supporting and contradictory information, and the evidence becomes a three-dimensional landscape. The learner’s path changes the world—and reveals how the agent’s apparent reasoning changes when its available information changes.

## Research notebook

### Iteration 01 — The Mountain of Certainty

The first prototype tested one central idea: could confirmation bias be felt as a change in the environment?

The learner investigated the fixed belief that Northstar was a strong investment. Supporting evidence appeared as glowing objects on a path toward a mountain. After the learner explored only confirming information, the world darkened and a contradiction door appeared. Beyond it, customer-risk evidence broke the bridge to certainty.

This version established the project’s visual language:

- Ideas as destinations
- Evidence as explorable objects
- Contradictions as physical obstacles
- Cognitive bias as an environmental event
- Confidence as the strength of the path toward a conclusion

[Watch Iteration 01](https://ai-reasoning-lab.fsaguilar16.chatgpt.site/ai-reasoning-lab-demo-v1.mp4)

### What the first prototype revealed

The prototype successfully made bias and contradiction tangible, but the experience still demonstrated a predetermined story. The learner could explore the model, but could not yet ask their own question, inspect the agent’s context, or alter the information used to reach a conclusion.

Those limitations shaped the current model.

### Iteration 02 — A question becomes a world

The opening now accepts the learner’s own question. A visible agent sequence gathers both supporting and contradictory signals from the beginning, then constructs a reasoning landscape around that question.

Evidence lessons use:

- A headline statistic
- A compact data visualization
- Accessible bullet-point takeaways
- Source and agent attribution
- A visible confidence response

The learning observer tracks the balance of attention. If a learner repeatedly selects only supportive evidence, the environment darkens and the contradiction door appears.

### Iteration 03 — Inside the agent

After the first expedition, the learner enters an evidence room and gains access to the agent’s context.

Every evidence signal can be included or removed. The projected confidence changes immediately. Rerunning the same question rebuilds the world using only the selected information, allowing the learner to see that a conclusion depends not only on the question, but on the evidence the agent is allowed to encounter.

### Iteration 04 — Reasoning history

Every rerun is preserved as an iteration. The final Reasoning History room compares:

- The conclusion reached on each run
- Confidence on each run
- Supporting and contradictory evidence included
- Information removed from the agent’s context
- A plain-language explanation of why the conclusion shifted

The core lesson is experiential:

> The agent did not simply change its mind. The learner changed the world of information it could see.

[Watch the current narrated demo](https://ai-reasoning-lab.fsaguilar16.chatgpt.site/ai-reasoning-lab-demo.mp4)

## Current experience

1. Enter any question.
2. Watch research agents construct the expedition.
3. Choose supporting or contradictory evidence.
4. Learn through graphs, statistics, and concise takeaways.
5. Experience confirmation-bias detection and the contradiction door.
6. Enter the evidence room.
7. Include or remove information from the agent’s context.
8. Rerun the same question.
9. Compare multiple conclusions in Reasoning History.
10. Return to the evidence room and continue experimenting.

## Technology

- React 19
- TypeScript
- Next.js-compatible application structure
- vinext and Vite
- Cloudflare Workers-compatible deployment
- CSS-driven 3D environments and animation
- Accessible keyboard, pointer, and touch interactions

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

## Research direction

Future experiments can investigate ambiguity, instruction framing, source quality, missing evidence, confidence calibration, prompt sensitivity, and differences between models. The long-term goal is an AI literacy laboratory where people learn how agents reason by changing the conditions of reasoning themselves.

## License

This project is available under the MIT License.
