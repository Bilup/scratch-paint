import React from 'react';
import PropTypes from 'prop-types';
import Popover from 'react-popover';

import ColorButton from './color-button/color-button.jsx';
import ColorPicker from '../containers/color-picker.jsx';
import InputGroup from './input-group/input-group.jsx';
import Label from './forms/label.jsx';

import GradientTypes from '../lib/gradient-types';

/* The swatch is a toggle, not a one-way "open" button.
   react-popover only reports an outer action when the click lands outside both the
   popover body and the trigger element, and the trigger element here is the whole
   <Label> (Popover uses ReactDOM.findDOMNode(this), which resolves to the first host
   node of its children). So a click on the swatch can never reach onOuterAction:
   wiring onClick to onOpenColor alone left the picker impossible to dismiss with the
   same button that opened it. */
const ColorIndicatorComponent = props => (
    <InputGroup
        className={props.className}
        disabled={props.disabled}
    >
        <Popover
            body={
                <ColorPicker
                    color={props.color}
                    color2={props.color2}
                    gradientType={props.gradientType}
                    shouldShowGradientTools={props.shouldShowGradientTools}
                    onChangeColor={props.onChangeColor}
                    onChangeGradientType={props.onChangeGradientType}
                    onSwap={props.onSwap}
                />
            }
            isOpen={props.colorModalVisible}
            preferPlace="below"
            onOuterAction={props.onCloseColor}
        >
            {props.compact ? (
                <ColorButton
                    compact
                    color={props.color}
                    disabled={props.disabled}
                    color2={props.color2}
                    gradientType={props.gradientType}
                    label={props.label}
                    onClick={props.colorModalVisible ? props.onCloseColor : props.onOpenColor}
                    outline={props.outline}
                />
            ) : (
                <Label
                    inline
                    text={props.label}
                >
                    <ColorButton
                        color={props.color}
                        color2={props.color2}
                        disabled={props.disabled}
                        gradientType={props.gradientType}
                        label={props.label}
                        onClick={props.colorModalVisible ? props.onCloseColor : props.onOpenColor}
                        outline={props.outline}
                    />
                </Label>
            )}
        </Popover>
    </InputGroup>
);

ColorIndicatorComponent.propTypes = {
    className: PropTypes.string,
    compact: PropTypes.bool,
    disabled: PropTypes.bool.isRequired,
    color: PropTypes.string,
    color2: PropTypes.string,
    colorModalVisible: PropTypes.bool.isRequired,
    gradientType: PropTypes.oneOf(Object.keys(GradientTypes)).isRequired,
    label: PropTypes.string.isRequired,
    onChangeColor: PropTypes.func.isRequired,
    onChangeGradientType: PropTypes.func.isRequired,
    onCloseColor: PropTypes.func.isRequired,
    onOpenColor: PropTypes.func.isRequired,
    onSwap: PropTypes.func.isRequired,
    outline: PropTypes.bool.isRequired,
    shouldShowGradientTools: PropTypes.bool.isRequired
};

export default ColorIndicatorComponent;
