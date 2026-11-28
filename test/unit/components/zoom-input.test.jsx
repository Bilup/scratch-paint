/* eslint-env jest, browser */
import React from 'react'; // eslint-disable-line no-unused-vars
import {mount} from 'enzyme';

import ZoomInput from '../../../src/components/zoom-input/zoom-input.jsx'; // eslint-disable-line no-unused-vars

const typeInto = (node, value) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(node, value);
    node.dispatchEvent(new Event('input', {bubbles: true}));
};

describe('ZoomInput', () => {
    let host;
    let onSubmit;

    const mountInput = (props = {}) => {
        host = document.createElement('div');
        document.body.appendChild(host);
        onSubmit = jest.fn();
        const wrapper = mount(
            <ZoomInput
                label="Zoom"
                onSubmit={onSubmit}
                percent={100}
                {...props}
            />,
            {attachTo: host}
        );
        return {wrapper, input: wrapper.find('input').getDOMNode()};
    };

    afterEach(() => {
        if (host) {
            host.remove();
            host = null;
        }
    });

    test('shows the current zoom percentage', () => {
        const {wrapper, input} = mountInput({percent: 250});
        expect(input.value).toBe('250');
        expect(wrapper.text()).toContain('%');
    });

    test('commits the typed percentage on Enter', () => {
        const {input} = mountInput();
        input.focus();
        typeInto(input, '250');
        input.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));
        expect(onSubmit).toHaveBeenCalledWith(250);
    });

    test('commits the typed percentage on blur', () => {
        const {wrapper} = mountInput();
        wrapper.find('input').simulate('change', {target: {value: '175'}});
        wrapper.find('input').simulate('blur');
        expect(onSubmit).toHaveBeenCalledWith(175);
    });

    test('Escape restores the previous percentage without submitting', () => {
        const {input} = mountInput();
        input.focus();
        typeInto(input, '400');
        input.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));
        expect(onSubmit).not.toHaveBeenCalled();
        expect(input.value).toBe('100');
    });

    test('ignores everything that is not a digit', () => {
        const {wrapper} = mountInput();
        wrapper.find('input').simulate('change', {target: {value: '1a2b%'}});
        wrapper.find('input').simulate('blur');
        expect(onSubmit).toHaveBeenCalledWith(12);
    });

    test('keeps the field in sync when the zoom changes elsewhere', () => {
        const {wrapper, input} = mountInput();
        wrapper.setProps({percent: 300});
        expect(input.value).toBe('300');
    });
});
