'use strict';

/**
 * Updates the width of a graph bar to a given percentage
 * 
 * @param {String} name the name of the graph value to update
 * @param {Number} value
 * @param {Number} percentage
 */
function set_graph_bar(name, value, percentage) {
    const safe_percentage = Number.isFinite(percentage) ? Math.max(0, percentage) : 0
    document.querySelectorAll(`div[data-width="${name}"]`).forEach((el)=>{
        el.style.width = `calc(${safe_percentage}% - 1px)`
    })
    document.querySelectorAll(`td[data-percentage="${name}"]`).forEach((el)=>{
        el.textContent = `${safe_percentage.toFixed(1)}%`
    })
    document.querySelectorAll(`td[data-value="${name}"]`).forEach((el)=>{
        el.textContent = format_money(value)
    })
}

/**
 * Formats a value as "1'234'567.89"
 * 
 * @param {Number} value 
 * @returns 
 */
function format_money(value) {
    const safe_value = (Number.isFinite(value) && Math.abs(value) >= 0.005) ? value : 0
    const formattedNumber = safe_value.toFixed(2)
    const [integerPart, decimalPart] = formattedNumber.split(".")
    const formattedIntegerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, "'");
    return `${formattedIntegerPart}.${decimalPart} $`
}

/**
 * Formats any JS value into a number (defaulting to default_value if not possible)
 * 
 * @param {*} value the value to turn into a number
 * @param {Number} default_value if value is not a number, default_value will be returned
 * @returns a Number
 */
function format_number(value, default_value=0) {
    if (value === null || value === undefined || value === '') return default_value
    const num = Number(value)
    if (!Number.isFinite(num)) return default_value
    return num
}

/**
 * Gets and converts an input value into a non-negative number
 * 
 * @param {String} id the element id
 * @param {Number} default_value fallback value if input is empty or invalid
 * @returns the input value as a non-negative number or default_value
 */
function get_input_number_value(id, default_value=0) {
    const el = document.getElementById(id)
    if (!el) return Math.max(0, default_value)
    return Math.max(0, format_number(el.value, default_value))
}

/**
 * Sets some elements' text value
 * 
 * @param {String} query to find all relevant elements
 * @param {*} text the value to set the element text to
 */
function set_elements_text(query, text) {
    document.querySelectorAll(query).forEach(el => {
        el.textContent = text
    });
}

/**
 * Show/hide elements
 * 
 * @param {String} query to find all relevant elements
 * @param {Boolean} show if true shows the element, otherwise hides it
 */
function show_hide(query, show) {
    document.querySelectorAll(query).forEach(el => {
        if (show) {
            el.classList.remove('hide')
        } else el.classList.add('hide')
    });
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        set_graph_bar,
        format_money,
        format_number,
        get_input_number_value,
        set_elements_text,
        show_hide,
    };
}
