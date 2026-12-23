// The guided conversation: a probing question's suggested answers sit in its own bubble (every probing question, simple or compound), never in a row above the
// agent's input box; a guided troubleshooting step has no outcome buttons, the agent types the result.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { boot, load, close } from './harness.mjs';
import { storeApi } from './storeTesting.mjs';

globalThis.window.addEventListener ??= () => {};
globalThis.window.removeEventListener ??= () => {};
let wrap;
before(async () => {
  ({ wrap } = await storeApi());
  await boot();
});
after(close);

const noop = () => {};
async function render(props) {
  const { GuidedConversationPanel } = await load('/src/modules/trouble-tickets/GuidedConversationPanel.tsx');
  return renderToStaticMarkup(
    wrap(
      React.createElement(GuidedConversationPanel, {
        questions: [],
        steps: [],
        answers: {},
        actions: {},
        rules: [],
        focus: new Map(),
        redirects: [],
        context: { msisdns: [], billingProfiles: [] },
        accountLines: [],
        onAnswer: noop,
        onAction: noop,
        onRedirect: noop,
        onCheck: noop,
        ownerOf: () => undefined,
        ...props,
      }),
    ),
  );
}

test('a probing question with options shows them in its bubble, and the composer has only the input', async () => {
  const out = await render({ questions: [{ text: 'Were you able to use data in this area before?', details: [], options: ['Yes', 'No', 'Not sure'] }] });
  for (const o of ['Yes', 'No', 'Not sure']) assert.match(out, new RegExp(`role="radio"[^>]*>(?:(?!</button>).)*${o}`), o);
  assert.doesNotMatch(out, /convo-suggestions-row/);
  assert.equal((out.match(/>No</g) ?? []).length, 1, 'each option appears once, not again above the input');
});

test('a compound probing question shows each part\'s options in its bubble, and none above the input', async () => {
  const out = await render({ questions: [{ text: 'One location or all?', details: [], parts: [{ label: 'Location', options: ['One location', 'All locations'] }, { label: 'Environment', options: ['Indoors', 'Outdoors'] }] }] });
  for (const o of ['One location', 'All locations', 'Indoors', 'Outdoors']) assert.equal((out.match(new RegExp(`>${o}<`, 'g')) ?? []).length, 1, o);
  assert.doesNotMatch(out, /convo-suggestions-row/);
});

test('a guided troubleshooting step has no outcome buttons', async () => {
  const out = await render({ steps: [{ text: 'Ask the customer to restart the handset.', details: [] }] });
  assert.match(out, /Ask the customer to restart the handset/);
  for (const o of ['Completed', 'Not Applicable', 'Unable to Complete']) assert.doesNotMatch(out, new RegExp(`>${o}<`), o);
  assert.match(out, /placeholder="Type the result"/);
});
