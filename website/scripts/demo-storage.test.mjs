import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoStorage, DEMO_PREFIX } from '../demo-src/storage.mjs';

function localStorage() {
  const values = {};
  Object.defineProperties(values, {
    getItem:{value:key=>values[key] ?? null},
    setItem:{value:(key,value)=>{values[key]=String(value);}},
    removeItem:{value:key=>{delete values[key];}},
  });
  return values;
}

test('demo edits persist under an isolated prefix and survive a new session', () => {
  const browser = localStorage();
  browser.setItem('scope-browser-preview-v4','existing app data');
  const demo = createDemoStorage(browser);
  demo.setItem('scope-browser-preview-v4','fictional demo edits');
  assert.equal(browser.getItem('scope-browser-preview-v4'),'existing app data');
  assert.equal(createDemoStorage(browser).getItem('scope-browser-preview-v4'),'fictional demo edits');
});

test('reset removes only demo data and preserves website preferences and other apps', () => {
  const browser = localStorage();
  browser.setItem('scope-site-theme-v1','dark');
  browser.setItem('scope-browser-preview-v4','private app data');
  const demo = createDemoStorage(browser);
  demo.setItem('record','edited');
  demo.setItem('scope-theme','light');
  demo.clear();
  assert.equal(demo.getItem('record'),null);
  assert.equal(browser.getItem(DEMO_PREFIX+'record'),null);
  assert.equal(browser.getItem('scope-site-theme-v1'),'dark');
  assert.equal(browser.getItem('scope-browser-preview-v4'),'private app data');
});

test('demo remains usable when the browser rejects persistent storage', () => {
  const denied = new Proxy({}, {get(){throw new Error('Storage unavailable');},ownKeys(){throw new Error('Storage unavailable');}});
  const demo = createDemoStorage(denied);
  demo.setItem('record','session edit');
  assert.equal(demo.getItem('record'),'session edit');
  demo.clear();
  assert.equal(demo.getItem('record'),null);
});

test('session edits override older saved data when storage runs out of space', () => {
  const browser = localStorage();
  browser.setItem(DEMO_PREFIX+'record','older saved version');
  const full = {getItem:browser.getItem, setItem(){throw new Error('Quota exceeded');}};
  const demo = createDemoStorage(full);
  demo.setItem('record','new session edit');
  assert.equal(demo.getItem('record'),'new session edit');
});

test('workspace and Portal observe each other’s timer updates without stale cached writes', () => {
  const browser = localStorage();
  const workspace = createDemoStorage(browser);
  const portal = createDemoStorage(browser);
  workspace.setItem('operations', 'timer started in workspace');
  assert.equal(portal.getItem('operations'), 'timer started in workspace');
  portal.setItem('operations', 'timer stopped in Portal');
  assert.equal(workspace.getItem('operations'), 'timer stopped in Portal');
  workspace.setItem('operations', 'another task started');
  assert.equal(portal.getItem('operations'), 'another task started');
  workspace.removeItem('operations');
  assert.equal(portal.getItem('operations'), null);
});
