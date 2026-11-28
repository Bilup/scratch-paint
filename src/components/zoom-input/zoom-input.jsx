import React from 'react';
import PropTypes from 'prop-types';

import styles from './zoom-input.css';

const MAX_DIGITS = 4;

class ZoomInput extends React.Component {
    constructor (props) {
        super(props);
        this.state = {draft: null};
        this.cancelled = false;
        this.handleBlur = this.handleBlur.bind(this);
        this.handleChange = this.handleChange.bind(this);
        this.handleFocus = this.handleFocus.bind(this);
        this.handleKeyDown = this.handleKeyDown.bind(this);
    }
    handleBlur () {
        const {draft} = this.state;
        this.setState({draft: null});
        if (this.cancelled) {
            this.cancelled = false;
            return;
        }
        if (draft === null) return;
        const parsed = Number.parseInt(draft, 10);
        if (!Number.isNaN(parsed)) this.props.onSubmit(parsed);
    }
    handleChange (event) {
        this.setState({draft: event.target.value.replace(/[^0-9]/g, '').slice(0, MAX_DIGITS)});
    }
    handleFocus (event) {
        event.target.select();
    }
    handleKeyDown (event) {
        if (event.key === 'Enter') {
            event.currentTarget.blur();
        } else if (event.key === 'Escape') {
            this.cancelled = true;
            event.currentTarget.blur();
        }
    }
    render () {
        const {draft} = this.state;
        const text = draft === null ? String(this.props.percent) : draft;
        return (
            <label className={styles.zoomInput}>
                <input
                    aria-label={this.props.label}
                    className={styles.field}
                    inputMode="numeric"
                    onBlur={this.handleBlur}
                    onChange={this.handleChange}
                    onFocus={this.handleFocus}
                    onKeyDown={this.handleKeyDown}
                    size={Math.max(text.length, 2)}
                    title={this.props.label}
                    value={text}
                />
                <span
                    aria-hidden="true"
                    className={styles.suffix}
                >
                    {'%'}
                </span>
            </label>
        );
    }
}

ZoomInput.propTypes = {
    label: PropTypes.string.isRequired,
    onSubmit: PropTypes.func.isRequired,
    percent: PropTypes.number.isRequired
};

export default ZoomInput;
