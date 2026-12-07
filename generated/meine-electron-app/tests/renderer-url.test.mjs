import test from 'node:test';
import assert from 'node:assert/strict';
import {isRendererDocument} from '../src/renderer-url.js';
test('hash routes preserve document trust; other paths, queries and origins do not', () => {
  const target='file:///app/index.html';
  assert.equal(isRendererDocument(target+'#/home',target),true);
  for (const url of ['file:///app/other.html','file:///app/index.html?unsafe=1','https://app/index.html','invalid']) {
    assert.equal(isRendererDocument(url,target),false,url);
  }
  assert.equal(isRendererDocument('http://localhost:5173/#/home','http://localhost:5173/'),true);
  assert.equal(isRendererDocument('http://localhost:5174/','http://localhost:5173/'),false);
});
