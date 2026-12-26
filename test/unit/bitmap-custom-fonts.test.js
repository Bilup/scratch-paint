/* eslint-env jest, browser */
import {generateCustomFontsCSS} from '../../src/helper/bitmap';

test('custom font CSS only embeds usable custom fonts', () => {
    const css = generateCustomFontsCSS([
        {name: 'System', family: 'system', system: true, data: new Uint8Array([1]), format: 'ttf'},
        {name: 'Broken', family: 'broken', data: new Uint8Array([1])},
        {name: 'Custom', family: 'custom', data: new Uint8Array([65, 66]), format: 'ttf'}
    ]);
    expect(css).toContain('font-family: "Custom"');
    expect(css).toContain("format('truetype')");
    expect(css).not.toContain('System');
    expect(css).not.toContain('Broken');
});

test('custom font CSS tolerates missing custom fonts', () => {
    expect(generateCustomFontsCSS()).toBe('');
});
