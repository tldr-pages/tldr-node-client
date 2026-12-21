'use strict';

const assert = require('node:assert/strict')
const { describe, it, beforeEach } = require('node:test');
const render = require('../lib/render');

describe('Render', () => {
  let themeConfig;

  beforeEach(() => {
    themeConfig = {
      'themes': {
        'base16': {
          'commandName': 'bold',
          'mainDescription': '',
          'exampleDescription': 'green',
          'exampleCode': 'red',
          'exampleToken': 'cyan'
        }
      },
      'theme': 'base16'
    };
  });

  it('surrounds the output with blank lines', () => {
    let text = render.toANSI({
      name: 'tar',
      description: 'archive utility',
      examples: []
    }, themeConfig);
    assert.equal(text?.startsWith('\n'), true);
    assert.equal(text?.endsWith('\n'), true);
  });

  it('contains the command name', () => {
    let text = render.toANSI({
      name: 'tar',
      description: 'archive utility',
      examples: []
    }, themeConfig);
    assert.equal(text?.includes('tar'), true);
    assert.equal(text?.includes('archive utility'), true);
  });

  it('contains the description name', () => {
    let text = render.toANSI({
      name: 'tar',
      description: 'archive utility\nwith support for compression',
      examples: []
    }, themeConfig);
    assert.equal(text?.includes('archive utility'), true);
    assert.equal(text?.includes('with support for compression'), true);
  });

  it('highlights replaceable {{tokens}}', () => {
    let text = render.toANSI({
      name: 'tar',
      description: 'archive utility',
      examples: [{
        description: 'create',
        code: 'hello {{token}} bye'
      }]
    }, themeConfig);
    assert.equal(text?.includes('hello'), true);
    assert.equal(text?.includes('token'), true);
    assert.equal(text?.includes('bye'), true);
  });

  it('renders a generated See also section when the page has none', () => {
    let text = render.toANSI({
      name: 'uname',
      description: 'See `lsb_release` for distribution information.',
      examples: [],
      seeAlso: ['lsb_release']
    }, themeConfig);
    assert.equal(text?.includes('See also: lsb_release'), true);
  });

  it('renders the explicit See also line without a generated footer', () => {
    let text = render.toANSI({
      name: 'uname',
      description: 'Show system information.\n' +
        'See also: lsb_release.',
      examples: [{
        description: '1st example. You need `sudo` to run this',
        code: 'uname {{token}}'
      }],
      seeAlso: [
        'lsb_release',
        'sudo'
      ]
    }, themeConfig);
    assert.equal(text?.match(/See also:/g)?.length, 1);
    assert.equal(text?.includes('See also: lsb_release.'), true);
  });

  it('should return an error for invalid theme', (t) => {
    const error = t.mock.method(console, 'error');

    const config = {
      'themes': {
        'base16': {
          'commandName': 'bold',
          'mainDescription': '',
          'exampleDescription': 'green',
          'exampleCode': 'red',
          'exampleToken': 'cyan'
        }
      },
      'theme': 'bad'
    };

    let text = render.toANSI({
      name: 'tar',
      description: 'archive utility',
      examples: [],
    }, config);
    assert.equal(!!text, false);
    assert.equal(error.mock.calls[0].arguments[0], 'invalid theme: bad');
  });
});
