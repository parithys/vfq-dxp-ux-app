import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import React from 'react';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { boot, load, close } from './harness.mjs';
import { uiComponentsCss, tokensCss } from './libPaths.mjs';

globalThis.window.addEventListener ??= () => {};
globalThis.window.removeEventListener ??= () => {};

// The signing screen's wording - headings, labels, Terms & Conditions - is the BUSINESS's, one document per journey, party and language (CAF_<journey>_<party>_<language>.docx),
// converted to public/config/caf-content/. Nothing Arabic is written in the app and nothing is translated by it.
let lang, ctx, provider, terms, engine, model;
before(async () => {
  await boot();
  lang = await load('/src/data/cafLanguage.ts');
  ctx = await load('/src/components/patterns/cafLanguageContext.ts');
  provider = await load('/src/components/patterns/cafLanguage.tsx');
  terms = await load('/src/components/patterns/CafTerms.tsx');
  engine = await load('/src/engines/cafContentEngine.ts');
  model = await load('/src/components/patterns/cafTermsModel.ts');
});
after(close);

const ARABIC = /[؀-ۿ]/;
const read = (f) => fs.readFileSync(f, 'utf8');
const SCRIPT = 'reference/scripts/build_caf_content.py';

test('no Arabic is written in the app: the content is the business\'s, only the toggle names the language for itself', () => {
  for (const f of ['public/mock-data/tnc-full-text.json', 'public/mock-data/tnc-summary-bullets.json', 'src/data/prepaidActivation.ts', 'src/data/secondaryContactTerms.ts', 'src/components/patterns/CafTerms.tsx', 'src/components/patterns/CafSignatureCapture.tsx', 'src/capabilities/CafSignature/CafSignature.tsx', 'src/lib/signedCafImage.ts'])
    assert.doesNotMatch(read(f), ARABIC, `${f} carries no authored Arabic`);
  const language = read('src/data/cafLanguage.ts').split('\n').filter((l) => ARABIC.test(l));
  assert.equal(language.length, 1, 'the one Arabic in the data layer is the language\'s own name on the toggle');
  assert.match(language[0], /label: 'العربية'/);
  for (const [key, v] of Object.entries(lang.CAF_LABELS)) assert.ok(typeof v === 'string' && v.trim() && !ARABIC.test(v), `${key}: the built-in label is English`);
  for (const f of ['src/data/cafLanguage.ts', 'src/engines/cafContentEngine.ts', 'src/components/patterns/cafLanguage.tsx', 'src/capabilities/CafSignature/CafSignature.tsx'])
    assert.doesNotMatch(read(f), /translate\.|translation api|googleapis/i, `${f} translates nothing`);
});

test('the documents are named per journey, party and language, as the business names them', () => {
  assert.equal(lang.cafContentName('postpaid', 'primary', 'en'), 'CAF_postpaid_primary_english');
  assert.equal(lang.cafContentName('postpaid', 'primary', 'ar'), 'CAF_postpaid_primary_arabic');
  assert.equal(lang.cafContentName('postpaid', 'secondary', 'en'), 'CAF_postpaid_secondary_english');
  assert.equal(lang.cafContentName('postpaid', 'secondary', 'ar'), 'CAF_postpaid_secondary_arabic');
  assert.equal(lang.cafContentName('prepaid', 'primary', 'ar'), 'CAF_prepaid_primary_arabic');
  assert.deepEqual(lang.CAF_LANGUAGES.map((l) => [l.key, l.dir]), [['en', 'ltr'], ['ar', 'rtl']], 'English first, Arabic right to left');
});

// ---- the converter: a .docx the business provides -> the configuration file the app loads ----
function writeDocx(file, bodyXml) {
  const py = `import zipfile,sys\nz=zipfile.ZipFile(sys.argv[1],'w')\nz.writestr('word/document.xml',sys.argv[2])\nz.close()`;
  const doc = `<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${bodyXml}</w:body></w:document>`;
  execFileSync('python3', ['-c', py, file, doc]);
}
const p = (style, text) => `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ''}<w:r><w:t>${text}</w:t></w:r></w:p>`;
const table = (rows) => `<w:tbl>${rows.map((r) => `<w:tr>${r.map((c) => `<w:tc><w:p><w:r><w:t>${c}</w:t></w:r></w:p></w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>`;
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'caf-content-'));
const run = (...args) => spawnSync('python3', [SCRIPT, ...args], { encoding: 'utf8' });

test('the converter reads the heading, the sections and the labels table of a document, and names the file for it', () => {
  const src = tmp(), out = tmp();
  writeDocx(path.join(src, 'CAF_postpaid_primary_arabic.docx'), [
    p('Title', 'DOC-HEADING'), p('Heading1', 'Section One'), p('', 'First paragraph.'), p('', 'Second paragraph.'), p('Heading1', 'Section Two'), p('', 'Only paragraph.'),
    p('Heading1', 'Labels'), table([['primaryContact', 'PRIMARY-LABEL'], ['pleaseSign', 'SIGN-LABEL']]),
  ].join(''));
  const r = run('--source', src, '--out', out);
  assert.equal(r.status, 0, r.stderr);
  const doc = JSON.parse(read(path.join(out, 'CAF_postpaid_primary_arabic.json')));
  assert.deepEqual(doc, {
    journey: 'postpaid', party: 'primary', language: 'ar', source: 'CAF_postpaid_primary_arabic.docx', heading: 'DOC-HEADING',
    sections: [{ title: 'Section One', body: 'First paragraph. Second paragraph.' }, { title: 'Section Two', body: 'Only paragraph.' }],
    labels: { primaryContact: 'PRIMARY-LABEL', pleaseSign: 'SIGN-LABEL' },
  });
});

test('the converter refuses a wrongly named document and an unknown label key, and --check writes nothing', () => {
  const src = tmp(), out = tmp();
  writeDocx(path.join(src, 'CAF_postpaid_primary_french.docx'), p('Title', 'X'));
  let r = run('--source', src, '--out', out);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /not named CAF_/);
  fs.rmSync(path.join(src, 'CAF_postpaid_primary_french.docx'));
  writeDocx(path.join(src, 'CAF_postpaid_secondary_english.docx'), [p('Title', 'X'), p('Heading1', 'Labels'), table([['notALabel', 'x']])].join(''));
  r = run('--source', src, '--out', out);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /unknown label key\(s\) notALabel/);
  fs.rmSync(path.join(src, 'CAF_postpaid_secondary_english.docx'));
  writeDocx(path.join(src, 'CAF_postpaid_secondary_english.docx'), p('Title', 'OK'));
  r = run('--source', src, '--out', out, '--check');
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(fs.readdirSync(out), [], '--check writes nothing');
  assert.equal(run().status, 0, 'the real folders: with no document provided there is nothing to convert, and nothing wrong');
});

test('the loader returns the business\'s document, and nothing (not an error) where it has not been provided', async () => {
  assert.equal(await engine.loadCafContent('prepaid', 'secondary', 'ar'), undefined);
  assert.equal(await engine.loadCafContent('prepaid', 'secondary', 'en'), undefined);
  const demo = await engine.loadCafContent('postpaid', 'primary', 'ar');
  assert.equal(demo.demo, true);
  assert.equal(demo.sections.length, 5);
});

// ---- the screen reads them ----
const sections = [{ sectionId: 'TNC-1', title: 'Built-in Title', body: 'Built-in body.' }];
const panel = (supplementaryTerms) => React.createElement(terms.FullTerms, { enabled: true, sections, supplementaryTerms }, React.createElement('i', null, 'sign'));
const withContent = (content, node, l = 'ar') => html(React.createElement(provider.CafLanguageProvider, { lang: l, content, direction: true }, node));

test('with no document the built-in English shows (in either language); a provided document replaces ONLY the Terms & Conditions content - the headings and labels stay English', () => {
  const builtIn = html(panel());
  assert.match(builtIn, /Built-in Title/);
  assert.match(builtIn, /Key Terms &amp; Conditions/);
  assert.match(withContent({}, panel()), /Built-in Title/, 'Arabic chosen but not provided: English, never blank');
  // A document that also carries a heading and labels (the converter reads them) does not change the screen's own wording.
  const primary = { journey: 'postpaid', party: 'primary', language: 'ar', heading: 'DOC-HEADING', sections: [{ title: 'Doc Section', body: 'Doc wording.' }], labels: { primaryContact: 'PRIMARY-LABEL', pleaseSign: 'SIGN-LABEL' } };
  const out = withContent({ primary }, panel());
  assert.match(out, /Doc Section/);
  assert.match(out, /Doc wording\./);
  assert.doesNotMatch(out, /Built-in Title/, 'the document replaces the built-in terms');
  assert.match(out, /Key Terms &amp; Conditions/, 'the heading stays the built-in English');
  assert.doesNotMatch(out, /DOC-HEADING/);
  assert.match(out, /dir="rtl"/);
  assert.equal(ctx.cafLanguageValue('ar', { primary }).t('primaryContact'), 'Primary Contact', 'a label is always the built-in English');
  assert.equal(ctx.cafLanguageValue('ar', { primary }).t('pleaseSign'), 'Please Sign');
  assert.equal(ctx.cafLanguageValue('en').t('save'), 'Save Signature');
});

test('the secondary contact\'s document supplies the Supplementary terms only; their heading and the contact label stay English', () => {
  const supplementary = { terms: [{ title: 'Built-in Supplementary', body: 'x' }], primaryContactName: 'Primary Name', secondaryContactName: 'Secondary Name' };
  assert.match(html(panel(supplementary)), /Built-in Supplementary/);
  const secondary = { journey: 'postpaid', party: 'secondary', language: 'ar', heading: 'SECONDARY-HEADING', sections: [{ title: 'Sec Section', body: 'Sec wording.' }], labels: { secondaryContact: 'SECONDARY-LABEL' } };
  const out = withContent({ secondary }, panel(supplementary));
  assert.match(out, /Sec Section/);
  assert.match(out, /Supplementary Key Terms &amp; Conditions/, 'the heading stays English');
  assert.match(out, /Secondary Contact/, 'the contact label stays English');
  assert.doesNotMatch(out, /SECONDARY-HEADING|SECONDARY-LABEL|Built-in Supplementary/);
  assert.match(out, /Secondary Name/, 'the contact\'s own name is data, not content');
});

test('the toggle names the two languages; the pop-up chooses, the agent\'s screen reads the English documents', () => {
  const toggle = html(React.createElement(provider.CafLanguageToggle, { lang: 'en', onChange() {} }));
  assert.match(toggle, /English/);
  assert.match(toggle, /العربية/);
  const sig = read('src/capabilities/CafSignature/CafSignature.tsx');
  assert.match(sig, /const inCustomerPopup = useCustomerPopup\(\)/);
  assert.match(sig, /useState<CafLanguage>\('en'\)/, 'English by default');
  assert.match(sig, /inCustomerPopup \? chosenLanguage : 'en'/, 'the agent screen is always English');
  assert.match(sig, /loadCafContent\(cafJourney, 'primary', language\), loadCafContent\(cafJourney, 'secondary', language\)/, 'both parties\' documents, in the language');
  assert.match(sig, /direction=\{inCustomerPopup\}/, 'only the pop-up is laid out right to left');
  assert.match(sig, /className="mirror-corner">\s*<CafLanguageToggle/, 'the toggle sits at the top right, in the title row');
  assert.match(read('src/hooks/useCustomerPopup.ts'), /mirror'\) === '1'/);
  const capture = read('src/components/patterns/CafSignatureCapture.tsx');
  assert.match(capture, /termsLanguage: lang/);
  assert.match(capture, /content\.primary\?\.sections \?\? sections/, 'the signed form carries the business\'s wording');
});

test('the key-information bullets are the configured templates, filled with the order\'s figures', () => {
  const templates = JSON.parse(read('public/mock-data/tnc-summary-bullets.json'));
  const out = model.buildTncBullets({ planCommitmentMonths: 12, starLockInMonths: 24, discountName: 'Loyalty', discountDurationMonths: 6, hrnAdvanceQar: 500 }, templates);
  assert.equal(out.length, 4);
  assert.match(out[0], /12-month minimum commitment/);
  assert.ok(out.every((b) => !/\{\w+\}/.test(b)), 'every placeholder filled');
});

test('DEMO: Arabic stand-ins for the primary and secondary terms sit in the config folder (not in code), flagged as demo and replaced by the business\'s own documents', () => {
  const primary = JSON.parse(read('public/config/caf-content/CAF_postpaid_primary_arabic.json'));
  const secondary = JSON.parse(read('public/config/caf-content/CAF_postpaid_secondary_arabic.json'));
  const english = JSON.parse(read('public/mock-data/tnc-full-text.json'));
  assert.equal(primary.sections.length, english.length, 'one Arabic section for each built-in primary section, in the same order');
  assert.equal(secondary.sections.length, 4, 'one for each of the four supplementary terms');
  for (const d of [primary, secondary]) {
    assert.equal(d.demo, true);
    assert.equal(d.language, 'ar');
    assert.match(d.source, /DEMO/);
    for (const s of d.sections) assert.ok(ARABIC.test(s.title) && ARABIC.test(s.body), s.title);
  }
  // The primary documents also carry the Terms & Conditions panels' headings (labels) and the Key Information statements in Arabic; the Supplementary Form's stand-in stays content only.
  assert.ok(!('heading' in primary) && !('heading' in secondary));
  assert.ok(!('labels' in secondary) && !('keyInformation' in secondary), 'the Supplementary Form stand-in is content only');
  assert.ok(primary.ipaySections.length > 0 && ARABIC.test(primary.ipaySections[0].body), 'the iPAY terms content in Arabic');
  assert.equal(primary.ipaySections[0].title, primary.labels.ipayTerms, 'the iPAY card is titled with the document\'s own iPAY label');
  assert.ok(ARABIC.test(primary.ipaySections[0].title));
});

test('the terms sit in a dedicated fixed-height container that scrolls, with the contact line outside it', () => {
  const src = read('src/components/patterns/CafTerms.tsx');
  assert.equal((src.match(/caf-terms-scroll/g) ?? []).length, 4, 'the general, supplementary, single-column and its iPAY terms (the Secondary Contact layout\'s iPAY card is as tall as its text)');
  assert.doesNotMatch(src, /scrollMode|max-h-\[/, 'one behaviour: fixed height, scrolling inside');
  const css = uiComponentsCss();
  assert.match(css, /\.caf-terms-scroll \{\s*@apply h-\[var\(--size-caf-terms-h\)\] overflow-y-scroll py-6;/, 'padding above and below; the vertical scrollbar always shown');
  assert.match(css, /\.caf-terms-scroll::-webkit-scrollbar \{\s*width: var\(--size-scrollbar\);/, 'a classic scrollbar, so it stays visible');
  assert.match(tokensCss(), /--size-caf-terms-h: 21\.875rem;/);
  const twoCol = src.slice(src.indexOf('if (supplementaryTerms'), src.indexOf('if (signed)'));
  assert.ok(twoCol.indexOf("t('primaryContact')") > twoCol.indexOf('caf-terms-scroll') && twoCol.indexOf("t('primaryContact')") > twoCol.indexOf('</div>\n              <div className="pad-row">'), 'the contact line follows the scrolling container');
});

test('each block of text takes its own direction, so an English sentence in the Arabic layout keeps its full stop at its end (and Arabic reads right to left)', () => {
  const termsSrc = read('src/components/patterns/CafTerms.tsx');
  const capture = read('src/components/patterns/CafSignatureCapture.tsx');
  assert.ok((termsSrc.match(/dir="auto"/g) ?? []).length >= 8, 'the section titles and wording, the key information');
  for (const must of ["<p dir=\"auto\" className=\"body-text\">{t('understandCopy')}</p>", "{t('marketing')}</p>", 'dir="auto" className="body-text">\n                    {fullTerms ? t(\'readAgreedFull\')'])
    assert.ok(capture.includes(must), must.slice(0, 60));
  assert.match(capture, /<p dir="auto" className=\{`body-text mt-3/);
  const out = html(React.createElement(provider.CafLanguageProvider, { lang: 'ar', direction: true }, React.createElement(terms.FullTerms, { enabled: true, sections: [{ sectionId: 'A', title: 'English Title', body: 'English body.' }] }, React.createElement('i', null, 'x'))));
  assert.match(out, /<h4 dir="auto"[^>]*>English Title<\/h4>/);
  assert.match(out, /<p dir="auto"[^>]*>English body\.<\/p>/);
});

test('the statements, agreements and signature are always left-aligned, laid out left to right, in either language', () => {
  const capture = read('src/components/patterns/CafSignatureCapture.tsx');
  assert.match(capture, /<div dir="ltr" className=\{`left-aligned \$\{fullTerms/);
  assert.match(uiComponentsCss(), /\.left-aligned \{\s*@apply text-left;/);
});

test('Arabic terms are set at 16px (the body size), English at the caption size', () => {
  const css = uiComponentsCss();
  assert.match(css, /:lang\(ar\) \.caf-terms-scroll p,\s*:lang\(ar\) \.caf-terms-scroll li \{\s*font-size: var\(--fs-body\);/);
  assert.match(tokensCss(), /--fs-body: 16px;/);
  assert.match(read('src/components/patterns/cafLanguage.tsx'), /lang=\{lang\}/, 'the Arabic layout is marked lang="ar", which the rule keys on');
});

// ---- the audit: every language-bound part of the signing screen follows the chosen language ----
test('every Arabic stand-in document (postpaid and prepaid) translates the Terms & Conditions content only: the terms, and the iPAY terms where there are some', () => {
  const dir = 'public/config/caf-content/';
  const files = fs.readdirSync(dir).filter((f) => /^CAF_.*_arabic\.json$/.test(f));
  assert.ok(files.includes('CAF_prepaid_primary_arabic.json'), 'Prepaid has its Arabic stand-in too');
  for (const f of files) {
    const d = JSON.parse(read(dir + f));
    assert.ok(!('heading' in d), `${f}: no document heading`);
    for (const s of [...(d.sections ?? []), ...(d.ipaySections ?? [])]) assert.ok(ARABIC.test(s.body), `${f}: ${s.title} body`);
    for (const [k, v] of Object.entries(d.labels ?? {})) assert.ok(k in lang.CAF_LABELS && ARABIC.test(v), `${f}: label ${k} is a real label, in Arabic`);
  }
  const prepaid = JSON.parse(read(dir + 'CAF_prepaid_primary_arabic.json'));
  assert.equal(prepaid.sections[0].title, prepaid.labels.prepaidTerms, 'the prepaid section is titled in Arabic, with the document\'s own label');
  assert.ok(ARABIC.test(prepaid.sections[0].title));
  // Key Information: a statement in Arabic for every English scenario, with the same figures ({months}, {name}, {amount}) in it.
  const english = JSON.parse(read('public/mock-data/tnc-summary-bullets.json'));
  for (const f of ['CAF_prepaid_primary_arabic.json', 'CAF_postpaid_primary_arabic.json']) {
    const ki = JSON.parse(read(dir + f)).keyInformation;
    assert.deepEqual(Object.keys(ki).sort(), english.map((t) => t.scenarioKey).sort(), `${f}: every scenario`);
    for (const t of english) {
      assert.ok(ARABIC.test(ki[t.scenarioKey]), `${f}: ${t.scenarioKey} in Arabic`);
      assert.deepEqual([...(ki[t.scenarioKey].match(/\{\w+\}/g) ?? [])].sort(), [...(t.template.match(/\{\w+\}/g) ?? [])].sort(), `${f}: ${t.scenarioKey} keeps its figures`);
    }
  }
});

test('in Arabic only the Terms & Conditions content is translated: the iPAY terms come from the document, every heading and label stays English', () => {
  const doc = { sections: [{ title: 'ع-قسم', body: 'ع-نص' }], ipaySections: [{ title: 'iPAY Terms & Conditions', body: 'ع-نص-ايباي' }] };
  const out = withContent({ primary: doc, secondary: { sections: [{ title: 'ع-ثانوي', body: 'ع-نص2' }] } }, React.createElement(terms.FullTerms, { enabled: true, sections, ipay: { value: true, onChange() {}, sections: [{ sectionId: 'I', title: 'iPAY Terms & Conditions', body: 'English iPAY body' }] }, supplementaryTerms: { terms: [{ title: 'T', body: 'B' }] } }, React.createElement('i', null, 'sign')));
  assert.match(out, /ع-نص-ايباي/, 'the iPAY terms content is the Arabic one');
  assert.doesNotMatch(out, /English iPAY body/);
  assert.match(out, /iPAY Terms &amp; Conditions/, 'the iPAY heading is English');
  assert.match(out, /Key Terms &amp; Conditions/);
  assert.doesNotMatch(out, /[؀-ۿ][^<]*<\/h3>/, 'no card heading is Arabic');
  assert.match(out, /aria-label="Key Terms &amp; Conditions"/, 'the screen-reader names stay English too');
});

test('Arabic is laid out right to left: the divider between the two columns is logical (follows the direction), not fixed to the left edge', () => {
  const src = read('src/components/patterns/CafTerms.tsx');
  assert.doesNotMatch(src, /border-l\b|border-r\b|text-left|text-right|\bml-|\bmr-|\bpl-|\bpr-/, 'no physical left/right in the terms panel');
  assert.equal((src.match(/lg:border-s\b/g) ?? []).length, 2, 'both column dividers are logical');
});

test('the iPAY terms are never dropped from what is signed or printed in Arabic, and the Terms & Conditions content is Arabic', () => {
  const cap = read('src/components/patterns/CafSignatureCapture.tsx');
  assert.match(cap, /content\.primary\?\.ipaySections \?\? ipayTermsSections/, 'the iPAY terms in the language, else the journey\'s');
  assert.match(cap, /termsSectionsToSign = \(\) => mainSections\(\)\.then\(\(sections\) => \[\.\.\.sections, \.\.\.\(ipayActivation\?\.value && ipaySectionsInLanguage/, 'signed = the main terms plus the iPAY terms');
  assert.match(cap, /heading: t\('ipayTerms'\)/, 'the printed iPAY heading is English');
  assert.match(cap, /heading: t\('supplementaryKeyTerms'\)/, 'the printed supplementary heading is English');
});

test('Arabic text takes no letter-spacing (it pulls the joined letters apart) and has an Arabic-capable font stack, scoped to lang="ar"', () => {
  const css = read('src/app-base.css');
  assert.match(css, /\[lang='ar'\],\s*\[lang='ar'\] \* \{\s*letter-spacing: normal;/);
  assert.match(css, /\[lang='ar'\] \{\s*font-family: var\(--font-body\), 'Noto Sans Arabic'/);
});

test('the converter reads the iPAY terms of a document (a Heading 1 called "iPAY Terms") as ipaySections', () => {
  const src = tmp(), out = tmp();
  writeDocx(path.join(src, 'CAF_prepaid_primary_arabic.docx'), [p('Heading1', 'Section One'), p('', 'Body one.'), p('Heading1', 'iPAY Terms'), p('', 'iPAY part one.'), p('', 'iPAY part two.'), p('Heading1', 'Labels'), table([['ipayTerms', 'IPAY-LABEL']])].join(''));
  const r = run('--source', src, '--out', out);
  assert.equal(r.status, 0, r.stderr);
  const doc = JSON.parse(read(path.join(out, 'CAF_prepaid_primary_arabic.json')));
  assert.deepEqual(doc.sections, [{ title: 'Section One', body: 'Body one.' }]);
  assert.deepEqual(doc.ipaySections, [{ title: 'IPAY-LABEL', body: 'iPAY part one. iPAY part two.' }], 'titled with the iPAY label, so the panel does not repeat the heading');
});

test('Key Information in the customer\'s language: the document\'s statements, filled with the order\'s figures; the built-in English where the document has none', () => {
  const templates = JSON.parse(read('public/mock-data/tnc-summary-bullets.json'));
  const facts = { planCommitmentMonths: 12, starLockInMonths: 0, discountName: '', discountDurationMonths: 0, hrnAdvanceQar: 0 };
  assert.deepEqual(model.buildTncBullets(facts, templates), [templates[0].template.replace('{months}', '12')]);
  const ar = model.buildTncBullets(facts, templates, { 'plan-lockin': 'التزام {months} شهرًا' });
  assert.deepEqual(ar, ['التزام 12 شهرًا']);
  // A scenario the document does not give falls back to the English; an unknown scenario in the document adds nothing.
  assert.deepEqual(model.buildTncBullets(facts, templates, { 'no-such-scenario': 'x' }), [templates[0].template.replace('{months}', '12')]);
  const nothing = model.buildTncBullets({ ...facts, planCommitmentMonths: 0 }, templates, { 'no-lockin': 'لا التزام' });
  assert.deepEqual(nothing, ['لا التزام']);
  assert.match(read('src/components/patterns/CafSignatureCapture.tsx'), /buildTncBullets\(legalFacts, bulletTemplates, content\.primary\?\.keyInformation\)/);
});

test('the converter reads a Key Information table into the document and refuses an unknown scenario', () => {
  const src = tmp(), out = tmp();
  writeDocx(path.join(src, 'CAF_prepaid_primary_arabic.docx'), [p('Title', 'T'), p('Heading1', 'Key Information'), table([['prepaid-validity', 'ع-صلاحية'], ['plan-lockin', 'ع {months}']])].join(''));
  let r = run('--source', src, '--out', out);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(read(path.join(out, 'CAF_prepaid_primary_arabic.json'))).keyInformation, { 'prepaid-validity': 'ع-صلاحية', 'plan-lockin': 'ع {months}' });
  fs.rmSync(path.join(src, 'CAF_prepaid_primary_arabic.docx'));
  writeDocx(path.join(src, 'CAF_prepaid_primary_arabic.docx'), [p('Title', 'T'), p('Heading1', 'Key Information'), table([['made-up', 'x']])].join(''));
  r = run('--source', src, '--out', out);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /unknown Key Information scenario\(s\) made-up/);
});

test('every prepaid Key Information scenario has an Arabic statement in the prepaid Arabic CAF content, which the signing screen shows in place of the English', () => {
  const read = (f) => JSON.parse(fs.readFileSync(path.join('public', f), 'utf8'));
  const scenarios = read('mock-data/tnc-summary-bullets.json').map((t) => t.scenarioKey).filter((k) => k.startsWith('prepaid-'));
  assert.ok(scenarios.length >= 3, 'the prepaid scenarios exist');
  const arabic = read('config/caf-content/CAF_prepaid_primary_arabic.json').keyInformation ?? {};
  for (const key of scenarios) assert.match(arabic[key] ?? '', /[؀-ۿ]/, `${key} has an Arabic statement`);
  // The screen takes the document's own statement by scenario key, else the English template (CafSignature.tsx).
  assert.match(fs.readFileSync('src/capabilities/CafSignature/CafSignature.tsx', 'utf8'), /content\.primary\?\.keyInformation\?\.\[t\.scenarioKey\] \?\? t\.template/);
});
